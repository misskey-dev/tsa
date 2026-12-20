import { dirname, join } from "node:path";
import { readFile, readdir } from "node:fs/promises";

export const noticesFile = "THIRD-PARTY-NOTICES";

export const rustCopyright = "COPYRIGHT-library.html";

export interface Component {
  readonly license: string | null;
  readonly name: string;
  readonly texts: readonly string[];
  readonly version: string;
}

interface Target {
  readonly kind: readonly string[];
}

export interface Crate {
  readonly id: string;
  readonly license: string | null;
  readonly manifest_path: string;
  readonly name: string;
  readonly repository: string | null;
  readonly targets: readonly Target[];
  readonly version: string;
}

interface DependencyKind {
  readonly kind: string | null;
}

interface Dependency {
  readonly dep_kinds: readonly DependencyKind[];
  readonly pkg: string;
}

interface ResolvedCrate {
  readonly deps: readonly Dependency[];
  readonly id: string;
}

export interface Metadata {
  readonly packages: readonly Crate[];
  readonly resolve: { readonly nodes: readonly ResolvedCrate[] };
}

const licenseName = /^(?:copying|licen[cs]e|notice|unlicense)/iu;

const separatorWidth = 80;

const separator = "-".repeat(separatorWidth);

const blankLine = "\n\n";

const sectionSeparator = `${blankLine}${separator}${blankLine}`;

const procMacro = (crate: Crate): boolean =>
  crate.targets.some(({ kind }) => kind.includes("proc-macro"));

const crateNamed = (metadata: Metadata, name: string): Crate => {
  const found = metadata.packages.find((crate) => crate.name === name);
  if (found === undefined) {
    throw new Error(name);
  }
  return found;
};

export const namedCrates = (metadata: Metadata, names: readonly string[]): readonly Crate[] =>
  names.map((name) => crateNamed(metadata, name));

export const linkedCrates = (metadata: Metadata, name: string): readonly Crate[] => {
  const crates = new Map(metadata.packages.map((crate) => [crate.id, crate]));
  const nodes = new Map(metadata.resolve.nodes.map((node) => [node.id, node]));
  const start = crateNamed(metadata, name);
  const linked = new Set<string>();
  const visit = (id: string): void => {
    if (linked.has(id)) {
      return;
    }
    linked.add(id);
    for (const { dep_kinds: kinds, pkg } of nodes.get(id)?.deps ?? []) {
      if (kinds.some(({ kind }) => kind === null) && !procMacro(crates.get(pkg)!)) {
        visit(pkg);
      }
    }
  };
  visit(start.id);
  return [...linked].filter((id) => id !== start.id).map((id) => crates.get(id)!);
};

export const licenseTexts = async (directory: string): Promise<readonly string[]> => {
  const names = (await readdir(directory, { withFileTypes: true }))
    .filter((entry) => entry.isFile() && licenseName.test(entry.name))
    .map(({ name }) => name)
    .toSorted();
  return Promise.all(
    names.map(async (name) =>
      (await readFile(join(directory, name), "utf8")).replaceAll("\r\n", "\n").trim(),
    ),
  );
};

export const packageComponent = async (manifest: string): Promise<Component> => {
  const {
    license = null,
    name,
    version,
  }: {
    readonly license?: string | null;
    readonly name: string;
    readonly version: string;
  } = JSON.parse(await readFile(manifest, "utf8"));
  return { license, name, texts: await licenseTexts(dirname(manifest)), version };
};

export const crateComponents = async (
  metadata: Metadata,
  crates: readonly Crate[],
): Promise<readonly Component[]> => {
  const texts = new Map(
    await Promise.all(
      metadata.packages.map(
        async (crate) => [crate.id, await licenseTexts(dirname(crate.manifest_path))] as const,
      ),
    ),
  );
  const shipped = (crate: Crate): readonly string[] => {
    const own = texts.get(crate.id) ?? [];
    if (own.length > 0) {
      return own;
    }
    const sibling = metadata.packages.find(
      (other) =>
        other.repository !== null &&
        other.repository === crate.repository &&
        other.license === crate.license &&
        (texts.get(other.id) ?? []).length > 0,
    );
    if (sibling === undefined) {
      throw new Error(crate.name);
    }
    return texts.get(sibling.id)!;
  };
  return crates.map((crate) => ({
    license: crate.license,
    name: crate.name,
    texts: shipped(crate),
    version: crate.version,
  }));
};

const addSection = (
  groups: Map<string, Set<string>>,
  lines: readonly string[],
  text: string,
): void => {
  if (text === "" || text.split("\n").includes(separator)) {
    throw new Error(lines.join("\n"));
  }
  const group = groups.get(text) ?? new Set();
  for (const line of lines) {
    group.add(line);
  }
  groups.set(text, group);
};

export const noticeText = (
  components: readonly Component[],
  included: readonly string[] = [],
): string => {
  const groups = new Map<string, Set<string>>();
  for (const notice of included) {
    for (const section of notice.trim().split(sectionSeparator)) {
      const [head, ...body] = section.split(blankLine);
      addSection(groups, head!.split("\n"), body.join(blankLine));
    }
  }
  for (const { license, name, texts, version } of components) {
    const line = [name, version, license].filter((part) => part !== null).join(" ");
    for (const text of texts) {
      addSection(groups, [line], text);
    }
  }
  return `${[...groups]
    .map(([text, lines]) => [...[...lines].toSorted(), "", text].join("\n"))
    .toSorted()
    .join(sectionSeparator)}\n`;
};
