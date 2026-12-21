import { type View, equality, kindTag } from "@misskey-dev/tsa-runtime";
import { isNode, isNodeArray } from "./common.ts";
import { kindFields, read } from "./shape.ts";
import { valueKinds } from "./kinds.ts";

const views = (value: object, parent: object | undefined): readonly View[] | null | undefined => {
  if (!isNode(value) && !isNodeArray(value)) {
    return undefined;
  }
  let around = undefined;
  if (isNode(parent)) {
    around = parent;
  }
  const tags = new Map<string, Record<string, unknown>>();
  for (const kind of valueKinds(value, around)) {
    const tag = kindTag(kind);
    if (tag !== undefined) {
      const fields = tags.get(tag) ?? {};
      for (const field of kindFields(kind)) {
        fields[field] = read(kind, field, value);
      }
      tags.set(tag, fields);
    }
  }
  if (tags.size > 0) {
    return [...tags]
      .toSorted(([left], [right]) => left.localeCompare(right))
      .map(([type, fields]) => ({ fields, type }));
  }
  if (isNode(value)) {
    return null;
  }
  return undefined;
};

export const equal = equality(views);
