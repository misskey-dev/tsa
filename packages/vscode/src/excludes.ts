import { extname, isAbsolute } from "node:path";

export interface SiblingCondition {
  readonly pattern: string;
  readonly when: string;
}

export interface Exclusions {
  readonly conditions: readonly SiblingCondition[];
  readonly exceptions: readonly string[];
  readonly patterns: readonly string[];
}

const basenameTemplate = "$(basename)";

const exceptionPrefix = "!";

const exceptionRelease = "1.145.0";

const isCondition = (value: unknown): value is { readonly when: string } =>
  typeof value === "object" && value !== null && "when" in value && typeof value.when === "string";

const releaseParts = (version: string): readonly number[] =>
  version.split(".").map((part) => Number.parseInt(part, 10));

export const readsExcludeExceptions = (version: string): boolean => {
  const [major = 0, minor = 0] = releaseParts(version);
  const [exceptionMajor = 0, exceptionMinor = 0] = releaseParts(exceptionRelease);
  return major > exceptionMajor || (major === exceptionMajor && minor >= exceptionMinor);
};

export const exclusions = (
  settings: readonly Readonly<Record<string, unknown>>[],
  readsExceptions: boolean,
): Exclusions => {
  const merged = new Map<string, unknown>();
  for (const configured of settings) {
    for (const [pattern, value] of Object.entries(configured)) {
      merged.set(pattern, value);
    }
  }
  const patterns: string[] = [];
  const conditions: SiblingCondition[] = [];
  const exceptions: string[] = [];
  for (const [pattern, value] of merged) {
    if (readsExceptions && pattern.trimStart().startsWith(exceptionPrefix)) {
      const exception = pattern
        .trimStart()
        .slice(exceptionPrefix.length)
        .trim()
        .replace(/\/+$/u, "");
      if (value === true && exception !== "" && !isAbsolute(exception)) {
        exceptions.push(exception);
      }
    } else if (value === true) {
      patterns.push(pattern);
    } else if (isCondition(value)) {
      conditions.push({ pattern, when: value.when });
    }
  }
  return { conditions, exceptions, patterns };
};

export const siblingName = (when: string, filename: string): string =>
  when.replace(basenameTemplate, () =>
    filename.slice(0, filename.length - extname(filename).length),
  );
