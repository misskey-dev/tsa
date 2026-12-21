interface Typed {
  readonly type: string;
}

export interface View {
  readonly type: string;
  readonly fields: Readonly<Record<string, unknown>>;
}

export type Views = (
  value: object,
  parent: object | undefined,
) => readonly View[] | null | undefined;

type Place = "taggedQuasi" | "untaggedValue" | undefined;

const ignoredKeys: ReadonlySet<string> = new Set(["start", "end", "range", "parent", "raw"]);

const isNode = (value: object): value is Typed => "type" in value && typeof value.type === "string";

const childPlace = (type: string | undefined, key: string, place: Place): Place => {
  switch (type) {
    case "TaggedTemplateExpression":
      if (key === "quasi") {
        return "taggedQuasi";
      }
      return undefined;
    case "TemplateLiteral":
      if (key === "quasis" && place === "taggedQuasi") {
        return place;
      }
      return undefined;
    case "TemplateElement":
      if (key === "value" && place !== "taggedQuasi") {
        return "untaggedValue";
      }
      return undefined;
    default:
      return undefined;
  }
};

const comparedKeys = (fields: object, node: boolean, place: Place): Set<string> => {
  const keys = new Set(Object.keys(fields));
  if (place === "untaggedValue") {
    keys.delete("raw");
  }
  if (!node) {
    return keys;
  }
  for (const key of ignoredKeys) {
    keys.delete(key);
  }
  if (keys.has("regex")) {
    keys.delete("value");
  }
  return keys;
};

const keysOf = (left: object, right: object, node: boolean, place: Place): Set<string> => {
  const keys = comparedKeys(left, node, place);
  for (const key of comparedKeys(right, node, place)) {
    keys.add(key);
  }
  return keys;
};

export const equality = (views: Views): ((a: unknown, b: unknown) => boolean) => {
  const equalAt = (
    a: unknown,
    b: unknown,
    place: Place,
    parents: readonly [object | undefined, object | undefined],
  ): boolean => {
    if (a === b) {
      return true;
    }
    if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) {
      return false;
    }
    if (a instanceof RegExp || b instanceof RegExp) {
      return (
        a instanceof RegExp && b instanceof RegExp && a.source === b.source && a.flags === b.flags
      );
    }
    const left = views(a, parents[0]);
    const right = views(b, parents[1]);
    if (left !== undefined || right !== undefined) {
      return (
        Array.isArray(left) &&
        Array.isArray(right) &&
        left.length === right.length &&
        left.every((view: View, index) => {
          const other: View | undefined = right[index];
          return (
            other !== undefined && view.type === other.type && fieldsEqual(a, b, view, other, place)
          );
        })
      );
    }
    return itemsEqual(a, b, place, parents);
  };
  const itemsEqual = (
    a: object,
    b: object,
    place: Place,
    parents: readonly [object | undefined, object | undefined],
  ): boolean => {
    if (Array.isArray(a)) {
      return (
        Array.isArray(b) &&
        a.length === b.length &&
        a.every((item, index) => equalAt(item, b[index], place, parents))
      );
    }
    if (Array.isArray(b)) {
      return false;
    }
    for (const key of keysOf(a, b, false, place)) {
      if (
        !equalAt(
          (a as Record<string, unknown>)[key],
          (b as Record<string, unknown>)[key],
          undefined,
          parents,
        )
      ) {
        return false;
      }
    }
    return true;
  };
  const fieldsEqual = (a: object, b: object, left: View, right: View, place: Place): boolean => {
    for (const key of keysOf(left.fields, right.fields, true, place)) {
      const one = left.fields[key];
      const other = right.fields[key];
      const inner = childPlace(left.type, key, place);
      if (one === a && other === b) {
        if (Array.isArray(a) && !itemsEqual(a, b, inner, [a, b])) {
          return false;
        }
      } else if (!equalAt(one, other, inner, [a, b])) {
        return false;
      }
    }
    return true;
  };
  return (a, b) => equalAt(a, b, undefined, [undefined, undefined]);
};

export const equal = equality((value) => {
  if (isNode(value)) {
    return [{ fields: value as unknown as Readonly<Record<string, unknown>>, type: value.type }];
  }
  return undefined;
});
