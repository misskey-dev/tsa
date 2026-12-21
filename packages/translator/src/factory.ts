import type {
  BinaryOperator,
  LogicalOperator,
  TSTypeOperatorOperator,
  UnaryOperator,
  estree,
} from "@misskey-dev/tsa-runtime";

export const identifierReference = (name: string): estree.IdentifierReference => ({
  decorators: [],
  name,
  optional: false,
  type: "Identifier",
  typeAnnotation: null,
});

export const identifierName = (name: string): estree.IdentifierName => ({
  decorators: [],
  name,
  optional: false,
  type: "Identifier",
  typeAnnotation: null,
});

export const bindingIdentifier = (name: string): estree.BindingIdentifier => ({
  decorators: [],
  name,
  optional: false,
  type: "Identifier",
  typeAnnotation: null,
});

export const stringLiteral = (value: string): estree.StringLiteral => ({
  raw: null,
  type: "Literal",
  value,
});

export const numericLiteral = (value: number): estree.NumericLiteral => ({
  raw: null,
  type: "Literal",
  value,
});

export const booleanLiteral = (value: boolean): estree.BooleanLiteral => ({
  raw: null,
  type: "Literal",
  value,
});

export const bigIntLiteral = (digits: string): estree.BigIntLiteral => ({
  bigint: digits,
  raw: `${digits}n`,
  type: "Literal",
  value: BigInt(digits),
});

export const regExpLiteral = (pattern: string, flags: string): estree.RegExpLiteral => ({
  raw: null,
  regex: { flags, pattern },
  type: "Literal",
  value: null,
});

export const nullLiteral = (): estree.NullLiteral => ({ raw: null, type: "Literal", value: null });

export const thisExpression = (): estree.ThisExpression => ({ type: "ThisExpression" });

export const staticMemberExpression = (
  object: estree.Expression,
  property: string,
  optional = false,
): estree.StaticMemberExpression => ({
  computed: false,
  object,
  optional,
  property: identifierName(property),
  type: "MemberExpression",
});

export const computedMemberExpression = (
  object: estree.Expression,
  property: estree.Expression,
  optional = false,
): estree.ComputedMemberExpression => ({
  computed: true,
  object,
  optional,
  property,
  type: "MemberExpression",
});

export const callExpression = (
  callee: estree.Expression,
  argumentList: readonly estree.Argument[],
  optional = false,
): estree.CallExpression => ({
  arguments: [...argumentList],
  callee,
  optional,
  type: "CallExpression",
  typeArguments: null,
});

export const newExpression = (
  callee: estree.Expression,
  argumentList: readonly estree.Argument[],
): estree.NewExpression => ({
  arguments: [...argumentList],
  callee,
  type: "NewExpression",
  typeArguments: null,
});

export const chainExpression = (expression: estree.ChainElement): estree.ChainExpression => ({
  expression,
  type: "ChainExpression",
});

export const binaryExpression = (
  left: estree.Expression,
  operator: BinaryOperator,
  right: estree.Expression,
): estree.BinaryExpression => ({ left, operator, right, type: "BinaryExpression" });

export const logicalExpression = (
  left: estree.Expression,
  operator: LogicalOperator,
  right: estree.Expression,
): estree.LogicalExpression => ({ left, operator, right, type: "LogicalExpression" });

export const unaryExpression = (
  operator: UnaryOperator,
  argument: estree.Expression,
): estree.UnaryExpression => ({ argument, operator, prefix: true, type: "UnaryExpression" });

export const arrowFunctionExpression = (
  params: readonly estree.BindingIdentifier[],
  body: estree.Expression,
): estree.ArrowFunctionExpression => ({
  async: false,
  body,
  expression: true,
  generator: false,
  id: null,
  params: [...params],
  returnType: null,
  type: "ArrowFunctionExpression",
  typeParameters: null,
});

export const conditionalExpression = (
  test: estree.Expression,
  consequent: estree.Expression,
  alternate: estree.Expression,
): estree.ConditionalExpression => ({
  alternate,
  consequent,
  test,
  type: "ConditionalExpression",
});

export const assignmentExpression = (
  left: estree.IdentifierReference,
  right: estree.Expression,
): estree.AssignmentExpression => ({ left, operator: "=", right, type: "AssignmentExpression" });

export const sequenceExpression = (
  expressions: readonly estree.Expression[],
): estree.SequenceExpression => ({
  expressions: [...expressions],
  type: "SequenceExpression",
});

export const spreadElement = (argument: estree.Expression): estree.SpreadElement => ({
  argument,
  type: "SpreadElement",
});

export const arrayExpression = (
  elements: readonly estree.ArrayExpressionElement[],
): estree.ArrayExpression => ({
  elements: [...elements],
  type: "ArrayExpression",
});

export const objectProperty = (key: string, value: estree.Expression): estree.ObjectProperty => ({
  computed: false,
  key: identifierName(key),
  kind: "init",
  method: false,
  optional: false,
  shorthand: false,
  type: "Property",
  value,
});

export const objectExpression = (
  properties: readonly estree.ObjectPropertyKind[],
): estree.ObjectExpression => ({
  properties: [...properties],
  type: "ObjectExpression",
});

export const tsNonNullExpression = (expression: estree.Expression): estree.TSNonNullExpression => ({
  expression,
  type: "TSNonNullExpression",
});

export const tsAsExpression = (
  expression: estree.Expression,
  typeAnnotation: estree.TSType,
): estree.TSAsExpression => ({
  expression,
  type: "TSAsExpression",
  typeAnnotation,
});

export const tsSatisfiesExpression = (
  expression: estree.Expression,
  typeAnnotation: estree.TSType,
): estree.TSSatisfiesExpression => ({ expression, type: "TSSatisfiesExpression", typeAnnotation });

export const tsQualifiedName = (
  left: estree.TSTypeName,
  right: string,
): estree.TSQualifiedName => ({
  left,
  right: identifierName(right),
  type: "TSQualifiedName",
});

export const tsTypeReference = (typeName: estree.TSTypeName): estree.TSTypeReference => ({
  type: "TSTypeReference",
  typeArguments: null,
  typeName,
});

export const tsTypeOperator = (
  operator: TSTypeOperatorOperator,
  typeAnnotation: estree.TSType,
): estree.TSTypeOperator => ({ operator, type: "TSTypeOperator", typeAnnotation });

export const tsArrayType = (elementType: estree.TSType): estree.TSArrayType => ({
  elementType,
  type: "TSArrayType",
});

export const tsTupleType = (
  elementTypes: readonly estree.TSTupleElement[],
): estree.TSTupleType => ({
  elementTypes: [...elementTypes],
  type: "TSTupleType",
});

export const tsRestType = (typeAnnotation: estree.TSType): estree.TSRestType => ({
  type: "TSRestType",
  typeAnnotation,
});

export const tsNumberKeyword = (): estree.TSNumberKeyword => ({ type: "TSNumberKeyword" });

export const tsStringKeyword = (): estree.TSStringKeyword => ({ type: "TSStringKeyword" });

export const tsSymbolKeyword = (): estree.TSSymbolKeyword => ({ type: "TSSymbolKeyword" });

export const tsUnknownKeyword = (): estree.TSUnknownKeyword => ({ type: "TSUnknownKeyword" });

export const tsBooleanKeyword = (): estree.TSBooleanKeyword => ({ type: "TSBooleanKeyword" });

export const tsNullKeyword = (): estree.TSNullKeyword => ({ type: "TSNullKeyword" });

export const tsUnionType = (types: readonly estree.TSType[]): estree.TSUnionType => ({
  type: "TSUnionType",
  types: [...types],
});

export const tsIndexedAccessType = (
  objectType: estree.TSType,
  indexType: estree.TSType,
): estree.TSIndexedAccessType => ({
  indexType,
  objectType,
  type: "TSIndexedAccessType",
});

export const tsLiteralType = (literal: estree.TSLiteral): estree.TSLiteralType => ({
  literal,
  type: "TSLiteralType",
});
