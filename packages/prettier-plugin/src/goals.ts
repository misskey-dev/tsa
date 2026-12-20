export interface Host {
  readonly type: string;
  readonly key: string;
}

export const verbatimGoals = new Set(["", "Hashbang", "JSXChild", "JSXText", "TemplateElement"]);

export const lineSeparatedGoals = new Set([
  "CatchClause",
  "ClassBody",
  "ClassElement",
  "Decorator",
  "Directive",
  "ExportDefaultDeclarationKind",
  "FunctionBody",
  "JSXAttribute",
  "JSXAttributeItem",
  "JSXSpreadAttribute",
  "Program",
  "Statement",
  "SwitchCase",
  "TSEmptyBodyFunctionExpression",
  "TSEnumBody",
  "TSInterfaceBody",
  "TSModuleBlock",
  "TSSignature",
  "TSTypeParameterDeclaration",
  "TSTypeParameterInstantiation",
]);

export const hosts: Readonly<Record<string, Host>> = {
  Argument: { key: "arguments", type: "CallExpression" },
  ArrayAssignmentTargetElement: { key: "elements", type: "ArrayPattern" },
  ArrayExpressionElement: { key: "elements", type: "ArrayExpression" },
  ArrayPatternElement: { key: "elements", type: "ArrayPattern" },
  AssignmentTarget: { key: "elements", type: "ArrayPattern" },
  AssignmentTargetMaybeDefault: { key: "elements", type: "ArrayPattern" },
  AssignmentTargetProperty: { key: "properties", type: "ObjectPattern" },
  AssignmentTargetRest: { key: "elements", type: "ArrayPattern" },
  BindingPattern: { key: "elements", type: "ArrayPattern" },
  BindingProperty: { key: "properties", type: "ObjectPattern" },
  BindingRestElement: { key: "elements", type: "ArrayPattern" },
  CatchClause: { key: "handler", type: "TryStatement" },
  ClassBody: { key: "body", type: "ClassExpression" },
  ClassElement: { key: "body", type: "ClassBody" },
  Decorator: { key: "decorators", type: "ClassDeclaration" },
  Directive: { key: "body", type: "BlockStatement" },
  ExportDefaultDeclarationKind: { key: "declaration", type: "ExportDefaultDeclaration" },
  ExportSpecifier: { key: "specifiers", type: "ExportNamedDeclaration" },
  Expression: { key: "elements", type: "ArrayExpression" },
  ForStatementInit: { key: "init", type: "ForStatement" },
  ForStatementLeft: { key: "left", type: "ForInStatement" },
  FunctionBody: { key: "body", type: "FunctionExpression" },
  ImportAttribute: { key: "attributes", type: "ImportDeclaration" },
  ImportDeclarationSpecifier: { key: "specifiers", type: "ImportDeclaration" },
  ImportDefaultSpecifier: { key: "specifiers", type: "ImportDeclaration" },
  ImportNamespaceSpecifier: { key: "specifiers", type: "ImportDeclaration" },
  ImportSpecifier: { key: "specifiers", type: "ImportDeclaration" },
  JSXAttribute: { key: "attributes", type: "JSXOpeningElement" },
  JSXAttributeItem: { key: "attributes", type: "JSXOpeningElement" },
  JSXAttributeValue: { key: "value", type: "JSXAttribute" },
  JSXElement: { key: "elements", type: "ArrayExpression" },
  JSXExpression: { key: "expression", type: "JSXExpressionContainer" },
  JSXFragment: { key: "elements", type: "ArrayExpression" },
  JSXSpreadAttribute: { key: "attributes", type: "JSXOpeningElement" },
  ObjectPropertyKind: { key: "properties", type: "ObjectExpression" },
  ParamPattern: { key: "params", type: "FunctionExpression" },
  Program: { key: "body", type: "Program" },
  Statement: { key: "body", type: "BlockStatement" },
  SwitchCase: { key: "cases", type: "SwitchStatement" },
  TSClassImplements: { key: "implements", type: "ClassDeclaration" },
  TSEnumBody: { key: "body", type: "TSEnumDeclaration" },
  TSEnumMember: { key: "members", type: "TSEnumBody" },
  TSIndexSignatureName: { key: "parameters", type: "TSIndexSignature" },
  TSInterfaceBody: { key: "body", type: "TSInterfaceDeclaration" },
  TSInterfaceHeritage: { key: "extends", type: "TSInterfaceDeclaration" },
  TSIntrinsicKeyword: { key: "typeAnnotation", type: "TSTypeAliasDeclaration" },
  TSModuleBlock: { key: "body", type: "TSModuleDeclaration" },
  TSModuleReference: { key: "moduleReference", type: "TSImportEqualsDeclaration" },
  TSSignature: { key: "members", type: "TSTypeLiteral" },
  TSTupleElement: { key: "elementTypes", type: "TSTupleType" },
  TSType: { key: "elementTypes", type: "TSTupleType" },
  TSTypeParameter: { key: "params", type: "TSTypeParameterDeclaration" },
  TSTypePredicate: { key: "typeAnnotation", type: "TSTypeAnnotation" },
  TSTypeQueryExprName: { key: "exprName", type: "TSTypeQuery" },
  VariableDeclarator: { key: "declarations", type: "VariableDeclaration" },
};

export const singleHosts: Readonly<Record<string, Host>> = {
  ...hosts,
  Expression: { key: "expression", type: "ParenthesizedExpression" },
  TSType: { key: "typeAnnotation", type: "TSTypeAnnotation" },
};

export const memberWrappers = new Set([
  "ExpressionStatement",
  "PropertyDefinition",
  "TSPropertySignature",
]);

export const declarations = new Set([
  "ClassDeclaration",
  "FunctionDeclaration",
  "TSDeclareFunction",
  "TSEnumDeclaration",
  "TSInterfaceDeclaration",
  "TSModuleDeclaration",
]);
