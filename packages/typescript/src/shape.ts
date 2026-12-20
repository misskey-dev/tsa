import * as operations from "./operations.ts";
import { accessorName, builderName, fieldSlot, kindTag, nodeKinds } from "@misskey-dev/tsa-runtime";
import { isNode, isNodeArray } from "./common.ts";
import type ts from "typescript";
import { valueKinds } from "./kinds.ts";

export type Item = ts.Node | ts.NodeArray<ts.Node>;

interface FieldShape {
  readonly nodes: readonly string[];
}

const interfaces: Readonly<
  Record<string, { readonly type: string; readonly fields: Readonly<Record<string, FieldShape>> }>
> = nodeKinds.interfaces;

const lists: ReadonlySet<string> = new Set([
  "ClassBody",
  "TSEnumBody",
  "TSInterfaceBody",
  "TSTypeParameterDeclaration",
  "TSTypeParameterInstantiation",
]);

const table = operations as unknown as Readonly<Record<string, (value: never) => unknown>>;

export const isItem = (value: unknown): value is Item => isNode(value) || isNodeArray(value);

export const kindFields = (kind: string): readonly string[] =>
  Object.keys(interfaces[kind]?.fields ?? {});

const fieldShape = (kind: string, field: string): FieldShape | undefined => {
  const fields = interfaces[kind]?.fields ?? {};
  if (Object.hasOwn(fields, field)) {
    return fields[field];
  }
  return undefined;
};

export const declares = (kind: string, field: string): boolean =>
  fieldShape(kind, field) !== undefined;

const nodeFields = (kind: string): readonly string[] =>
  kindFields(kind).filter((field) => (fieldShape(kind, field)?.nodes.length ?? 0) > 0);

export const read = (kind: string, field: string, node: Item): unknown => {
  const tag = kindTag(kind);
  if (tag === undefined) {
    return undefined;
  }
  const getter = table[accessorName(tag, field)] as ((value: Item) => unknown) | undefined;
  return getter?.(node);
};

export const create = (kind: string, fields: Readonly<Record<string, unknown>>): unknown => {
  const builder = table[builderName(kind)] as
    | ((value: Readonly<Record<string, unknown>>) => unknown)
    | undefined;
  return builder?.(fields);
};

export const holdsList = (
  kind: string,
  field: string,
  value: unknown,
): value is readonly unknown[] =>
  Array.isArray(value) &&
  !(fieldShape(kind, field)?.nodes.some((name) => lists.has(name)) ?? false);

export const isListSlot = (slot: ReadonlySet<string>): boolean =>
  [...lists].some((kind) => slot.has(kind));

export interface Field {
  readonly tag: string;
  readonly field: string;
  readonly holders: readonly string[];
  readonly value: unknown;
  readonly list: boolean;
  readonly identity: boolean;
}

export const fieldsAt = (node: Item, kinds: readonly string[]): readonly Field[] => {
  const found = new Map<string, Field & { readonly holders: string[] }>();
  for (const kind of kinds) {
    const tag = kindTag(kind);
    if (tag !== undefined) {
      for (const field of nodeFields(kind)) {
        const key = `${tag}.${field}`;
        const known = found.get(key);
        if (known === undefined) {
          const value = read(kind, field, node);
          const list = holdsList(kind, field, value);
          const identity = (!list && value === node) || (list && value.includes(node));
          found.set(key, { field, holders: [kind], identity, list, tag, value });
        } else {
          known.holders.push(kind);
        }
      }
    }
  }
  return [...found.values()];
};

export interface Roles {
  readonly kinds: readonly string[];
  readonly slots: readonly ReadonlySet<string>[];
}

export const expand = (node: Item, kinds: readonly string[]): Roles => {
  const all = [...kinds];
  const depths = new Map<string, number>();
  const slots: ReadonlySet<string>[] = [];
  const own = valueKinds(node);
  const seen = new Set<string>();
  for (const current of all) {
    const depth = (depths.get(current) ?? 0) + 1;
    for (const field of fieldsAt(node, [current])) {
      const key = `${field.tag}.${field.field}`;
      if (field.identity && !seen.has(key)) {
        seen.add(key);
        const slot = fieldSlot(field.holders, field.field);
        slots.push(slot);
        for (const kind of own) {
          if (slot.has(kind) && kind !== current) {
            depths.set(kind, Math.max(depths.get(kind) ?? 0, depth));
            if (!all.includes(kind)) {
              all.push(kind);
            }
          }
        }
      }
    }
  }
  return {
    kinds: all.toSorted((left, right) => (depths.get(left) ?? 0) - (depths.get(right) ?? 0)),
    slots,
  };
};
