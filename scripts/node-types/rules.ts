import { Defect } from "../../packages/runtime/src/error.ts";
import ts from "typescript";

const f = ts.factory;

export interface Widening {
  readonly field: string;
  readonly accepts: (type: ts.TypeNode) => boolean;
  readonly widen: (type: ts.TypeNode) => ts.TypeNode;
}

const symbolName: Widening = {
  accepts: (type) => type.kind === ts.SyntaxKind.StringKeyword,
  field: "name",
  widen: (type) =>
    f.createUnionTypeNode([type, f.createKeywordTypeNode(ts.SyntaxKind.SymbolKeyword)]),
};

const optionalParameter: Widening = {
  accepts: (type) => ts.isLiteralTypeNode(type) && type.literal.kind === ts.SyntaxKind.FalseKeyword,
  field: "optional",
  widen: () => f.createKeywordTypeNode(ts.SyntaxKind.BooleanKeyword),
};

const parameterDecorators: Widening = {
  accepts: (type) => ts.isTupleTypeNode(type) && type.elements.length === 0,
  field: "decorators",
  widen: () => f.createTypeReferenceNode("Array", [f.createTypeReferenceNode("Decorator")]),
};

const thisParameter: Widening = {
  accepts: (type) =>
    ts.isArrayTypeNode(type) &&
    ts.isTypeReferenceNode(type.elementType) &&
    ts.isIdentifier(type.elementType.typeName) &&
    type.elementType.typeName.text === "ParamPattern",
  field: "params",
  widen: (type) => {
    if (!ts.isArrayTypeNode(type)) {
      throw new Defect();
    }
    return f.createTypeReferenceNode("Array", [
      f.createUnionTypeNode([f.createTypeReferenceNode("TSThisParameter"), type.elementType]),
    ]);
  },
};

export const widenings: ReadonlyMap<string, readonly Widening[]> = new Map([
  ["IdentifierReference", [symbolName]],
  ["BindingIdentifier", [symbolName, optionalParameter, parameterDecorators]],
  ["LabelIdentifier", [symbolName]],
  ["ObjectPattern", [optionalParameter, parameterDecorators]],
  ["ArrayPattern", [optionalParameter, parameterDecorators]],
  ["AssignmentPattern", [parameterDecorators]],
  ["FunctionDeclaration", [thisParameter]],
  ["FunctionExpression", [thisParameter]],
  ["TSDeclareFunction", [thisParameter]],
  ["TSEmptyBodyFunctionExpression", [thisParameter]],
  ["TSCallSignatureDeclaration", [thisParameter]],
  ["TSMethodSignature", [thisParameter]],
  ["TSFunctionType", [thisParameter]],
]);

export const omittedWhenAbsent: ReadonlyMap<string, ReadonlySet<string>> = new Map([
  ["TSModuleDeclaration", new Set(["body", "attributes"])],
]);

export const jsOnly: ReadonlyMap<string, ReadonlySet<string>> = new Map([
  ["JSXOpeningFragment", new Set(["attributes", "selfClosing"])],
]);

export const positions: ReadonlyMap<string, ReadonlyMap<string, readonly string[]>> = new Map([
  [
    "Function",
    new Map([
      ["Expression", ["FunctionExpression"]],
      ["ObjectMethodProperty.value", ["FunctionExpression"]],
      ["Declaration", ["FunctionDeclaration", "TSDeclareFunction"]],
      ["MethodDefinition.value", ["FunctionExpression", "TSEmptyBodyFunctionExpression"]],
      ["TSAbstractMethodDefinition.value", ["TSEmptyBodyFunctionExpression"]],
      ["ExportDefaultDeclarationKind", ["FunctionDeclaration", "TSDeclareFunction"]],
      [
        "Node",
        [
          "FunctionDeclaration",
          "FunctionExpression",
          "TSDeclareFunction",
          "TSEmptyBodyFunctionExpression",
        ],
      ],
    ]),
  ],
  [
    "Class",
    new Map([
      ["Expression", ["ClassExpression"]],
      ["Declaration", ["ClassDeclaration"]],
      ["ExportDefaultDeclarationKind", ["ClassDeclaration"]],
      ["Node", ["ClassDeclaration", "ClassExpression"]],
    ]),
  ],
  [
    "MethodDefinition",
    new Map([
      ["ClassElement", ["MethodDefinition", "TSAbstractMethodDefinition"]],
      ["Node", ["MethodDefinition", "TSAbstractMethodDefinition"]],
    ]),
  ],
  [
    "PropertyDefinition",
    new Map([
      ["ClassElement", ["PropertyDefinition", "TSAbstractPropertyDefinition"]],
      ["Node", ["PropertyDefinition", "TSAbstractPropertyDefinition"]],
    ]),
  ],
  [
    "AccessorProperty",
    new Map([
      ["ClassElement", ["AccessorProperty", "TSAbstractAccessorProperty"]],
      ["Node", ["AccessorProperty", "TSAbstractAccessorProperty"]],
    ]),
  ],
]);

export const tag = "type";

export const positionFields: ReadonlySet<string> = new Set(["start", "end", "range"]);

export const backReference = "parent";
