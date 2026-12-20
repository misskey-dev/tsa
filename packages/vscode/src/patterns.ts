export interface PathFormat {
  readonly home: string | undefined;
  readonly ignoreCase: boolean;
  readonly separator: string;
}

export const nativePath = (base: string, relative: string, separator: string): string => {
  if (relative === "") {
    return base;
  }
  let prefix = `${base}${separator}`;
  if (base.endsWith(separator)) {
    prefix = base;
  }
  return `${prefix}${relative.replaceAll("/", separator)}`;
};

export const uriLabel = (path: string, { home, ignoreCase }: PathFormat): string => {
  if (/^[a-z]:/u.test(path)) {
    return `${path.charAt(0).toUpperCase()}${path.slice(1)}`;
  }
  if (home === undefined) {
    return path;
  }
  let head = path.slice(0, home.length);
  let expected = home;
  if (ignoreCase) {
    head = head.toLowerCase();
    expected = expected.toLowerCase();
  }
  if (head !== expected) {
    return path;
  }
  return `~/${path.slice(home.length)}`;
};

export interface FolderTarget {
  readonly relative: string;
  readonly root: string;
  readonly unique: boolean;
}

const escapeGlob = (path: string): string =>
  path.replaceAll(/(?<special>[?*[\]])/gu, "[$<special>]");

export const folderSearchPath = (
  { relative, root, unique }: FolderTarget,
  workspace: boolean,
  absolute: string,
): string | undefined => {
  if (!workspace) {
    if (relative === "" || relative === ".") {
      return undefined;
    }
    return escapeGlob(`./${relative}`);
  }
  if (!unique) {
    return escapeGlob(absolute);
  }
  if (relative === "") {
    return escapeGlob(`./${root}`);
  }
  return escapeGlob(`./${root}/${relative}`);
};

export const fileTypePattern = (name: string): string => {
  const parts = name.split(".");
  if (parts.length <= 1) {
    return name;
  }
  return `*.${parts.slice(1).join(".")}`;
};

export const appendedPattern = (value: string, pattern: string): string => {
  if (value.trim() === "") {
    return pattern;
  }
  const present = value
    .split(",")
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
  if (present.includes(pattern)) {
    return value;
  }
  return `${value}, ${pattern}`;
};
