interface Typed {
  readonly type: string;
}

type Place = "taggedQuasi" | "untaggedValue" | undefined;

const ignoredKeys: ReadonlySet<string> = new Set(["start", "end", "range", "parent", "raw"]);

const isNode = (value: object): value is Typed => "type" in value && typeof value.type === "string";

const childPlace = (parent: object, key: string, place: Place): Place => {
  if (!isNode(parent)) {
    return undefined;
  }
  switch (parent.type) {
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

const comparedKeys = (value: object, place: Place): Set<string> => {
  const keys = new Set(Object.keys(value));
  if (place === "untaggedValue") {
    keys.delete("raw");
  }
  if (!isNode(value)) {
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

const equalAt = (a: unknown, b: unknown, place?: Place): boolean => {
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
  if (Array.isArray(a)) {
    return (
      Array.isArray(b) &&
      a.length === b.length &&
      a.every((item, index) => equalAt(item, b[index], place))
    );
  }
  if (Array.isArray(b)) {
    return false;
  }
  const keys = comparedKeys(a, place);
  for (const key of comparedKeys(b, place)) {
    keys.add(key);
  }
  for (const key of keys) {
    if (
      !equalAt(
        (a as Record<string, unknown>)[key],
        (b as Record<string, unknown>)[key],
        childPlace(a, key, place),
      )
    ) {
      return false;
    }
  }
  return true;
};

export const equal = (a: unknown, b: unknown): boolean => equalAt(a, b);
