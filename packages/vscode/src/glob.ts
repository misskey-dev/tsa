import { splitGlob } from "./ripgrep.ts";

export type GlobMatcher = (path: string) => boolean;

const globstar = "**";

const separator = String.raw`[/\\]`;

const nonSeparator = String.raw`[^/\\]`;

const literal = (character: string): string =>
  character.replace(/[$()*+./?[\\\]^{|}]/u, String.raw`\$&`);

const globstarSource = (last: boolean): string => {
  const units = [separator, `${nonSeparator}+${separator}`];
  if (last) {
    units.push(`${separator}${nonSeparator}+`);
  }
  return `(?:${units.join("|")})*?`;
};

const bracketed = (held: string, character: string): string => {
  if (character === "-") {
    return `${held}${character}`;
  }
  if ((character === "^" || character === "!") && held === "") {
    return "^";
  }
  if (character === "/") {
    return held;
  }
  return `${held}${literal(character)}`;
};

const segmentSource = (segment: string, source: (pattern: string) => string): string => {
  let result = "";
  let braces: string | undefined = undefined;
  let brackets: string | undefined = undefined;
  let starred = false;
  for (const character of segment) {
    if (braces !== undefined && character !== "}") {
      braces += character;
    } else if (brackets !== undefined && (character !== "]" || brackets === "")) {
      brackets = bracketed(brackets, character);
    } else if (character === "*") {
      if (!starred) {
        result += `${nonSeparator}*?`;
      }
      starred = true;
    } else {
      starred = false;
      if (character === "{") {
        braces = "";
      } else if (character === "[") {
        brackets = "";
      } else if (character === "}") {
        result += `(?:${splitGlob(braces ?? "", ",")
          .map(source)
          .join("|")})`;
        braces = undefined;
      } else if (character === "]") {
        result += `[${brackets ?? ""}]`;
        brackets = undefined;
      } else if (character === "?") {
        result += nonSeparator;
      } else {
        result += literal(character);
      }
    }
  }
  return result;
};

const globSource = (pattern: string): string => {
  if (pattern === "") {
    return "";
  }
  const segments = splitGlob(pattern, "/");
  if (segments.every((segment) => segment === globstar)) {
    return ".*";
  }
  let result = "";
  let afterGlobstar = false;
  for (const [index, segment] of segments.entries()) {
    const last = index === segments.length - 1;
    if (segment !== globstar) {
      result += segmentSource(segment, globSource);
      if (!last && (segments[index + 1] !== globstar || index + 1 < segments.length - 1)) {
        result += separator;
      }
    } else if (!afterGlobstar) {
      result += globstarSource(last);
    }
    afterGlobstar = segment === globstar;
  }
  return result;
};

export const globMatcher = (pattern: string, ignoreCase: boolean): GlobMatcher => {
  let flags = "u";
  if (ignoreCase) {
    flags = "iu";
  }
  try {
    const expression = new RegExp(`^${globSource(pattern.trim())}$`, flags);
    return (path) => expression.test(path);
  } catch {
    return () => false;
  }
};
