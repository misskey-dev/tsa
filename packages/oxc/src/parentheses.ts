import type {
  Expression,
  ParenthesizedExpression,
  TSParenthesizedType,
  TSType,
} from "./generated/types.ts";
import type { Runtime, Types } from "@misskey-dev/tsa-runtime";
import { isTyped } from "./position.ts";

export const enclosed: Runtime<Types>["enclosed"] = <T>(node: T): T | undefined => {
  if (!isTyped(node)) {
    return undefined;
  }
  if (node.type === "ParenthesizedExpression") {
    return Reflect.get(node, "expression") as T;
  }
  if (node.type === "TSParenthesizedType") {
    return Reflect.get(node, "typeAnnotation") as T;
  }
  return undefined;
};

export const enclosure: Runtime<Types>["enclosure"] = <T>(node: T): T => node;

function opened(node: ParenthesizedExpression): Expression;
function opened(node: TSParenthesizedType): TSType;
function opened(node: ParenthesizedExpression | TSParenthesizedType): Expression | TSType {
  if (node.type === "ParenthesizedExpression") {
    return node.expression;
  }
  return node.typeAnnotation;
}

export const withoutParentheses: Pick<Runtime<Types>, "enclosed" | "enclosure"> = {
  enclosed: <T>(node: T): T => node,
  enclosure: opened,
};
