import { type Spelling, isNode, unchained } from "./units.ts";

type Copy = Record<string, unknown>;

const bindingName = (value: unknown): string | undefined => {
  if (!isNode(value)) {
    return undefined;
  }
  if (value.type === "Identifier") {
    return (value as { readonly name?: string }).name;
  }
  if (value.type === "AssignmentPattern") {
    return bindingName((value as { readonly left?: unknown }).left);
  }
  return undefined;
};

const leftAssociate = (node: Copy): Copy => {
  const { right } = node;
  if (!isNode(right) || right.type !== "LogicalExpression") {
    return node;
  }
  const inner = right as unknown as Copy;
  if (inner["operator"] !== node["operator"]) {
    return node;
  }
  const left = leftAssociate({ ...node, right: inner["left"] });
  return leftAssociate({ ...node, left, right: inner["right"] });
};

const bodies: Readonly<Record<string, string>> = {
  ForInStatement: "body",
  ForOfStatement: "body",
  ForStatement: "body",
  IfStatement: "alternate",
  LabeledStatement: "body",
  WhileStatement: "body",
  WithStatement: "body",
};

const endsWithDanglingIf = (value: unknown): boolean => {
  if (!isNode(value)) {
    return false;
  }
  const next = (value as unknown as Copy)[bodies[value.type] ?? ""];
  return (
    (value.type === "IfStatement" && next === null) ||
    (next !== undefined && endsWithDanglingIf(next))
  );
};

export const normalize = (value: unknown, spelling: Spelling): unknown => {
  if (Array.isArray(value)) {
    return value.map((item) => normalize(item, spelling));
  }
  if (typeof value === "symbol") {
    return spelling.get(value) ?? value;
  }
  if (!isNode(value)) {
    return value;
  }
  if (value.type === "ParenthesizedExpression") {
    return normalize((value as { readonly expression?: unknown }).expression, spelling);
  }
  const element = unchained(value);
  if (element !== value) {
    return normalize(element, spelling);
  }
  if (value.type === "TSUnionType" || value.type === "TSIntersectionType") {
    const { types } = value as { readonly types?: readonly unknown[] };
    if (types?.length === 1) {
      return normalize(types[0], spelling);
    }
  }
  const copy: Copy = {};
  for (const [key, item] of Object.entries(value)) {
    copy[key] = normalize(item, spelling);
  }
  if (value.type === "Property" && copy["computed"] === false && copy["kind"] === "init") {
    const key = bindingName(copy["key"]);
    if (key !== undefined && key !== "__proto__") {
      copy["shorthand"] = key === bindingName(copy["value"]);
    }
  }
  if (value.type === "LogicalExpression") {
    return leftAssociate(copy);
  }
  if (value.type === "IfStatement") {
    const { consequent } = copy;
    if (isNode(consequent) && consequent.type === "BlockStatement") {
      const { body } = consequent as unknown as Copy;
      if (Array.isArray(body) && body.length === 1) {
        const [statement]: readonly unknown[] = body;
        if (endsWithDanglingIf(statement)) {
          copy["consequent"] = statement;
        }
      }
    }
  }
  return copy;
};
