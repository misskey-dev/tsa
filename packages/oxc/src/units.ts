import { nodeKinds } from "@misskey-dev/tsa-runtime";

export type Unit = "Expression" | "Statement" | "TSType";

export type Printed = Unit | "Program" | "Statements";

export type Spelling = ReadonlyMap<symbol, string>;

const units = new Map<string, Unit>();

for (const unit of ["Statement", "TSType", "Expression"] as const) {
  const interfaces = nodeKinds.interfaces as Readonly<Record<string, { readonly type?: string }>>;
  for (const kind of nodeKinds.names[unit]) {
    const type = interfaces[kind]?.type;
    if (type !== undefined && !units.has(type)) {
      units.set(type, unit);
    }
  }
}

export interface Node {
  readonly type: string;
  readonly start: number;
  readonly end: number;
}

export const isNode = (value: unknown): value is Node =>
  typeof value === "object" &&
  value !== null &&
  !Array.isArray(value) &&
  typeof (value as { type?: unknown }).type === "string";

const shortCircuits = (value: unknown): boolean => {
  if (!isNode(value)) {
    return false;
  }
  const node = value as unknown as Readonly<Record<string, unknown>>;
  switch (value.type) {
    case "MemberExpression":
      return node["optional"] === true || shortCircuits(node["object"]);
    case "CallExpression":
      return node["optional"] === true || shortCircuits(node["callee"]);
    case "TSNonNullExpression":
      return shortCircuits(node["expression"]);
    default:
      return false;
  }
};

export const unchained = (value: unknown): unknown => {
  if (isNode(value) && value.type === "ChainExpression") {
    const { expression } = value as { readonly expression?: unknown };
    if (!shortCircuits(expression)) {
      return expression;
    }
  }
  return value;
};

export const nodeUnit = (value: unknown): Unit | undefined => {
  if (isNode(value)) {
    return units.get(value.type);
  }
  return undefined;
};

export const printedKind = (value: unknown): Printed => {
  if (Array.isArray(value)) {
    return "Statements";
  }
  if (isNode(value) && value.type === "Program") {
    return "Program";
  }
  return nodeUnit(value) ?? "Expression";
};

export const serialize = (
  printed: Printed,
  value: unknown,
  hole: (node: Node, unit: Unit) => unknown,
  spelling: Spelling,
): string => {
  const root = { kind: printed, value };
  return JSON.stringify(root, function replacer(this: unknown, _key, original: unknown) {
    const item = unchained(original);
    if (typeof item === "bigint" || item instanceof RegExp) {
      return null;
    }
    if (typeof item === "symbol") {
      return spelling.get(item);
    }
    if (this === root) {
      return item;
    }
    const unit = nodeUnit(item);
    if (unit === undefined) {
      return item;
    }
    return hole(item as Node, unit);
  });
};

export const frames: Readonly<Record<Printed, readonly [string, string]>> = {
  Expression: ["(", ");"],
  Program: ["", ""],
  Statement: ["", ""],
  Statements: ["", ""],
  TSType: ["type T = ", ";"],
};
