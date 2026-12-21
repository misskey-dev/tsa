import { Defect, type Parts } from "@misskey-dev/tsa-runtime";
import {
  createTemplateElement,
  createTemplateLiteral,
  rawText,
  templateElementValue,
  templateLiteralExpressions,
  templateLiteralQuasis,
} from "./literals.ts";
import type { TypeScript } from "./types.ts";
import { equal } from "./equal.ts";
import type ts from "typescript";

type Literal = TypeScript["TemplateLiteral"];

const text = (quasi: ts.TemplateLiteralToken | undefined): string => {
  if (quasi === undefined) {
    throw new Defect();
  }
  const cookedText = templateElementValue(quasi).cooked;
  if (cookedText === null) {
    throw new Defect();
  }
  return cookedText;
};

export const cooked = (literal: Literal): boolean =>
  templateLiteralQuasis(literal).every((quasi) => templateElementValue(quasi).cooked !== null);

export const parts = (literal: Literal): Parts<TypeScript> => {
  const quasis = templateLiteralQuasis(literal);
  return [
    text(quasis[0]),
    ...templateLiteralExpressions(literal).map(
      (expression, index) => [expression, text(quasis[index + 1])] as const,
    ),
  ];
};

export const same = (literal: Literal, [head, ...spans]: Parts<TypeScript>): boolean => {
  const quasis = templateLiteralQuasis(literal);
  const expressions = templateLiteralExpressions(literal);
  return (
    expressions.length === spans.length &&
    templateElementValue(quasis[0] as ts.TemplateLiteralToken).cooked === head &&
    spans.every(
      ([expression, tail], index) =>
        equal(expressions[index], expression) &&
        templateElementValue(quasis[index + 1] as ts.TemplateLiteralToken).cooked === tail,
    )
  );
};

export const template = ([head, ...spans]: Parts<TypeScript>): Literal => {
  const texts = [head, ...spans.map(([, tail]) => tail)];
  return createTemplateLiteral({
    expressions: spans.map(([expression]) => expression),
    quasis: texts.map((cookedText, index) =>
      createTemplateElement({
        tail: index === texts.length - 1,
        value: { cooked: cookedText, raw: rawText(cookedText) },
      }),
    ),
  });
};
