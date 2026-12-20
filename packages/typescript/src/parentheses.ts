import { isNode } from "./common.ts";
import ts from "typescript";

export const enclosed = <T>(node: T): T | undefined => {
  if (!isNode(node)) {
    return undefined;
  }
  if (ts.isParenthesizedExpression(node)) {
    return node.expression as T;
  }
  if (ts.isParenthesizedTypeNode(node)) {
    return node.type as T;
  }
  return undefined;
};

export const enclosure = <T>(node: T): T => node;
