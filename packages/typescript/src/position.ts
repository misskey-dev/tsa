import { type Field, type Item, declares, expand, fieldsAt, isItem, read } from "./shape.ts";
import { admits, fieldSlot, kindTag } from "@misskey-dev/tsa-runtime";
import { isNode, mapped } from "./common.ts";
import ts from "typescript";
import { valueKinds } from "./kinds.ts";

export interface Position {
  readonly kinds: readonly string[];
  readonly slot: ReadonlySet<string> | undefined;
  readonly inner: readonly ReadonlySet<string>[];
}

export const unplaced = (node: Item): Position => {
  const { kinds, slots } = expand(node, valueKinds(node));
  return { inner: slots, kinds, slot: undefined };
};

const directChild = (parent: ts.Node, child: ts.Node): boolean =>
  ts.forEachChild(
    parent,
    (item) => {
      if (item === child) {
        return true;
      }
      return undefined;
    },
    (items) => {
      if (items.includes(child)) {
        return true;
      }
      return undefined;
    },
  ) === true;

const tsParent = (child: Item, parent: Item): ts.Node | undefined => {
  if (!isNode(child) || !isNode(parent)) {
    return undefined;
  }
  if (directChild(parent, child)) {
    return parent;
  }
  return undefined;
};

const referencesBy = (field: Field, parent: Item, outer: Item | undefined): boolean | undefined => {
  const holder = field.holders.find((kind) => declares(kind, "computed"));
  if (holder !== undefined) {
    const computed = read(holder, "computed", parent);
    if (typeof computed === "boolean") {
      return computed;
    }
  }
  if (field.tag !== "ExportSpecifier" || field.field !== "local") {
    return false;
  }
  if (outer === undefined) {
    return undefined;
  }
  return read("ExportNamedDeclaration", "source", outer) === null;
};

const refined = (
  kinds: readonly string[],
  field: Field,
  parent: Item,
  outer: Item | undefined,
): readonly string[] => {
  if (!kinds.includes("IdentifierName") || !kinds.includes("IdentifierReference")) {
    return kinds;
  }
  const reference = referencesBy(field, parent, outer);
  if (reference === undefined) {
    return kinds;
  }
  if (reference) {
    return kinds.filter((kind) => kind !== "IdentifierName");
  }
  return kinds.filter((kind) => kind !== "IdentifierReference");
};

export const childPosition = (
  parent: Item,
  field: Field,
  child: Item,
  outer: Item | undefined,
): Position => {
  const slot = fieldSlot(field.holders, field.field);
  const own = valueKinds(child, tsParent(child, parent));
  const kinds = refined(
    own.filter((kind) => slot.has(kind)),
    field,
    parent,
    outer,
  );
  if (kinds.length === 0) {
    const { kinds: all, slots } = expand(child, own);
    return { inner: slots, kinds: all, slot: undefined };
  }
  const { kinds: all, slots } = expand(child, kinds);
  return { inner: slots, kinds: all, slot };
};

export const fieldItems = (field: Field): readonly unknown[] => {
  if (field.list) {
    return field.value as readonly unknown[];
  }
  return [field.value];
};

const joinedSlot = (
  left: ReadonlySet<string> | undefined,
  right: ReadonlySet<string> | undefined,
): ReadonlySet<string> | undefined => {
  if (left === undefined || right === undefined) {
    return undefined;
  }
  return new Set([...left, ...right]);
};

const joined = (left: Position, right: Position): Position => ({
  inner: [...left.inner, ...right.inner],
  kinds: [...new Set([...left.kinds, ...right.kinds])],
  slot: joinedSlot(left.slot, right.slot),
});

export const sharedPosition = (
  parent: Item,
  field: Field,
  fields: readonly Field[],
  child: Item,
  outer: Item | undefined,
): Position =>
  fields
    .filter((other) => other !== field && !other.identity && fieldItems(other).includes(child))
    .reduce(
      (position, other) => joined(position, childPosition(parent, other, child, outer)),
      childPosition(parent, field, child, outer),
    );

interface Frame {
  readonly node: Item;
  readonly position: Position;
  readonly parent: Item | undefined;
}

const frames: Frame[] = [];

export const pushFrame = (frame: Frame): void => {
  frames.push(frame);
};

export const popFrame = (): void => {
  frames.pop();
};

const search = (frame: Frame, target: Item): Position | undefined => {
  const queue: Frame[] = [frame];
  const seen = new Set<unknown>([frame.node]);
  for (const { node, position, parent } of queue) {
    const fields = fieldsAt(node, position.kinds);
    for (const field of fields) {
      if (!field.identity) {
        for (const item of fieldItems(field)) {
          if (isItem(item) && !seen.has(item)) {
            seen.add(item);
            const found = sharedPosition(node, field, fields, item, parent);
            if (item === target) {
              return found;
            }
            queue.push({ node: item, parent: node, position: found });
          }
        }
      }
    }
  }
  return undefined;
};

let locating = false;

const locate = (subject: Item): Position => {
  for (let index = frames.length - 1; index >= 0; index -= 1) {
    const frame = frames[index];
    if (frame?.node === subject) {
      return frame.position;
    }
  }
  if (locating) {
    return { inner: [], kinds: valueKinds(subject), slot: undefined };
  }
  locating = true;
  try {
    const top = frames.at(-1);
    return mapped(top, (frame) => search(frame, subject)) ?? unplaced(subject);
  } finally {
    locating = false;
  }
};

export const itemRoles = (subject: Item): readonly string[] => locate(subject).kinds;

export const placed = (subject: unknown, kinds: readonly string[]): boolean => {
  if (!isItem(subject)) {
    return false;
  }
  return locate(subject).kinds.some((kind) => kinds.includes(kind));
};

export const standsAs = (subject: unknown, goal: string): boolean => {
  if (!isItem(subject)) {
    return false;
  }
  const { slot, inner } = locate(subject);
  return slot === undefined || admits(slot, goal) || inner.some((found) => admits(found, goal));
};

export const tags = (kinds: readonly string[]): readonly string[] => [
  ...new Set(kinds.map((kind) => kindTag(kind)).filter((tag) => tag !== undefined)),
];
