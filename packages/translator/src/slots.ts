import type { Construct, Hole, Node, Span } from "./parser.ts";
import { nodeKinds } from "@misskey-dev/tsa-runtime";
import type { Site, ValueHole } from "./site.ts";

export const inside = (inner: Span, outer: Span): boolean =>
  inner.start >= outer.start && inner.end <= outer.end;

export const owners = (
  holes: readonly Hole[],
  constructs: readonly Construct[],
): Map<Hole, Construct> => {
  const found = new Map<Hole, Construct>();
  for (const hole of holes) {
    let best: Construct | undefined = undefined;
    for (const construct of constructs) {
      if (
        inside(hole, construct.atom) &&
        (best === undefined || inside(construct.atom, best.atom))
      ) {
        best = construct;
      }
    }
    if (best !== undefined) {
      found.set(hole, best);
    }
  }
  return found;
};

export const isNode = (value: unknown): value is Node =>
  typeof value === "object" &&
  value !== null &&
  !Array.isArray(value) &&
  typeof (value as Node).type === "string";

export const children = (node: Node): Node[] => {
  const found: Node[] = [];
  for (const value of Object.values(node)) {
    if (Array.isArray(value)) {
      found.push(...value.filter(isNode));
    } else if (isNode(value)) {
      found.push(value);
    }
  }
  return found;
};

const typeName = (annotation: Node | null): string | undefined => {
  const name = annotation?.typeName;
  if (isNode(name) && typeof name.name === "string") {
    return name.name;
  }
  return undefined;
};

export const goal = (construct: Construct): string => {
  const { typeAnnotation } = construct;
  if (typeAnnotation === null) {
    return construct.goal;
  }
  if (typeAnnotation.type === "TSArrayType" && isNode(typeAnnotation.elementType)) {
    return typeName(typeAnnotation.elementType) ?? construct.goal;
  }
  return typeName(typeAnnotation) ?? construct.goal;
};

const names: Readonly<Record<string, readonly (string | null)[]>> = nodeKinds.names;

const holeDepth = (hole: Hole): number => {
  const name = typeName(hole.typeAnnotation);
  if (name === undefined) {
    return 0;
  }
  const exact = hole.nodes.indexOf(name);
  if (exact !== -1) {
    return exact;
  }
  const admitted = names[name] ?? [];
  return Math.max(
    0,
    hole.nodes.findIndex((node) => admitted.includes(node)),
  );
};

const listed = new Set(["SpreadCapture", "Rest", "Spread"]);

const nameStart = (node: Node, hole: Hole): boolean => {
  if (node.start === hole.start) {
    return true;
  }
  const decorators = [node.decorators].flat().filter(isNode);
  const [first] = decorators;
  const last = decorators.at(-1);
  if (first === undefined || last === undefined) {
    return false;
  }
  return (
    node.start === first.start &&
    hole.start >= last.end &&
    children(node).every((child) => decorators.includes(child) || child.start >= hole.end)
  );
};

const covers = (node: Node, hole: Hole): boolean =>
  (node.start === hole.start && node.end === hole.end) ||
  (node.type === "Identifier" && node.end > hole.end && nameStart(node, hole));

export const siteSlots = (site: Site): Map<Node, Hole> => {
  const slots = new Map<Node, Hole>();
  for (const hole of site.holes) {
    const levels: Node[][] = [];
    const items = new Set<Node>();
    if (site.construct.list) {
      for (const node of site.construct.body.filter(isNode)) {
        items.add(node);
      }
    }
    const visit = (node: Node, chain: number): void => {
      let level = 0;
      if (covers(node, hole)) {
        level = chain + 1;
        (levels[chain] ??= []).push(node);
      }
      for (const value of Object.values(node)) {
        if (Array.isArray(value)) {
          for (const item of value.filter(isNode)) {
            items.add(item);
          }
        }
      }
      for (const child of children(node)) {
        visit(child, level);
      }
    };
    for (const node of site.construct.body.filter(isNode)) {
      visit(node, 0);
    }
    let level = Math.min(holeDepth(hole), levels.length - 1);
    const listLevel = levels.findIndex((nodes) => nodes.some((node) => items.has(node)));
    if (listed.has(hole.kind) && listLevel !== -1) {
      level = listLevel;
    }
    for (const node of levels[level] ?? []) {
      slots.set(node, hole);
    }
  }
  return slots;
};

export const isValueHole = (hole: Hole): hole is ValueHole =>
  hole.kind === "Expression" ||
  hole.kind === "Spread" ||
  (hole.kind === "Wildcard" && hole.label !== null);
