import { compareFileExtensions, compareFileNames, comparePaths } from "./compare.ts";

export const otherFilesKey = "otherFiles";

export interface QueryFolder {
  readonly base: string;
  readonly folder: string;
}

export interface OutlineRoot extends QueryFolder {
  readonly description: string;
  readonly index: number;
  readonly key: string;
  readonly name: string;
}

export interface OutlineFile {
  readonly count: number;
  readonly description: string;
  readonly path: string;
  readonly relative: string;
  readonly root: OutlineRoot;
}

export interface Placed {
  readonly relative: string;
  readonly root: OutlineRoot;
}

export type ViewMode = "list" | "tree";

export type SortOrder =
  | "countAscending"
  | "countDescending"
  | "default"
  | "fileNames"
  | "modified"
  | "type";

export interface OutlineOptions {
  readonly description: (folder: string, relative: string) => string;
  readonly ignoreCase: boolean;
  readonly mode: ViewMode;
  readonly sortOrder: SortOrder;
}

export interface RootNode {
  readonly children: readonly OutlineNode[];
  readonly count: number;
  readonly key: string;
  readonly kind: "root";
  readonly root: OutlineRoot;
}

export interface FolderNode {
  readonly children: readonly OutlineNode[];
  readonly count: number;
  readonly key: string;
  readonly kind: "folder";
  readonly names: readonly string[];
  readonly relative: string;
  readonly root: OutlineRoot;
}

export interface FileNode {
  readonly count: number;
  readonly description: string;
  readonly key: string;
  readonly kind: "file";
  readonly name: string;
}

export type OutlineNode = FileNode | FolderNode | RootNode;

export interface OutlineRow<Node> {
  readonly level: number;
  readonly node: Node;
}

interface Directory {
  readonly files: OutlineFile[];
  readonly folders: Map<string, Directory>;
}

const lastSegment = (relative: string): string => relative.slice(relative.lastIndexOf("/") + 1);

const sum = (nodes: readonly OutlineNode[]): number =>
  nodes.reduce((total, { count }) => total + count, 0);

export const queryFolderKey = ({ base, folder }: QueryFolder): string => {
  if (base === "") {
    return folder;
  }
  return `${folder}/${base}`;
};

const comparable = (path: string, ignoreCase: boolean): string => {
  if (ignoreCase) {
    return path.toLowerCase();
  }
  return path;
};

const insideBase = (relative: string, base: string, ignoreCase: boolean): string | undefined => {
  if (base === "") {
    return relative;
  }
  let prefix = base;
  if (!prefix.endsWith("/")) {
    prefix += "/";
  }
  if (!comparable(relative, ignoreCase).startsWith(comparable(prefix, ignoreCase))) {
    return undefined;
  }
  return relative.slice(prefix.length);
};

export const placement =
  (roots: readonly OutlineRoot[], ignoreCase: boolean) =>
  (folder: string, relative: string): Placed => {
    const [placed] = roots
      .flatMap((root): Placed[] => {
        if (root.key === otherFilesKey || root.folder !== folder) {
          return [];
        }
        const inner = insideBase(relative, root.base, ignoreCase);
        if (inner === undefined) {
          return [];
        }
        return [{ relative: inner, root }];
      })
      .toSorted((one, other) => other.root.base.length - one.root.base.length);
    if (placed !== undefined) {
      return placed;
    }
    return {
      relative,
      root: roots.find(({ key }) => key === otherFilesKey) ?? {
        base: "",
        description: "",
        folder: otherFilesKey,
        index: roots.length,
        key: otherFilesKey,
        name: "",
      },
    };
  };

const fileNode = (file: OutlineFile, description: string): FileNode => ({
  count: file.count,
  description,
  key: file.path,
  kind: "file",
  name: lastSegment(file.relative),
});

interface Sorted {
  readonly count: number;
  readonly name: string;
  readonly path: string;
}

const sorted = (one: Sorted, other: Sorted, order: SortOrder): number => {
  if (order === "countDescending") {
    return other.count - one.count;
  }
  if (order === "countAscending") {
    return one.count - other.count;
  }
  if (order === "type") {
    return compareFileExtensions(one.name, other.name);
  }
  if (order === "fileNames") {
    return compareFileNames(one.name, other.name);
  }
  return comparePaths(one.path, other.path) || compareFileNames(one.name, other.name);
};

const sortedFile = (file: OutlineFile): Sorted => ({
  count: file.count,
  name: lastSegment(file.relative),
  path: file.relative,
});

const emptyDirectory = (): Directory => ({ files: [], folders: new Map() });

const directoryTree = (files: readonly OutlineFile[]): Directory => {
  const top = emptyDirectory();
  for (const file of files) {
    let directory = top;
    const segments = file.relative.split("/");
    for (const segment of segments.slice(0, -1)) {
      let next = directory.folders.get(segment);
      if (next === undefined) {
        next = emptyDirectory();
        directory.folders.set(segment, next);
      }
      directory = next;
    }
    directory.files.push(file);
  }
  return top;
};

const folderPath = (parent: string, name: string): string => {
  if (parent === "") {
    return name;
  }
  return `${parent}/${name}`;
};

const treeDescription = (file: OutlineFile, relative: string): string => {
  if (relative === "") {
    return file.description;
  }
  return "";
};

const treeChildren = (
  directory: Directory,
  relative: string,
  root: OutlineRoot,
  order: SortOrder,
): OutlineNode[] => {
  const folders = [...directory.folders]
    .map(([name, child]): FolderNode => {
      const names = [name];
      let path = folderPath(relative, name);
      let inner = child;
      while (inner.files.length === 0 && inner.folders.size === 1) {
        const [[next, deeper]] = inner.folders;
        names.push(next);
        path = folderPath(path, next);
        inner = deeper;
      }
      const children = treeChildren(inner, path, root, order);
      return {
        children,
        count: sum(children),
        key: `${root.key}/${path}`,
        kind: "folder",
        names,
        relative: path,
        root,
      };
    })
    .toSorted((one, other) =>
      sorted(
        {
          count: one.count,
          name: one.names[0] ?? "",
          path: folderPath(relative, one.names[0] ?? ""),
        },
        {
          count: other.count,
          name: other.names[0] ?? "",
          path: folderPath(relative, other.names[0] ?? ""),
        },
        order,
      ),
    );
  const files = directory.files
    .toSorted((one, other) => sorted(sortedFile(one), sortedFile(other), order))
    .map((file) => fileNode(file, treeDescription(file, relative)));
  return [...folders, ...files];
};

const rootChildren = (files: readonly OutlineFile[], options: OutlineOptions): OutlineNode[] => {
  const [first] = files;
  if (first === undefined) {
    return [];
  }
  if (options.mode === "tree" && first.root.key !== otherFilesKey) {
    return treeChildren(directoryTree(files), "", first.root, options.sortOrder);
  }
  return files
    .toSorted((one, other) => sorted(sortedFile(one), sortedFile(other), options.sortOrder))
    .map((file) => fileNode(file, file.description));
};

export const outline = (
  files: readonly OutlineFile[],
  options: OutlineOptions,
): readonly OutlineNode[] => {
  const roots = new Map<string, OutlineFile[]>();
  for (const file of files) {
    const held = roots.get(file.root.key);
    if (held === undefined) {
      roots.set(file.root.key, [file]);
    } else {
      held.push(file);
    }
  }
  const grouped = [...roots.values()].toSorted(
    ([one], [other]) => (one?.root.index ?? 0) - (other?.root.index ?? 0),
  );
  if (grouped.length <= 1) {
    return grouped.flatMap((held) => rootChildren(held, options));
  }
  return grouped.flatMap((held): RootNode[] => {
    const [first] = held;
    if (first === undefined) {
      return [];
    }
    const children = rootChildren(held, options);
    return [
      { children, count: sum(children), key: first.root.key, kind: "root", root: first.root },
    ];
  });
};

export const outlineRows = (
  nodes: readonly OutlineNode[],
  expanded: (node: OutlineNode) => boolean,
  level = 1,
): readonly OutlineRow<OutlineNode>[] =>
  nodes.flatMap((node) => {
    const row = { level, node };
    if (node.kind === "file" || !expanded(node)) {
      return [row];
    }
    return [row, ...outlineRows(node.children, expanded, level + 1)];
  });
