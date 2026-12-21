import { nodeKinds } from "./node-kinds.ts";

export interface Kind {
  readonly literal: string;
  readonly members: readonly string[];
}

export interface Shape {
  readonly nullable: boolean;
  readonly kinds: readonly Kind[];
}

export interface Field {
  readonly names: readonly string[];
  readonly slot: ReadonlySet<string>;
  readonly nullable: boolean;
  readonly list: boolean;
  readonly values: ReadonlySet<string>;
}

interface Typed {
  readonly type: string;
}

const names: Readonly<Record<string, readonly (string | null)[]>> = nodeKinds.names;

const interfaces: Readonly<
  Record<
    string,
    {
      readonly type: string;
      readonly fields: Readonly<
        Record<
          string,
          {
            readonly nodes: readonly string[];
            readonly values: readonly unknown[];
            readonly kinds: readonly string[];
            readonly list?: boolean;
          }
        >
      >;
    }
  >
> = nodeKinds.interfaces;

const owners = new Map<string, string[]>();
for (const [name, { type }] of Object.entries(interfaces)) {
  owners.set(type, [...(owners.get(type) ?? []), name]);
}

export const namedShape = (goal: string): Shape | undefined => {
  if (!Object.hasOwn(names, goal)) {
    return undefined;
  }
  const members = names[goal] ?? [];
  if (members.every((member) => member === null)) {
    return undefined;
  }
  const byLiteral = new Map<string, string[]>();
  for (const member of members) {
    if (member !== null) {
      const literal = interfaces[member]?.type ?? member;
      byLiteral.set(literal, [...(byLiteral.get(literal) ?? []), member]);
    }
  }
  return {
    kinds: [...byLiteral].map(([literal, list]) => ({ literal, members: list })),
    nullable: members.includes(null),
  };
};

export const literalOwners = (literal: string): readonly string[] => owners.get(literal) ?? [];

export const declares = (kind: string, field: string): boolean =>
  Object.hasOwn(interfaces[kind]?.fields ?? {}, field);

export const declaredByAll = (literal: string, field: string): boolean =>
  literalOwners(literal).every((owner) => declares(owner, field));

export const kindTag = (kind: string): string | undefined => interfaces[kind]?.type;

export const kindFields = (kind: string): readonly string[] =>
  Object.keys(interfaces[kind]?.fields ?? {});

const goalMembers = (name: string): readonly string[] =>
  (Object.hasOwn(names, name) && names[name]?.filter((member) => member !== null)) || [];

export const nameMembers = (goals: readonly string[]): readonly string[] => [
  ...new Set(goals.flatMap((goal) => goalMembers(goal))),
];

const fieldShape = (
  kind: string,
  key: string,
):
  | {
      readonly kinds: readonly string[];
      readonly values: readonly unknown[];
      readonly list?: boolean;
    }
  | undefined => {
  const fields = interfaces[kind]?.fields ?? {};
  if (!Object.hasOwn(fields, key)) {
    return undefined;
  }
  return fields[key];
};

const fieldNames = (kind: string, key: string): readonly string[] => {
  const fields = interfaces[kind]?.fields ?? {};
  if (!Object.hasOwn(fields, key)) {
    return [];
  }
  return fields[key]?.nodes ?? [];
};

export const fieldSlot = (kinds: readonly string[], key: string): ReadonlySet<string> =>
  new Set(kinds.flatMap((kind) => fieldNames(kind, key).flatMap((name) => goalMembers(name))));

const slots: readonly ReadonlySet<string>[] = Object.values(interfaces).flatMap(({ fields }) =>
  Object.values(fields).map(({ nodes }) => new Set(nodes.flatMap((name) => goalMembers(name)))),
);

export const admits = (slot: ReadonlySet<string>, goal: string): boolean =>
  goalMembers(goal).every((member) => slot.has(member));

export const standsOutside = (members: readonly string[], goal: string): boolean =>
  slots.some((slot) => members.some((member) => slot.has(member)) && !admits(slot, goal));

export const kindsField = (kinds: readonly string[], key: string): Field => ({
  list: kinds.some((kind) => fieldShape(kind, key)?.list === true),
  names: [...new Set(kinds.flatMap((kind) => fieldNames(kind, key)))],
  nullable: kinds.some((kind) => fieldShape(kind, key)?.kinds.includes("null") === true),
  slot: fieldSlot(kinds, key),
  values: new Set(
    kinds.flatMap((kind) => {
      const shape = fieldShape(kind, key);
      return [
        ...(shape?.kinds ?? []),
        ...(shape?.values ?? []).map((value) => JSON.stringify(value)),
      ];
    }),
  ),
});

const fieldValue = (node: object, key: string): unknown => Reflect.get(node, key);

const typeName = (value: unknown): unknown => {
  if (typeof value === "object" && value !== null) {
    return Reflect.get(value, "type");
  }
  return undefined;
};

const privateName = (value: unknown): boolean => typeName(value) === "PrivateIdentifier";

const discriminators = new Map<string, (node: object) => boolean>([
  ["AssignmentTargetPropertyIdentifier", (node) => fieldValue(node, "shorthand") === true],
  ["AssignmentTargetPropertyProperty", (node) => fieldValue(node, "shorthand") !== true],
  ["BigIntLiteral", (node) => typeof fieldValue(node, "value") === "bigint"],
  ["BinaryExpression", (node) => !privateName(fieldValue(node, "left"))],
  ["BindingIdentifier", (node) => fieldValue(node, "name") !== "this"],
  ["BooleanLiteral", (node) => typeof fieldValue(node, "value") === "boolean"],
  ["ComputedMemberExpression", (node) => fieldValue(node, "computed") === true],
  ["Directive", (node) => typeof fieldValue(node, "directive") === "string"],
  ["ExpressionStatement", (node) => typeof fieldValue(node, "directive") !== "string"],
  ["NullLiteral", (node) => fieldValue(node, "value") === null && !("regex" in node)],
  ["NumericLiteral", (node) => typeof fieldValue(node, "value") === "number"],
  [
    "ObjectMethodProperty",
    (node) => fieldValue(node, "method") === true || fieldValue(node, "kind") !== "init",
  ],
  [
    "ObjectProperty",
    (node) => fieldValue(node, "kind") === "init" && fieldValue(node, "method") !== true,
  ],
  ["PrivateFieldExpression", (node) => privateName(fieldValue(node, "property"))],
  ["PrivateInExpression", (node) => privateName(fieldValue(node, "left"))],
  ["RegExpLiteral", (node) => "regex" in node],
  [
    "StaticMemberExpression",
    (node) => fieldValue(node, "computed") !== true && !privateName(fieldValue(node, "property")),
  ],
  ["StringLiteral", (node) => typeof fieldValue(node, "value") === "string"],
  ["TSGlobalDeclaration", (node) => fieldValue(node, "global") === true],
  ["TSModuleDeclaration", (node) => fieldValue(node, "global") !== true],
  ["TSThisParameter", (node) => fieldValue(node, "name") === "this"],
]);

export const ownKinds = (node: Typed): readonly string[] =>
  literalOwners(node.type).filter((kind) => discriminators.get(kind)?.(node) ?? true);

const inspected = new Map<string, string>([
  ["BinaryExpression", "left"],
  ["PrivateFieldExpression", "property"],
  ["PrivateInExpression", "left"],
  ["StaticMemberExpression", "property"],
]);

export const patternKinds = (node: Typed, holed: (key: string) => boolean): readonly string[] =>
  literalOwners(node.type).filter((kind) => {
    const key = inspected.get(kind);
    return (discriminators.get(kind)?.(node) ?? true) || (key !== undefined && holed(key));
  });

const referencesBy = (
  parent: Typed,
  key: string,
  outer: Typed | undefined,
): boolean | undefined => {
  const computed: unknown = Reflect.get(parent, "computed");
  if (typeof computed === "boolean") {
    return computed;
  }
  if (parent.type !== "ExportSpecifier" || key !== "local") {
    return false;
  }
  if (outer === undefined) {
    return undefined;
  }
  return Reflect.get(outer, "source") === null;
};

export const positional = (
  kinds: readonly string[],
  parent: Typed,
  key: string,
  outer: Typed | undefined,
): readonly string[] => {
  if (!kinds.includes("IdentifierName") || !kinds.includes("IdentifierReference")) {
    return kinds;
  }
  const reference = referencesBy(parent, key, outer);
  if (reference === undefined) {
    return kinds;
  }
  let excluded = "IdentifierReference";
  if (reference) {
    excluded = "IdentifierName";
  }
  return kinds.filter((kind) => kind !== excluded);
};
