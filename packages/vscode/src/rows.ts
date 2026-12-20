import {
  type OutlineNode,
  type OutlineOptions,
  type OutlineRoot,
  outline,
  placement,
} from "./outline.ts";
import type { FileReport } from "./worker.ts";

export type CollapseResults = "alwaysCollapse" | "alwaysExpand" | "auto";

export type RowKind = "failure" | "file" | "folder" | "hit" | "root";

export interface ResultRow {
  readonly ancestors: readonly string[];
  readonly count: number;
  readonly hit: number;
  readonly key: string;
  readonly kind: RowKind;
  readonly level: number;
  readonly node: OutlineNode | undefined;
  readonly report: FileReport | undefined;
}

export interface RowsInput {
  readonly expanded: (key: string, row: Omit<ResultRow, "ancestors" | "level">) => boolean;
  readonly options: OutlineOptions;
  readonly reports: readonly FileReport[];
  readonly roots: readonly OutlineRoot[];
}

const collapseLimit = 10;

export const nodeKey = (node: OutlineNode): string => `${node.kind}:${node.key}`;

export const hitKey = (path: string, index: number): string => `hit:${index}:${path}`;

export const failureKey = (path: string): string => `failure:${path}`;

export const collapsedByDefault = (
  kind: RowKind,
  count: number,
  setting: CollapseResults,
): boolean => {
  if (setting === "alwaysCollapse") {
    return kind !== "hit" && kind !== "failure";
  }
  return (
    kind !== "hit" && kind !== "failure" && count > collapseLimit && setting !== "alwaysExpand"
  );
};

export const resultOutline = ({
  options,
  reports,
  roots,
}: Omit<RowsInput, "expanded">): readonly OutlineNode[] => {
  const placed = placement(roots, options.ignoreCase);
  return outline(
    reports.map((report) => ({
      ...placed(report.root, report.relative),
      count: report.hits.length,
      description: options.description(report.root, report.relative),
      path: report.path,
    })),
    options,
  );
};

export const resultRows = (input: RowsInput): readonly ResultRow[] => {
  const reports = new Map(input.reports.map((report) => [report.path, report]));
  const rows: ResultRow[] = [];
  const fileRows = (report: FileReport, ancestors: readonly string[], level: number): void => {
    if (report.error !== undefined) {
      rows.push({
        ancestors,
        count: 0,
        hit: -1,
        key: failureKey(report.path),
        kind: "failure",
        level,
        node: undefined,
        report,
      });
    }
    for (const [index] of report.hits.entries()) {
      rows.push({
        ancestors,
        count: 0,
        hit: index,
        key: hitKey(report.path, index),
        kind: "hit",
        level,
        node: undefined,
        report,
      });
    }
  };
  const walk = (nodes: readonly OutlineNode[], ancestors: readonly string[]): void => {
    for (const node of nodes) {
      const key = nodeKey(node);
      let report = undefined;
      if (node.kind === "file") {
        report = reports.get(node.key);
      }
      const shape = { count: node.count, hit: -1, key, kind: node.kind, node, report };
      const open = input.expanded(key, shape);
      rows.push({ ...shape, ancestors, level: ancestors.length + 1 });
      const inner = [...ancestors, key];
      if (open && node.kind === "file" && report !== undefined) {
        fileRows(report, inner, inner.length + 1);
      } else if (open && node.kind !== "file") {
        walk(node.children, inner);
      }
    }
  };
  walk(resultOutline(input), []);
  return rows;
};

export const descendantKeys = (node: OutlineNode): readonly string[] => {
  if (node.kind === "file") {
    return [nodeKey(node)];
  }
  return [nodeKey(node), ...node.children.flatMap(descendantKeys)];
};

export const filePaths = (node: OutlineNode): readonly string[] => {
  if (node.kind === "file") {
    return [node.key];
  }
  return node.children.flatMap(filePaths);
};

export const findNode = (
  nodes: readonly OutlineNode[],
  key: string,
): { readonly ancestors: readonly OutlineNode[]; readonly node: OutlineNode } | undefined => {
  for (const node of nodes) {
    if (nodeKey(node) === key) {
      return { ancestors: [], node };
    }
    if (node.kind !== "file") {
      const found = findNode(node.children, key);
      if (found !== undefined) {
        return { ancestors: [node, ...found.ancestors], node: found.node };
      }
    }
  }
  return undefined;
};
