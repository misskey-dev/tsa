import { type O, UnrepresentableNode, factory, nullable, sourceFile } from "./common.ts";
import ts from "typescript";
import { typeArguments } from "./bindings.ts";

const SK = ts.SyntaxKind;

const escaped = /\\|`|\$\{|\r/g;

const escape = (found: string): string => {
  if (found === "\r") {
    return "\\r";
  }
  return `\\${found}`;
};

export const rawText = (text: string): string => text.replace(escaped, escape);

const scanner = ts.createScanner(ts.ScriptTarget.Latest, false);

export const cookable = (raw: string): boolean => {
  let valid = true;
  scanner.setOnError(() => {
    valid = false;
  });
  scanner.setText(`\`${raw}\``);
  scanner.scan();
  const kind = scanner.reScanTemplateToken(false);
  const whole = scanner.getTokenEnd() === scanner.getText().length;
  scanner.setOnError(undefined);
  scanner.setText(undefined);
  return valid && whole && kind === SK.NoSubstitutionTemplateLiteral;
};

type Quasi = ts.TemplateLiteralToken;

type QuasiKind = Quasi["kind"];

const quasiValue = (node: Quasi): { readonly raw: string; readonly cooked: string | null } => {
  const raw = node.rawText ?? rawText(node.text);
  if (cookable(raw)) {
    return { cooked: node.text, raw };
  }
  return { cooked: null, raw };
};

const quasi = <K extends QuasiKind>(
  kind: K,
  text: string,
  raw: string,
): Extract<Quasi, { readonly kind: K }> => {
  switch (kind) {
    case SK.NoSubstitutionTemplateLiteral:
      return factory.createNoSubstitutionTemplateLiteral(text, raw) as Extract<
        Quasi,
        { readonly kind: K }
      >;
    case SK.TemplateHead:
      return factory.createTemplateHead(text, raw) as Extract<Quasi, { readonly kind: K }>;
    case SK.TemplateMiddle:
      return factory.createTemplateMiddle(text, raw) as Extract<Quasi, { readonly kind: K }>;
    default:
      return factory.createTemplateTail(text, raw) as Extract<Quasi, { readonly kind: K }>;
  }
};

export const quasiAs = <K extends QuasiKind>(
  node: Quasi,
  kind: K,
): Extract<Quasi, { readonly kind: K }> => {
  if (node.kind === kind) {
    return node as Extract<Quasi, { readonly kind: K }>;
  }
  const { raw, cooked } = quasiValue(node);
  return quasi(kind, cooked ?? raw, raw);
};

export const templateQuasis = (
  head: Quasi,
  spans: readonly { readonly literal: ts.TemplateMiddle | ts.TemplateTail }[],
): readonly Quasi[] => [head, ...spans.map((span) => span.literal)];

export const templateSpans = <T>(
  quasis: readonly Quasi[],
  items: readonly T[],
  span: (item: T, literal: ts.TemplateMiddle | ts.TemplateTail) => ts.Node,
): { readonly head: ts.TemplateHead; readonly spans: ts.Node[] } => {
  const [first, ...rest] = quasis;
  if (first === undefined || rest.length !== items.length) {
    throw new UnrepresentableNode();
  }
  return {
    head: quasiAs(first, SK.TemplateHead),
    spans: items.map((item, index) => {
      const literal = rest[index];
      if (literal === undefined) {
        throw new UnrepresentableNode();
      }
      if (index === items.length - 1) {
        return span(item, quasiAs(literal, SK.TemplateTail));
      }
      return span(item, quasiAs(literal, SK.TemplateMiddle));
    }),
  };
};

export const templateLiteralQuasis: O["templateLiteralQuasis"] = (node) => {
  if (ts.isNoSubstitutionTemplateLiteral(node)) {
    return [node];
  }
  return templateQuasis(node.head, node.templateSpans);
};

export const templateLiteralExpressions: O["templateLiteralExpressions"] = (node) => {
  if (ts.isNoSubstitutionTemplateLiteral(node)) {
    return [];
  }
  return node.templateSpans.map((span) => span.expression);
};

export const createTemplateLiteral: O["createTemplateLiteral"] = ({ quasis, expressions }) => {
  const [first] = quasis;
  if (expressions.length === 0 && quasis.length === 1 && first !== undefined) {
    return quasiAs(first, SK.NoSubstitutionTemplateLiteral);
  }
  const { head, spans } = templateSpans(quasis, expressions, (expression, literal) =>
    factory.createTemplateSpan(expression, literal),
  );
  return factory.createTemplateExpression(head, spans as ts.TemplateSpan[]);
};

export const taggedTemplateExpressionTag: O["taggedTemplateExpressionTag"] = (node) => node.tag;

export const taggedTemplateExpressionTypeArguments: O["taggedTemplateExpressionTypeArguments"] = (
  node,
) => nullable(node.typeArguments);

export const taggedTemplateExpressionQuasi: O["taggedTemplateExpressionQuasi"] = (node) =>
  node.template;

export const createTaggedTemplateExpression: O["createTaggedTemplateExpression"] = ({
  tag,
  typeArguments: types,
  quasi: template,
}) => factory.createTaggedTemplateExpression(tag, typeArguments(types), template);

export const templateElementValue: O["templateElementValue"] = (node) => quasiValue(node);

export const templateElementTail: O["templateElementTail"] = (node) =>
  node.kind === SK.NoSubstitutionTemplateLiteral || node.kind === SK.TemplateTail;

export const createTemplateElement: O["createTemplateElement"] = ({ value, tail }) => {
  if (tail) {
    return quasi(SK.TemplateTail, value.cooked ?? value.raw, value.raw);
  }
  return quasi(SK.TemplateHead, value.cooked ?? value.raw, value.raw);
};

export const v8IntrinsicExpressionName: O["v8IntrinsicExpressionName"] = () => {
  throw new UnrepresentableNode();
};

export const v8IntrinsicExpressionArguments: O["v8IntrinsicExpressionArguments"] = () => {
  throw new UnrepresentableNode();
};

export const createV8IntrinsicExpression: O["createV8IntrinsicExpression"] = () => {
  throw new UnrepresentableNode();
};

type Literal =
  | ts.BigIntLiteral
  | ts.BooleanLiteral
  | ts.NullLiteral
  | ts.NumericLiteral
  | ts.RegularExpressionLiteral
  | ts.StringLiteral;

const pattern = (
  node: ts.RegularExpressionLiteral,
): { readonly pattern: string; readonly flags: string } => {
  const slash = node.text.lastIndexOf("/");
  return { flags: node.text.slice(slash + 1), pattern: node.text.slice(1, slash) };
};

const regExpValue = (node: ts.RegularExpressionLiteral): RegExp | null => {
  const { pattern: source, flags } = pattern(node);
  try {
    return new RegExp(source, flags);
  } catch {
    return null;
  }
};

const separators = /_/g;

const numberValue = (text: string): number => Number(text.replace(separators, ""));

const bigIntOrNull = (text: string): bigint | null => {
  try {
    return BigInt(text.replace(separators, ""));
  } catch {
    return null;
  }
};

const bigIntValue = (node: ts.BigIntLiteral): bigint =>
  BigInt(node.text.slice(0, -1).replace(separators, ""));

export const literalValue: O["literalValue"] = (node: Literal) => {
  switch (node.kind) {
    case SK.TrueKeyword:
      return true;
    case SK.FalseKeyword:
      return false;
    case SK.NullKeyword:
      return null;
    case SK.NumericLiteral:
      return numberValue(node.text);
    case SK.BigIntLiteral:
      return bigIntValue(node);
    case SK.RegularExpressionLiteral:
      return regExpValue(node) as RegExp;
    default:
      return node.text;
  }
};

export const literalRaw: O["literalRaw"] = (node: Literal) => {
  const source = sourceFile(node);
  if (source === undefined || node.pos < 0) {
    return null;
  }
  return node.getText(source);
};

export const literalBigint: O["literalBigint"] = (node: Literal) => {
  if (node.kind === SK.BigIntLiteral) {
    return bigIntValue(node).toString();
  }
  return undefined;
};

export const literalRegex: O["literalRegex"] = (node: Literal) => {
  if (node.kind === SK.RegularExpressionLiteral) {
    return pattern(node);
  }
  return undefined;
};

export const createBooleanLiteral: O["createBooleanLiteral"] = ({ value }) => {
  if (value) {
    return factory.createTrue();
  }
  return factory.createFalse();
};

export const createNullLiteral: O["createNullLiteral"] = () => factory.createNull();

export const createNumericLiteral: O["createNumericLiteral"] = ({ value, raw }) => {
  if (raw !== null && numberValue(raw) === value) {
    return factory.createNumericLiteral(raw);
  }
  return factory.createNumericLiteral(value);
};

export const createStringLiteral: O["createStringLiteral"] = ({ value, raw }) =>
  factory.createStringLiteral(value, raw?.startsWith("'"));

export const createBigIntLiteral: O["createBigIntLiteral"] = ({ value, raw }) => {
  if (raw?.endsWith("n") === true && bigIntOrNull(raw.slice(0, -1)) === value) {
    return factory.createBigIntLiteral(raw);
  }
  return factory.createBigIntLiteral(`${value}n`);
};

export const createRegExpLiteral: O["createRegExpLiteral"] = ({ regex }) =>
  factory.createRegularExpressionLiteral(`/${regex.pattern}/${regex.flags}`);
