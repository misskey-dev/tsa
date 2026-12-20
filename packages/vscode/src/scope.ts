import { type GlobMatcher, globMatcher } from "./glob.ts";
import { isAbsolute, posix } from "node:path";
import { splitGlob, unnamedVersionControlFolders } from "./ripgrep.ts";
import type { Exclusions } from "./excludes.ts";

export interface ScopeRoot {
  readonly name: string;
  readonly path: string;
}

export interface ScopeOptions {
  readonly home: string | undefined;
  readonly roots: readonly ScopeRoot[];
  readonly single: boolean;
}

export interface FolderQuery {
  readonly excludes: readonly string[];
  readonly includes: readonly string[] | undefined;
  readonly root: string;
}

export interface SearchQuery {
  readonly excludes: readonly string[];
  readonly folders: readonly FolderQuery[];
  readonly includes: readonly string[];
  readonly searchPaths: boolean;
}

export interface PathOptions {
  readonly exclusions: (root: string) => Exclusions | undefined;
  readonly ignoreCase: boolean;
}

interface SearchPath {
  readonly pattern: string | undefined;
  readonly target: number | string;
}

interface Parsed {
  readonly patterns: readonly string[];
  readonly searchPaths: ReadonlyMap<number | string, ReadonlySet<string> | undefined>;
}

class MissingFolder extends Error {}

const slashes = (path: string): string => path.replaceAll("\\", "/");

const trimEnd = (text: string, needle: string): string => {
  let end = text.length;
  while (end > 0 && text.slice(end - needle.length, end) === needle) {
    end -= needle.length;
  }
  return text.slice(0, end);
};

const untildify = (path: string, home: string | undefined): string => {
  if (home === undefined) {
    return path;
  }
  return path.replace(/^~(?=$|\/|\\)/u, () => home);
};

const cleaned = (pattern: string): string =>
  slashes(pattern).replace(/^\.\//u, "").replace(/\/+$/gu, "");

const globalGlobs = (pattern: string): readonly string[] =>
  [`**/${pattern}/**`, `**/${pattern}`].map((glob) => glob.replaceAll("**/**", "**"));

const literalException = (pattern: string): string => {
  const trimmed = pattern.trimStart();
  if (trimmed.startsWith("!")) {
    return `{!}${trimmed.slice(1)}`;
  }
  return pattern;
};

const pathAndGlob = (
  searchPath: string,
): { readonly glob: string | undefined; readonly path: string } => {
  const special = /[*{}()[\]?]/u.exec(searchPath);
  if (special !== null) {
    const before = searchPath.slice(0, special.index);
    const separator = /[/|\\][^/\\]*$/u.exec(before);
    if (separator !== null) {
      let path = searchPath.slice(0, separator.index);
      if (!/[/\\]/u.test(path)) {
        path += "/";
      }
      return { glob: searchPath.slice(separator.index + 1), path };
    }
  }
  return { glob: undefined, path: searchPath };
};

const absoluteTarget = (path: string, options: ScopeOptions): number | string => {
  let target = posix.normalize(slashes(path));
  if (target.length > 1 && target.endsWith("/")) {
    target = target.slice(0, -1);
  }
  const root = options.roots.findIndex((each) => slashes(each.path) === target);
  if (root === -1) {
    return target;
  }
  return root;
};

const expandSearchPath = (path: string, options: ScopeOptions): readonly SearchPath[] => {
  if (isAbsolute(path)) {
    return [{ pattern: undefined, target: absoluteTarget(path, options) }];
  }
  if (options.single) {
    const [root] = options.roots;
    const normalized = slashes(path);
    if (root === undefined) {
      return [];
    }
    if (normalized.startsWith("../") || normalized === "..") {
      return [
        {
          pattern: undefined,
          target: absoluteTarget(posix.resolve(slashes(root.path), normalized), options),
        },
      ];
    }
    return [{ pattern: cleaned(normalized), target: 0 }];
  }
  if (path === "./" || path === ".\\") {
    return [];
  }
  const inner = path.replace(/^\.[/\\]/u, "");
  const found = options.roots.flatMap((root, index) => {
    if (inner === root.name) {
      return [{ pattern: undefined, target: index }];
    }
    if (!inner.startsWith(`${root.name}/`)) {
      return [];
    }
    const rest = inner.slice(root.name.length + 1);
    let pattern = undefined;
    if (rest !== "") {
      pattern = cleaned(rest);
    }
    return [{ pattern, target: index }];
  });
  if (found.length === 0) {
    throw new MissingFolder(/\.[/\\](?<name>.+)[/\\]?/u.exec(path)?.groups?.["name"] ?? path);
  }
  return found;
};

const resolvedPatterns = (
  searchPath: SearchPath,
  glob: string | undefined,
): readonly SearchPath[] => {
  let pattern = searchPath.pattern || glob;
  if (searchPath.pattern && glob) {
    pattern = `${searchPath.pattern}/${glob}`;
  }
  const resolved = [{ pattern, target: searchPath.target }];
  if (pattern && !pattern.endsWith("**")) {
    resolved.push({ pattern: `${pattern}/**`, target: searchPath.target });
  }
  return resolved;
};

const parsed = (text: string, options: ScopeOptions): Parsed => {
  const segments = splitGlob(slashes(text), ",")
    .map((segment) => untildify(segment.trim(), options.home))
    .filter((segment) => segment !== "");
  const searchPath = (segment: string): boolean =>
    isAbsolute(segment) || /^\.\.?(?:[/\\]|$)/u.test(segment);
  const patterns = segments
    .filter((segment) => !searchPath(segment))
    .flatMap((segment) => {
      let pattern = trimEnd(trimEnd(segment, "/"), "\\");
      if (pattern.startsWith(".")) {
        pattern = `*${pattern}`;
      }
      return globalGlobs(pattern);
    });
  const searchPaths = new Map<number | string, Set<string> | undefined>();
  for (const segment of segments.filter(searchPath)) {
    const { glob, path } = pathAndGlob(segment);
    let cleanGlob = glob;
    if (glob) {
      cleanGlob = cleaned(glob);
    }
    for (const expanded of expandSearchPath(path, options)) {
      for (const { pattern, target } of resolvedPatterns(expanded, cleanGlob)) {
        if (!searchPaths.has(target)) {
          let held = undefined;
          if (pattern) {
            held = new Set([pattern]);
          }
          searchPaths.set(target, held);
        } else if (pattern) {
          const held = searchPaths.get(target) ?? new Set();
          held.add(pattern);
          searchPaths.set(target, held);
        }
      }
    }
  }
  return { patterns, searchPaths };
};

const parsedPair = (
  include: string,
  exclude: string,
  options: ScopeOptions,
): { readonly excluded: Parsed; readonly included: Parsed } | { readonly missing: string } => {
  try {
    return { excluded: parsed(exclude, options), included: parsed(include, options) };
  } catch (error) {
    if (error instanceof MissingFolder) {
      return { missing: error.message };
    }
    throw error;
  }
};

export const searchQuery = (
  include: string,
  exclude: string,
  options: ScopeOptions,
): SearchQuery | { readonly missing: string } => {
  const pair = parsedPair(include, exclude, options);
  if ("missing" in pair) {
    return pair;
  }
  const { excluded, included } = pair;
  const rootPath = (target: number | string): string | undefined => {
    if (typeof target === "string") {
      return target;
    }
    return options.roots[target]?.path;
  };
  const searchPaths = included.searchPaths.size > 0;
  let targets: readonly (readonly [number | string, ReadonlySet<string> | undefined])[] = [
    ...included.searchPaths,
  ];
  if (!searchPaths) {
    targets = options.roots.map((_root, index) => [index, undefined]);
  }
  const folders = targets.flatMap(([target, held]): FolderQuery[] => {
    const root = rootPath(target);
    if (root === undefined) {
      return [];
    }
    const exclusion = [...excluded.searchPaths].find(([each]) => {
      const path = rootPath(each);
      return path !== undefined && slashes(path) === slashes(root);
    });
    if (exclusion !== undefined && exclusion[1] === undefined) {
      return [];
    }
    let includes: readonly string[] | undefined = undefined;
    if (held !== undefined) {
      includes = [...held];
    }
    return [{ excludes: [...(exclusion?.[1] ?? [])].map(literalException), includes, root }];
  });
  return {
    excludes: excluded.patterns.map(literalException),
    folders,
    includes: included.patterns,
    searchPaths,
  };
};

const comparable = (path: string, ignoreCase: boolean): string => {
  if (ignoreCase) {
    return path.toLowerCase();
  }
  return path;
};

const relativePath = (path: string, root: string, ignoreCase: boolean): string | undefined => {
  const compared = comparable(path, ignoreCase);
  const base = comparable(root, ignoreCase);
  if (compared === base) {
    return "";
  }
  let prefix = base;
  if (!prefix.endsWith("/")) {
    prefix += "/";
  }
  if (!compared.startsWith(prefix)) {
    return undefined;
  }
  return path.slice(prefix.length);
};

const ancestors = (relative: string): readonly string[] => {
  const parent = posix.dirname(relative);
  if (parent === "." || parent === relative) {
    return [];
  }
  return [parent, ...ancestors(parent)];
};

const excludedPath = (
  patterns: readonly string[],
  exceptions: readonly string[],
  ignoreCase: boolean,
): ((relative: string) => boolean) => {
  const matchers = patterns.map((pattern) => globMatcher(pattern, ignoreCase));
  const excepted = exceptions
    .flatMap((exception) => [exception, `${exception}/**`])
    .map((pattern) => globMatcher(pattern, ignoreCase));
  const unnamed = new Set(unnamedVersionControlFolders(exceptions, ignoreCase));
  const matched = (path: string): boolean => matchers.some((matcher) => matcher(path));
  return (relative) => {
    if (relative === "" || !(matched(relative) || ancestors(relative).some(matched))) {
      return false;
    }
    const segments = relative.split(/[/\\]/u).map((segment) => comparable(segment, ignoreCase));
    return !(
      excepted.some((matcher) => matcher(relative)) &&
      !segments.some((segment) => unnamed.has(segment))
    );
  };
};

export const includedPath = (
  query: SearchQuery,
  options: PathOptions,
): ((path: string) => boolean) => {
  const matchers = (patterns: readonly string[]): readonly GlobMatcher[] =>
    patterns.map((pattern) => globMatcher(pattern, options.ignoreCase));
  const matches = (held: readonly GlobMatcher[], path: string): boolean =>
    held.some((matcher) => matcher(path));
  const excludes = matchers(query.excludes);
  const includes = matchers(query.includes);
  const folders = query.folders.map((folder) => {
    const settings = options.exclusions(folder.root);
    let included: readonly GlobMatcher[] | undefined = undefined;
    if (folder.includes !== undefined) {
      included = matchers(folder.includes);
    }
    return {
      excluded: excludedPath(
        [...(settings?.patterns ?? []), ...folder.excludes],
        settings?.exceptions ?? [],
        options.ignoreCase,
      ),
      included,
      root: slashes(folder.root),
    };
  });
  return (path) => {
    if (matches(excludes, path)) {
      return false;
    }
    let anywhere = !query.searchPaths;
    if (includes.length > 0) {
      anywhere = matches(includes, path);
    }
    const normalized = slashes(path);
    const containing = folders.flatMap((folder) => {
      const relative = relativePath(normalized, folder.root, options.ignoreCase);
      if (relative === undefined) {
        return [];
      }
      return [{ folder, relative }];
    });
    if (containing.length === 0) {
      return anywhere;
    }
    return containing.some(
      ({ folder, relative }) =>
        !folder.excluded(relative) &&
        (anywhere ||
          (query.searchPaths &&
            (folder.included === undefined || matches(folder.included, relative)))),
    );
  };
};

export const unscoped = (include: string, exclude: string): boolean =>
  include.trim() === "" && exclude.trim() === "";
