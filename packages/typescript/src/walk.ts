import { Defect, type Visit, fieldSlot, kindTag } from "@misskey-dev/tsa-runtime";
import {
  type Field,
  type Item,
  create,
  declares,
  fieldsAt,
  isItem,
  kindFields,
  read,
} from "./shape.ts";
import {
  type Position,
  childPosition,
  fieldItems,
  popFrame,
  pushFrame,
  sharedPosition,
  tags,
  unplaced,
} from "./position.ts";
import { isNode, isNodeArray } from "./common.ts";
import { programFile, shebangText, unparenthesized } from "./expressions.ts";
import type { TypeScript } from "./types.ts";
import ts from "typescript";
import { valueKinds } from "./kinds.ts";

type Visitor = Visit<TypeScript>;

export class InvalidReplacement extends Error {
  readonly value: unknown;

  readonly replaced: Item;

  readonly parent: Item | undefined;

  constructor(value: unknown, replaced: Item, parent: Item | undefined) {
    super();
    this.name = "InvalidReplacement";
    this.value = value;
    this.replaced = replaced;
    this.parent = parent;
  }
}

const restLike = (node: unknown): boolean =>
  isNode(node) &&
  (ts.isSpreadElement(node) ||
    ts.isSpreadAssignment(node) ||
    ((ts.isBindingElement(node) || ts.isParameter(node)) && node.dotDotDotToken !== undefined));

const followed = (made: ts.NodeArray<ts.Node>, original: ts.NodeArray<ts.Node>): boolean =>
  original.hasTrailingComma &&
  made.length > 0 &&
  (!restLike(made.at(-1)) || restLike(original.at(-1)));

const represents = (made: unknown, original: unknown): boolean =>
  isNode(made) &&
  isNode(original) &&
  made.kind === original.kind &&
  (made === original || ts.getOriginalNode(made) === original);

const asStood = (made: unknown, original: unknown): unknown => {
  if (
    isNode(made) &&
    made.pos === -1 &&
    (ts.isParenthesizedExpression(made) || ts.isParenthesizedTypeNode(made)) &&
    unparenthesized(original) === original &&
    represents(unparenthesized(made), original)
  ) {
    return unparenthesized(made);
  }
  return made;
};

const emitFlags = (node: ts.Node): ts.EmitFlags => {
  const emitNode: unknown = Reflect.get(node, "emitNode");
  if (typeof emitNode !== "object" || emitNode === null) {
    return ts.EmitFlags.None;
  }
  const flags: unknown = Reflect.get(emitNode, "flags");
  if (typeof flags !== "number") {
    return ts.EmitFlags.None;
  }
  return flags;
};

const laidOut = (made: ts.Node, original: ts.Node): void => {
  if (made.pos !== -1 || made.kind !== original.kind) {
    return;
  }
  ts.setTextRange(made, original);
  ts.setEmitFlags(made, emitFlags(original));
  const multiLine: unknown = Reflect.get(original, "multiLine");
  if (typeof multiLine === "boolean") {
    Reflect.set(made, "multiLine", multiLine);
  }
  for (const key of Object.keys(made)) {
    const value: unknown = Reflect.get(made, key);
    const before: unknown = Reflect.get(original, key);
    if (isNodeArray(value) && isNodeArray(before) && value.pos === -1) {
      ts.setTextRange(value, before);
      if (followed(value, before)) {
        Reflect.set(value, "hasTrailingComma", true);
      }
      if (value.length === before.length) {
        value.forEach((item, index) => {
          const pair = before[index]!;
          const inner = asStood(item, pair);
          Reflect.set(value, index, inner);
          if (isNode(inner)) {
            laidOut(inner, pair);
          }
        });
      }
    } else if (isNode(value) && isNode(before)) {
      const inner = asStood(value, before);
      Reflect.set(made, key, inner);
      if (isNode(inner)) {
        laidOut(inner, before);
      }
    }
  }
};

const keep = (made: unknown, original: Item): Item => {
  if (isNode(made) && isNode(original)) {
    if (made.pos !== -1) {
      return made;
    }
    if (ts.isSourceFile(made) && ts.isSourceFile(original)) {
      return programFile(made.statements, shebangText(made), original);
    }
    laidOut(made, original);
    return ts.setOriginalNode(ts.setTextRange(made, original), original);
  }
  if (isNodeArray(made)) {
    if (made.pos === -1) {
      ts.setTextRange(made, original);
      if (isNodeArray(original) && followed(made, original)) {
        Reflect.set(made, "hasTrailingComma", true);
      }
    }
    return made;
  }
  throw new Defect();
};

const swap = (items: unknown, from: unknown, to: unknown): readonly unknown[] =>
  (items as readonly unknown[]).flatMap((item) => {
    if (item === from) {
      return [to].flat();
    }
    return [item];
  });

const putInto = (field: Field, from: unknown, to: unknown): unknown => {
  if (field.list) {
    return swap(field.value, from, to);
  }
  return to;
};

const rebuild = (
  node: Item,
  kinds: readonly string[],
  overrides: ReadonlyMap<string, unknown>,
): Item => {
  const kind = kinds.find((candidate) =>
    [...overrides.keys()].every((field) => declares(candidate, field)),
  );
  if (kind === undefined) {
    throw new Defect();
  }
  const fieldValue = (field: string): unknown => {
    if (overrides.has(field)) {
      return overrides.get(field);
    }
    return read(kind, field, node);
  };
  const fields = Object.fromEntries(kindFields(kind).map((field) => [field, fieldValue(field)]));
  return keep(create(kind, fields), node);
};

const fit = (replaced: Item, original: Item, position: Position): Item => {
  const { slot } = position;
  if (slot === undefined || replaced === original) {
    return replaced;
  }
  const kinds = valueKinds(replaced);
  if (kinds.some((kind) => slot.has(kind))) {
    return replaced;
  }
  for (const field of fieldsAt(original, position.kinds)) {
    const inner = fieldSlot(field.holders, field.field);
    if (field.identity && kinds.some((kind) => inner.has(kind))) {
      return rebuild(
        original,
        field.holders,
        new Map([[field.field, putInto(field, original, replaced)]]),
      );
    }
  }
  return replaced;
};

const offer = (
  visit: Visitor,
  node: Item,
  position: Position,
  parent: Item | undefined,
): unknown => {
  pushFrame({ node, parent, position });
  try {
    const replaced: unknown = visit(node, parent ?? null);
    if (replaced === undefined) {
      return descend(visit, node, position, parent);
    }
    if (isItem(replaced)) {
      return replaced;
    }
    if (!Array.isArray(replaced)) {
      throw new InvalidReplacement(replaced, node, parent);
    }
    const invalid = (replaced as readonly unknown[]).find((item) => !isItem(item));
    if (invalid !== undefined) {
      throw new InvalidReplacement(invalid, node, parent);
    }
    return replaced;
  } finally {
    popFrame();
  }
};

type Done = Map<unknown, unknown>;

const single = (
  visit: Visitor,
  field: Field,
  fields: readonly Field[],
  node: Item,
  parent: Item | undefined,
  done: Done,
): unknown => {
  const { value } = field;
  if (!isItem(value)) {
    return value;
  }
  if (done.has(value)) {
    return done.get(value);
  }
  const position = childPosition(node, field, value, parent);
  const replaced = offer(visit, value, sharedPosition(node, field, fields, value, parent), node);
  if (!isNode(replaced) && !(isNodeArray(replaced) && isNodeArray(value))) {
    throw new InvalidReplacement(replaced, value, node);
  }
  const next = fit(replaced, value, position);
  done.set(value, next);
  return next;
};

const settled = (replaced: unknown, item: Item, position: Position): unknown => {
  if (isNodeArray(replaced)) {
    return [...replaced];
  }
  if (Array.isArray(replaced)) {
    return replaced.map((each: Item) => fit(each, item, position));
  }
  return fit(replaced as Item, item, position);
};

const list = (
  visit: Visitor,
  field: Field,
  fields: readonly Field[],
  node: Item,
  parent: Item | undefined,
  done: Done,
): unknown => {
  const items = fieldItems(field);
  let changed = false;
  const next: unknown[] = [];
  for (const item of items) {
    if (isItem(item)) {
      if (!done.has(item)) {
        const position = childPosition(node, field, item, parent);
        const replaced = offer(
          visit,
          item,
          sharedPosition(node, field, fields, item, parent),
          node,
        );
        done.set(item, settled(replaced, item, position));
      }
      const result = done.get(item);
      changed ||= result !== item;
      next.push(...[result].flat());
    } else {
      next.push(item);
    }
  }
  if (changed) {
    return next;
  }
  return field.value;
};

const visitField = (
  visit: Visitor,
  field: Field,
  fields: readonly Field[],
  node: Item,
  parent: Item | undefined,
  done: Done,
): unknown => {
  if (field.list) {
    return list(visit, field, fields, node, parent, done);
  }
  return single(visit, field, fields, node, parent, done);
};

const descend = (
  visit: Visitor,
  node: Item,
  position: Position,
  parent: Item | undefined,
): Item => {
  const fields = fieldsAt(node, position.kinds);
  const changes = new Map<string, Map<string, unknown>>();
  const done: Done = new Map();
  for (const field of fields) {
    if (!field.identity) {
      const next = visitField(visit, field, fields, node, parent, done);
      if (next !== field.value) {
        const own = changes.get(field.tag) ?? new Map<string, unknown>();
        own.set(field.field, next);
        changes.set(field.tag, own);
      }
    }
  }
  if (changes.size === 0) {
    return node;
  }
  let current: Item = node;
  for (const tag of tags(position.kinds).toReversed()) {
    const own = new Map(changes.get(tag));
    if (current !== node) {
      for (const field of fields) {
        if (field.tag === tag && field.identity) {
          own.set(field.field, putInto(field, node, current));
        }
      }
    }
    if (own.size > 0) {
      current = rebuild(
        node,
        position.kinds.filter((kind) => kindTag(kind) === tag),
        own,
      );
    }
  }
  return current;
};

export const walk = <Root extends TypeScript["Node"]>(root: Root, visit: Visitor): Root => {
  const replaced = offer(visit, root, unplaced(root), undefined);
  if (isNode(replaced) || (isNodeArray(replaced) && isNodeArray(root))) {
    return replaced as Root;
  }
  throw new InvalidReplacement(replaced, root, undefined);
};
