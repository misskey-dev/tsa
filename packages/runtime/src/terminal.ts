import { describe } from "./error.ts";

const identifierName = /^[$_\p{ID_Start}][$‌‍\p{ID_Continue}]*$/u;

const reservedWords = new Set([
  "await",
  "break",
  "case",
  "catch",
  "class",
  "const",
  "continue",
  "debugger",
  "default",
  "delete",
  "do",
  "else",
  "enum",
  "export",
  "extends",
  "false",
  "finally",
  "for",
  "function",
  "if",
  "import",
  "in",
  "instanceof",
  "new",
  "null",
  "return",
  "super",
  "switch",
  "this",
  "throw",
  "true",
  "try",
  "typeof",
  "var",
  "void",
  "while",
  "with",
  "yield",
  "implements",
  "interface",
  "let",
  "package",
  "private",
  "protected",
  "public",
  "static",
]);

const strictBindings = new Set(["arguments", "eval"]);

export interface TerminalValues {
  readonly BindingIdentifier: string | symbol;
  readonly IdentifierName: string;
  readonly IdentifierReference: string | symbol;
  readonly LabelIdentifier: string | symbol;
  readonly NumericLiteral: number;
  readonly StringLiteral: string;
}

export type TerminalKind = keyof TerminalValues;

const isIdentifierName = (value: unknown): value is string =>
  typeof value === "string" && identifierName.test(value);

const isReference = (value: unknown): value is string | symbol =>
  typeof value === "symbol" || (isIdentifierName(value) && !reservedWords.has(value));

const isBinding = (value: unknown): value is string | symbol =>
  isReference(value) && !(typeof value === "string" && strictBindings.has(value));

const isNumeric = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value) && !Object.is(value, -0) && value >= 0;

const validators: {
  readonly [K in TerminalKind]: (value: unknown) => value is TerminalValues[K];
} = {
  BindingIdentifier: isBinding,
  IdentifierName: isIdentifierName,
  IdentifierReference: isReference,
  LabelIdentifier: isReference,
  NumericLiteral: isNumeric,
  StringLiteral: (value: unknown) => typeof value === "string",
};

export class InvalidTerminal extends Error {
  readonly kind: TerminalKind;

  readonly value: unknown;

  constructor(kind: TerminalKind, value: unknown) {
    super(`'${describe(value)}' is not a valid ${kind}.`);
    this.name = "InvalidTerminal";
    this.kind = kind;
    this.value = value;
  }
}

export const terminal = <K extends TerminalKind>(kind: K, value: unknown): TerminalValues[K] => {
  const valid = validators[kind];
  if (!valid(value)) {
    throw new InvalidTerminal(kind, value);
  }
  return value;
};
