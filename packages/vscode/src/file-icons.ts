export interface IconFont {
  readonly family: string;
  readonly sources: readonly string[];
  readonly style: string | undefined;
  readonly weight: string | undefined;
}

export interface FileIcon {
  readonly character: string | undefined;
  readonly color: string | undefined;
  readonly family: string | undefined;
  readonly image: string | undefined;
  readonly size: string | undefined;
}

export type Associations = Readonly<Record<string, string>>;

export interface Languages {
  readonly extensions: Associations;
  readonly filenames: Associations;
}

export interface IconTheme {
  readonly definitions: Readonly<Record<string, FileIcon>>;
  readonly file: string | undefined;
  readonly fileExtensions: Associations;
  readonly fileNames: Associations;
  readonly folder: string | undefined;
  readonly folderExpanded: string | undefined;
  readonly folderNames: Associations;
  readonly folderNamesExpanded: Associations;
  readonly fonts: readonly IconFont[];
  readonly languageIds: Associations;
  readonly languages: Languages;
  readonly rootFolder: string | undefined;
  readonly rootFolderExpanded: string | undefined;
  readonly rootFolderNames: Associations;
  readonly rootFolderNamesExpanded: Associations;
}

export interface FolderState {
  readonly expanded: boolean;
  readonly root: boolean;
}

export interface Variant {
  readonly highContrast: boolean;
  readonly light: boolean;
}

type Fields = Readonly<Record<string, unknown>>;

const fields = (value: unknown): Fields => {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    return value as Fields;
  }
  return {};
};

const text = (value: unknown): string | undefined => {
  if (typeof value === "string") {
    return value;
  }
  return undefined;
};

const list = (value: unknown): readonly unknown[] => {
  if (Array.isArray(value)) {
    return value;
  }
  return [];
};

const converted = <Result>(
  value: string | undefined,
  convert: (present: string) => Result,
): Result | undefined => {
  if (value === undefined) {
    return undefined;
  }
  return convert(value);
};

const associations = (value: unknown): Map<string, string> =>
  new Map(
    Object.entries(fields(value)).flatMap(([key, id]) => {
      if (typeof id === "string") {
        return [[key.toLowerCase(), id] as const];
      }
      return [];
    }),
  );

const escaped = /^\\(?<code>[\da-f]{1,6})$/iu;

const character = (value: unknown): string | undefined => {
  const written = text(value);
  const code = written?.match(escaped)?.groups?.["code"];
  if (code === undefined) {
    return written;
  }
  return String.fromCodePoint(Number.parseInt(code, 16));
};

const fontFamily = (id: string): string => `icon-theme-${id}`;

const singleKeys = [
  "file",
  "folder",
  "folderExpanded",
  "rootFolder",
  "rootFolderExpanded",
] as const;

const mapKeys = [
  "fileExtensions",
  "fileNames",
  "folderNames",
  "folderNamesExpanded",
  "languageIds",
  "rootFolderNames",
  "rootFolderNamesExpanded",
] as const;

type Sections = Record<(typeof singleKeys)[number], string | undefined> &
  Readonly<Record<(typeof mapKeys)[number], Map<string, string>>>;

const overlay = (sections: Sections, value: unknown): void => {
  const section = fields(value);
  for (const name of singleKeys) {
    sections[name] = text(section[name]) ?? sections[name];
  }
  for (const name of mapKeys) {
    for (const [key, id] of associations(section[name])) {
      sections[name].set(key, id);
    }
  }
};

export const iconTheme = (
  document: unknown,
  variant: Variant,
  languages: Languages,
  url: (path: string) => string,
): IconTheme => {
  const theme = fields(document);
  const fonts = list(theme["fonts"]).map(fields);
  const sizes = new Map(fonts.map((font) => [text(font["id"]), text(font["size"])]));
  const firstFont = text(fonts[0]?.["id"]);
  const definitions = Object.fromEntries(
    Object.entries(fields(theme["iconDefinitions"])).map(([id, value]) => {
      const definition = fields(value);
      const font = text(definition["fontId"]) ?? firstFont;
      const path = text(definition["iconPath"]);
      const icon: FileIcon = {
        character: character(definition["fontCharacter"]),
        color: text(definition["fontColor"]),
        family: converted(font, fontFamily),
        image: converted(path, url),
        size: text(definition["fontSize"]) ?? sizes.get(font),
      };
      return [id, icon];
    }),
  );
  const sections: Sections = {
    file: undefined,
    fileExtensions: new Map(),
    fileNames: new Map(),
    folder: undefined,
    folderExpanded: undefined,
    folderNames: new Map(),
    folderNamesExpanded: new Map(),
    languageIds: new Map(),
    rootFolder: undefined,
    rootFolderExpanded: undefined,
    rootFolderNames: new Map(),
    rootFolderNamesExpanded: new Map(),
  };
  overlay(sections, theme);
  if (variant.light) {
    overlay(sections, theme["light"]);
  }
  if (variant.highContrast) {
    overlay(sections, theme["highContrast"]);
  }
  return {
    definitions,
    file: sections.file,
    fileExtensions: Object.fromEntries(sections.fileExtensions),
    fileNames: Object.fromEntries(sections.fileNames),
    folder: sections.folder,
    folderExpanded: sections.folderExpanded,
    folderNames: Object.fromEntries(sections.folderNames),
    folderNamesExpanded: Object.fromEntries(sections.folderNamesExpanded),
    fonts: fonts.flatMap((font) => {
      const id = text(font["id"]);
      if (id === undefined) {
        return [];
      }
      const sources = list(font["src"]).flatMap((source) => {
        const path = text(fields(source)["path"]);
        if (path === undefined) {
          return [];
        }
        return [url(path)];
      });
      return [
        {
          family: fontFamily(id),
          sources,
          style: text(font["style"]),
          weight: text(font["weight"]),
        },
      ];
    }),
    languageIds: Object.fromEntries(sections.languageIds),
    languages,
    rootFolder: sections.rootFolder,
    rootFolderExpanded: sections.rootFolderExpanded,
    rootFolderNames: Object.fromEntries(sections.rootFolderNames),
    rootFolderNamesExpanded: Object.fromEntries(sections.rootFolderNamesExpanded),
  };
};

const own = <Value>(record: Readonly<Record<string, Value>>, key: string): Value | undefined => {
  if (Object.hasOwn(record, key)) {
    return record[key];
  }
  return undefined;
};

const first = (record: Associations, keys: readonly string[]): string | undefined =>
  keys.map((key) => own(record, key)).find((found) => found !== undefined);

export const fileIcon = (
  theme: IconTheme,
  name: string,
  documentLanguage?: string,
): FileIcon | undefined => {
  const lower = name.toLowerCase();
  const suffixes = Array.from(lower.matchAll(/\./gu), ({ index }) => lower.slice(index + 1));
  const language =
    documentLanguage ??
    own(theme.languages.filenames, lower) ??
    first(
      theme.languages.extensions,
      suffixes.map((suffix) => `.${suffix}`),
    );
  let id = own(theme.fileNames, lower) ?? first(theme.fileExtensions, suffixes);
  if (id === undefined && language !== undefined) {
    id = own(theme.languageIds, language);
  }
  id ??= theme.file;
  if (id === undefined) {
    return undefined;
  }
  return own(theme.definitions, id);
};

const expandedOnly = (expanded: boolean, id: string | undefined): string | undefined => {
  if (expanded) {
    return id;
  }
  return undefined;
};

export const folderIcon = (
  theme: IconTheme,
  name: string,
  { expanded, root }: FolderState,
): FileIcon | undefined => {
  const lower = name.toLowerCase();
  let id = undefined;
  if (root) {
    id =
      expandedOnly(expanded, own(theme.rootFolderNamesExpanded, lower)) ??
      own(theme.rootFolderNames, lower) ??
      expandedOnly(expanded, theme.rootFolderExpanded) ??
      theme.rootFolder ??
      expandedOnly(expanded, theme.folderExpanded) ??
      theme.folder;
  } else {
    id =
      expandedOnly(expanded, own(theme.folderNamesExpanded, lower)) ??
      own(theme.folderNames, lower) ??
      expandedOnly(expanded, theme.folderExpanded) ??
      theme.folder;
  }
  if (id === undefined) {
    return undefined;
  }
  return own(theme.definitions, id);
};
