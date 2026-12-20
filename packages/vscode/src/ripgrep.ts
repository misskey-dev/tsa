import { spawn } from "node:child_process";

export interface ListingOptions {
  readonly followSymlinks: boolean;
  readonly ignoreGlobCase: boolean;
  readonly threads: number;
  readonly useGlobalIgnoreFiles: boolean;
  readonly useIgnoreFiles: boolean;
  readonly useParentIgnoreFiles: boolean;
}

interface BraceGroup {
  readonly after?: string;
  readonly before?: string;
  readonly inside: string;
}

interface Run {
  readonly loops: number;
  readonly paths: ReadonlySet<string>;
}

const versionControlFolders = [".git", ".svn", ".hg", ".jj"];

const listingArguments = [
  "--files",
  "--hidden",
  "--no-require-git",
  "--no-config",
  "--null",
  "--path-separator",
  "/",
];

const loopLimit = 1000;

const loopMessage = "File system loop found";

const globErrorMessage = "error parsing glob";

const followArgument = "--follow";

const decoder = new TextDecoder();

const anchoredGlob = (pattern: string): string => {
  if (pattern.startsWith("**") || pattern.startsWith("/")) {
    return pattern;
  }
  return `/${pattern}`;
};

export const splitGlob = (pattern: string, separator: string): readonly string[] => {
  const segments: string[] = [];
  let inBraces = false;
  let inBrackets = false;
  let segment = "";
  for (const character of pattern) {
    if (character === separator && !inBraces && !inBrackets) {
      segments.push(segment);
      segment = "";
    } else {
      if (character === "{") {
        inBraces = true;
      } else if (character === "}") {
        inBraces = false;
      } else if (character === "[") {
        inBrackets = true;
      } else if (character === "]") {
        inBrackets = false;
      }
      segment += character;
    }
  }
  if (segment !== "") {
    segments.push(segment);
  }
  return segments;
};

const braceGroup = (pattern: string): BraceGroup => {
  let before = "";
  let inside = "";
  let opened = false;
  let escaped = false;
  const append = (text: string): void => {
    if (opened) {
      inside += text;
    } else {
      before += text;
    }
  };
  for (const [index, character] of [...pattern].entries()) {
    if (character === "\\") {
      if (escaped) {
        append("\\\\");
      }
      escaped = !escaped;
    } else if (escaped && (character === "{" || character === "}")) {
      append(character);
      escaped = false;
    } else if (character === "{") {
      if (opened) {
        return { inside: `${before}{${inside}{${[...pattern].slice(index + 1).join("")}` };
      }
      opened = true;
    } else if (character === "}" && opened) {
      return { after: [...pattern].slice(index + 1).join(""), before, inside };
    } else {
      if (escaped) {
        append("\\");
      }
      append(character);
      escaped = false;
    }
  }
  if (opened) {
    return { inside: `${before}{${inside}` };
  }
  return { inside: before };
};

const expandedGlobs = (pattern: string): readonly string[] => {
  const { after, before, inside } = braceGroup(pattern);
  if (before === undefined || after === undefined) {
    return [inside];
  }
  let choices = splitGlob(inside, ",");
  if (choices.length === 0) {
    choices = [""];
  }
  const ends = expandedGlobs(after);
  return choices.flatMap((choice) => ends.map((end) => `${before}${choice}${end}`));
};

const bracedChoices = (pattern: string): readonly string[] => {
  const open = pattern.indexOf("{");
  if (open === -1) {
    return [pattern];
  }
  const close = pattern.indexOf("}", open);
  if (close === -1) {
    return [pattern];
  }
  let choices = splitGlob(pattern.slice(open + 1, close), ",");
  if (choices.length === 0) {
    choices = [""];
  }
  const ends = bracedChoices(pattern.slice(close + 1));
  return choices.flatMap((choice) => ends.map((end) => `${pattern.slice(0, open)}${choice}${end}`));
};

export const unnamedVersionControlFolders = (
  exceptions: readonly string[],
  ignoreCase: boolean,
): readonly string[] => {
  const compared = (exception: string): string => {
    if (ignoreCase) {
      return exception.toLowerCase();
    }
    return exception;
  };
  const named = new Set(
    exceptions.flatMap((exception) =>
      bracedChoices(compared(exception)).flatMap((choice) => splitGlob(choice, "/")),
    ),
  );
  return versionControlFolders.filter((folder) => !named.has(folder));
};

const exceptionGlobs = (exceptions: readonly string[], ignoreCase: boolean): readonly string[] => {
  const expanded = exceptions.flatMap(expandedGlobs);
  const globs = new Set<string>();
  if (!expanded.some((pattern) => pattern.startsWith("**"))) {
    globs.add("!*");
    for (const pattern of expanded) {
      const segments = splitGlob(pattern, "/");
      for (let count = 1; count < segments.length; count += 1) {
        globs.add(`${anchoredGlob(segments.slice(0, count).join("/"))}/`);
      }
    }
  }
  for (const pattern of expanded) {
    globs.add(anchoredGlob(pattern));
    globs.add(anchoredGlob(`${pattern}/**`));
  }
  for (const folder of unnamedVersionControlFolders(exceptions, ignoreCase)) {
    globs.add(`!**/${folder}`);
  }
  return [...globs];
};

const spreadGlob = (pattern: string): readonly string[] =>
  expandedGlobs(pattern).flatMap((expanded) => {
    const segments = splitGlob(expanded, "/");
    return segments.map((_segment, count) => segments.slice(0, count + 1).join("/"));
  });

export const includeGlobs = (includes: readonly string[]): readonly string[] => {
  const others = new Set(includes.filter((pattern) => !pattern.startsWith("**")));
  const globs: string[] = [];
  if (others.size > 0) {
    globs.push("!*");
    for (const pattern of others) {
      globs.push(...spreadGlob(pattern).map(anchoredGlob));
    }
  }
  globs.push(...includes.filter((pattern) => pattern.startsWith("**")));
  return globs;
};

const globArguments = (globs: readonly string[], ignoreCase: boolean): readonly string[] => {
  let flag = "--glob";
  if (ignoreCase) {
    flag = "--iglob";
  }
  return globs.flatMap((glob) => [flag, glob]);
};

const optionArguments = (options: ListingOptions, ignoreFiles: boolean): readonly string[] => {
  const flags: string[] = [];
  if (options.ignoreGlobCase) {
    flags.push("--ignore-file-case-insensitive");
  }
  if (!ignoreFiles || !options.useIgnoreFiles) {
    flags.push("--no-ignore");
  } else if (!options.useParentIgnoreFiles) {
    flags.push("--no-ignore-parent");
  }
  if (options.followSymlinks) {
    flags.push(followArgument);
  }
  if (options.threads !== 0) {
    flags.push("--threads", `${options.threads}`);
  }
  if (!options.useGlobalIgnoreFiles) {
    flags.push("--no-ignore-global");
  }
  return flags;
};

const excludedGlobs = (patterns: readonly string[]): readonly string[] =>
  patterns.map((pattern) => `!${anchoredGlob(pattern)}`);

export const sourceArguments = (
  include: string,
  patterns: readonly string[],
  options: ListingOptions,
): readonly string[] => [
  ...listingArguments,
  ...optionArguments(options, true),
  ...globArguments([include], false),
  ...globArguments(excludedGlobs(patterns), options.ignoreGlobCase),
];

export const conditionArguments = (
  pattern: string,
  patterns: readonly string[],
  options: ListingOptions,
): readonly string[] => [
  ...listingArguments,
  ...optionArguments(options, true),
  ...globArguments([anchoredGlob(pattern), ...excludedGlobs(patterns)], options.ignoreGlobCase),
];

export const exceptionArguments = (
  exceptions: readonly string[],
  options: ListingOptions,
): readonly string[] => [
  ...listingArguments,
  ...optionArguments(options, false),
  ...globArguments(exceptionGlobs(exceptions, options.ignoreGlobCase), options.ignoreGlobCase),
];

export const includeArguments = (
  includes: readonly string[],
  excludes: readonly string[],
  options: ListingOptions,
): readonly string[] => [
  ...listingArguments,
  ...optionArguments(options, false),
  ...globArguments([...includeGlobs(includes), ...excludedGlobs(excludes)], options.ignoreGlobCase),
];

const globError = (line: string): string | undefined => {
  const message = line.trim().replace(/^rg: /u, "");
  if (!message.startsWith(globErrorMessage)) {
    return undefined;
  }
  return `${message.charAt(0).toUpperCase()}${message.slice(1)}`;
};

const run = (command: string, cwd: string, args: readonly string[]): Promise<Run> =>
  new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd, stdio: ["ignore", "pipe", "pipe"] });
    const chunks: Buffer[] = [];
    let rest = "";
    let loops = 0;
    let first: string | undefined = undefined;
    child.stdout.on("data", (chunk: Buffer) => {
      chunks.push(chunk);
    });
    child.stderr.setEncoding("utf8");
    child.stderr.on("data", (text: string) => {
      const lines = `${rest}${text}`.split("\n");
      rest = lines.pop() ?? "";
      first ??= lines[0];
      for (const line of lines) {
        if (line.includes(loopMessage)) {
          loops += 1;
        }
      }
      if (loops > loopLimit) {
        child.kill();
      }
    });
    child.on("error", reject);
    child.on("close", () => {
      const output = Buffer.concat(chunks);
      const error = globError(first ?? rest);
      if (output.length === 0 && error !== undefined) {
        reject(new Error(error));
        return;
      }
      resolve({
        loops,
        paths: new Set(
          decoder
            .decode(output)
            .split("\0")
            .filter((path) => path !== ""),
        ),
      });
    });
  });

export const listFiles = async (
  command: string,
  cwd: string,
  args: readonly string[],
): Promise<ReadonlySet<string>> => {
  const first = await run(command, cwd, args);
  if (first.loops <= loopLimit || !args.includes(followArgument)) {
    return first.paths;
  }
  const again = await run(
    command,
    cwd,
    args.filter((argument) => argument !== followArgument),
  );
  return new Set([...first.paths, ...again.paths]);
};
