import { Defect, type Parts, type Types, equal } from "@misskey-dev/tsa-runtime";
import type { TemplateElement, TemplateLiteral } from "./generated/types.ts";

const escaped = /\\|`|\$\{|\r/g;

const escape = (found: string): string => {
  if (found === "\r") {
    return "\\r";
  }
  return `\\${found}`;
};

const text = (quasi: TemplateElement | undefined): string => {
  const cookedText = quasi?.value.cooked;
  if (typeof cookedText !== "string") {
    throw new Defect();
  }
  return cookedText;
};

export const cooked = (literal: TemplateLiteral): boolean =>
  literal.quasis.every((quasi) => quasi.value.cooked !== null);

export const parts = (literal: TemplateLiteral): Parts<Types> => [
  text(literal.quasis[0]),
  ...literal.expressions.map(
    (expression, index) => [expression, text(literal.quasis[index + 1])] as const,
  ),
];

export const same = (literal: TemplateLiteral, [head, ...spans]: Parts<Types>): boolean =>
  literal.expressions.length === spans.length &&
  literal.quasis[0]?.value.cooked === head &&
  spans.every(
    ([expression, tail], index) =>
      equal(literal.expressions[index], expression) &&
      literal.quasis[index + 1]?.value.cooked === tail,
  );

export const template = ([head, ...spans]: Parts<Types>): TemplateLiteral => {
  const texts = [head, ...spans.map(([, tail]) => tail)];
  return {
    expressions: spans.map(([expression]) => expression),
    quasis: texts.map((cookedText, index) => ({
      tail: index === texts.length - 1,
      type: "TemplateElement",
      value: { cooked: cookedText, raw: cookedText.replace(escaped, escape) },
    })),
    type: "TemplateLiteral",
  };
};
