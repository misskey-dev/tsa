import { type Types, type Visit, describe } from "@misskey-dev/tsa-runtime";
import { isPosition, isTyped, popFrame, pushFrame } from "./position.ts";
import type { Node } from "./generated/types.ts";

const located = (parent: Node | undefined, key: string | undefined): string => {
  if (parent === undefined) {
    return "";
  }
  return ` in '${parent.type}.${key}'`;
};

export class InvalidReplacement extends Error {
  readonly value: unknown;

  readonly replaced: Node;

  readonly parent: Node | undefined;

  readonly key: string | undefined;

  constructor(value: unknown, replaced: Node, parent: Node | undefined, key: string | undefined) {
    if (Array.isArray(value)) {
      super(`A list cannot replace '${replaced.type}'${located(parent, key)}.`);
    } else {
      super(`'${describe(value)}' is not a node or a list of nodes.`);
    }
    this.name = "InvalidReplacement";
    this.value = value;
    this.replaced = replaced;
    this.parent = parent;
    this.key = key;
  }
}

const isNode = (value: unknown): value is Node => isTyped(value);

const isNodeList = (value: unknown): value is readonly Node[] =>
  Array.isArray(value) && value.every((item) => isNode(item));

const replace = (
  visit: Visit<Types>,
  node: Node,
  parent: Node | undefined,
  key: string | undefined,
): Node | readonly Node[] => {
  pushFrame(node, parent, key);
  try {
    const replaced: unknown = visit(node, parent ?? null);
    if (replaced === undefined) {
      return descend(visit, node);
    }
    if (isNode(replaced) || isNodeList(replaced)) {
      return replaced;
    }
    if (!Array.isArray(replaced)) {
      throw new InvalidReplacement(replaced, node, parent, key);
    }
    throw new InvalidReplacement(
      (replaced as readonly unknown[]).find((item) => !isNode(item)),
      node,
      parent,
      key,
    );
  } finally {
    popFrame();
  }
};

const replaceSingle = (
  visit: Visit<Types>,
  node: Node,
  parent: Node | undefined,
  key: string | undefined,
): Node => {
  const replaced = replace(visit, node, parent, key);
  if (isNodeList(replaced)) {
    throw new InvalidReplacement(replaced, node, parent, key);
  }
  return replaced;
};

const replaceItems = (
  visit: Visit<Types>,
  items: readonly unknown[],
  parent: Node,
  key: string,
): readonly unknown[] => {
  let changed = false;
  const replaced: unknown[] = [];
  for (const item of items) {
    let next: unknown = item;
    if (isNode(item)) {
      next = replace(visit, item, parent, key);
    }
    if (next !== item) {
      changed = true;
    }
    replaced.push(...[next].flat());
  }
  if (changed) {
    return replaced;
  }
  return items;
};

const descend = (visit: Visit<Types>, node: Node): Node => {
  let changes: Record<string, unknown> | undefined = undefined;
  for (const [key, value] of Object.entries(node)) {
    if (!isPosition(key)) {
      let next: unknown = value;
      if (Array.isArray(value)) {
        next = replaceItems(visit, value, node, key);
      } else if (isNode(value)) {
        next = replaceSingle(visit, value, node, key);
      }
      if (next !== value) {
        changes ??= {};
        changes[key] = next;
      }
    }
  }
  if (changes === undefined) {
    return node;
  }
  return Object.freeze({ ...node, ...changes }) as Node;
};

export const walk = <Root extends Node>(root: Root, visit: Visit<Types>): Root =>
  replaceSingle(visit, root, undefined, undefined) as Root;
