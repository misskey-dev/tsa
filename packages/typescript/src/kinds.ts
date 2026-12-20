import { has, isNode, isNodeArray } from "./common.ts";
import { kindTag } from "@misskey-dev/tsa-runtime";
import ts from "typescript";

const SK = ts.SyntaxKind;

const assignments = new Set([
  SK.EqualsToken,
  SK.PlusEqualsToken,
  SK.MinusEqualsToken,
  SK.AsteriskEqualsToken,
  SK.AsteriskAsteriskEqualsToken,
  SK.SlashEqualsToken,
  SK.PercentEqualsToken,
  SK.LessThanLessThanEqualsToken,
  SK.GreaterThanGreaterThanEqualsToken,
  SK.GreaterThanGreaterThanGreaterThanEqualsToken,
  SK.AmpersandEqualsToken,
  SK.BarEqualsToken,
  SK.CaretEqualsToken,
  SK.BarBarEqualsToken,
  SK.AmpersandAmpersandEqualsToken,
  SK.QuestionQuestionEqualsToken,
]);

const logicals = new Set([SK.AmpersandAmpersandToken, SK.BarBarToken, SK.QuestionQuestionToken]);

export const isAssignmentOperator = (kind: ts.SyntaxKind): boolean => assignments.has(kind);

export const isLogicalOperator = (kind: ts.SyntaxKind): boolean => logicals.has(kind);

export const parentNode = (node: ts.Node, parent?: ts.Node): ts.Node | undefined =>
  parent ?? (node.parent as ts.Node | undefined);

const exported = (node: ts.Node): readonly string[] => {
  if (!has(node, SK.ExportKeyword)) {
    return [];
  }
  if (has(node, SK.DefaultKeyword)) {
    return ["ExportDefaultDeclaration"];
  }
  return ["ExportNamedDeclaration"];
};

const pattern = (name: ts.BindingName): string => {
  if (ts.isObjectBindingPattern(name)) {
    return "ObjectPattern";
  }
  if (ts.isArrayBindingPattern(name)) {
    return "ArrayPattern";
  }
  return "BindingIdentifier";
};

export const isThisParameter = (node: ts.ParameterDeclaration): boolean =>
  ts.isIdentifier(node.name) && ts.idText(node.name) === "this";

export const isParameterProperty = (node: ts.ParameterDeclaration): boolean =>
  has(node, SK.PublicKeyword) ||
  has(node, SK.PrivateKeyword) ||
  has(node, SK.ProtectedKeyword) ||
  has(node, SK.ReadonlyKeyword) ||
  has(node, SK.OverrideKeyword);

const formalParameter = (node: ts.ParameterDeclaration): readonly string[] => {
  if (node.initializer !== undefined) {
    return ["AssignmentPattern"];
  }
  return [pattern(node.name)];
};

const parameter = (
  node: ts.ParameterDeclaration,
  parent: ts.Node | undefined,
): readonly string[] => {
  if (isThisParameter(node)) {
    return ["TSThisParameter"];
  }
  if (node.dotDotDotToken !== undefined) {
    return ["FormalParameterRest"];
  }
  const inner = formalParameter(node);
  const indexed =
    ts.isIdentifier(node.name) &&
    node.initializer === undefined &&
    (parent === undefined || ts.isIndexSignatureDeclaration(parent));
  const named: string[] = [];
  if (indexed) {
    named.push("TSIndexSignatureName");
  }
  if (isParameterProperty(node)) {
    return ["TSParameterProperty", ...inner, ...named];
  }
  return [...inner, ...named];
};

const bindingElement = (
  node: ts.BindingElement,
  parent: ts.Node | undefined,
): readonly string[] => {
  if (node.dotDotDotToken !== undefined) {
    return ["BindingRestElement"];
  }
  const property: string[] = [];
  if (parent === undefined || ts.isObjectBindingPattern(parent)) {
    property.push("BindingProperty");
  }
  if (node.initializer !== undefined) {
    return [...property, "AssignmentPattern"];
  }
  return property;
};

const variable = (node: ts.VariableDeclaration, parent: ts.Node | undefined): readonly string[] => {
  const typed: string[] = [];
  if (node.type !== undefined) {
    typed.push(pattern(node.name));
  }
  if (parent !== undefined && ts.isCatchClause(parent)) {
    return typed;
  }
  return ["VariableDeclarator", ...typed];
};

const inObject = (parent: ts.Node | undefined): boolean | undefined => {
  if (parent === undefined) {
    return undefined;
  }
  return ts.isObjectLiteralExpression(parent);
};

const inTypeLiteral = (parent: ts.Node | undefined): boolean | undefined => {
  if (parent === undefined) {
    return undefined;
  }
  return ts.isTypeLiteralNode(parent) || ts.isInterfaceDeclaration(parent);
};

const classMethod = (node: ts.MethodDeclaration | ts.AccessorDeclaration): readonly string[] => {
  if (has(node, SK.AbstractKeyword)) {
    return ["TSAbstractMethodDefinition", "TSEmptyBodyFunctionExpression"];
  }
  if (node.body === undefined) {
    return ["MethodDefinition", "TSEmptyBodyFunctionExpression"];
  }
  return ["MethodDefinition", "FunctionExpression"];
};

const method = (
  node: ts.MethodDeclaration | ts.AccessorDeclaration,
  parent: ts.Node | undefined,
): readonly string[] => {
  const object = inObject(parent);
  const signature = inTypeLiteral(parent);
  if (signature === true) {
    return ["TSMethodSignature"];
  }
  if (object === true) {
    return ["ObjectMethodProperty", "FunctionExpression"];
  }
  if (object === false) {
    return classMethod(node);
  }
  const found = new Set(classMethod(node));
  if (node.body === undefined && !ts.isMethodDeclaration(node)) {
    found.add("TSMethodSignature");
  }
  if (node.body !== undefined && modifiersFree(node)) {
    found.add("ObjectMethodProperty");
  }
  return [...found];
};

const modifiersFree = (node: ts.Node): boolean => {
  const found: unknown = Reflect.get(node, "modifiers");
  return !isNodeArray(found) || found.every((modifier) => modifier.kind === SK.AsyncKeyword);
};

const isChainHead = (node: ts.Node, parent: ts.Node | undefined): boolean => {
  if ((node.flags & ts.NodeFlags.OptionalChain) === 0) {
    return false;
  }
  if (parent === undefined || (parent.flags & ts.NodeFlags.OptionalChain) === 0) {
    return true;
  }
  return Reflect.get(parent, "expression") !== node;
};

const chained = (
  node: ts.Node,
  parent: ts.Node | undefined,
  own: readonly string[],
): readonly string[] => {
  if (isChainHead(node, parent)) {
    return [...own, "ChainExpression"];
  }
  return own;
};

const binary = (node: ts.BinaryExpression): readonly string[] => {
  const operator = node.operatorToken.kind;
  if (operator === SK.EqualsToken) {
    return ["AssignmentExpression", "AssignmentTargetWithDefault"];
  }
  if (isAssignmentOperator(operator)) {
    return ["AssignmentExpression"];
  }
  if (isLogicalOperator(operator)) {
    return ["LogicalExpression"];
  }
  if (operator === SK.CommaToken) {
    return ["SequenceExpression"];
  }
  if (operator === SK.InKeyword && ts.isPrivateIdentifier(node.left)) {
    return ["PrivateInExpression"];
  }
  return ["BinaryExpression"];
};

const isPrologue = (node: ts.ExpressionStatement, parent: ts.Node | undefined): boolean => {
  if (!ts.isStringLiteral(node.expression)) {
    return false;
  }
  if (parent === undefined) {
    return true;
  }
  const statements: unknown = Reflect.get(parent, "statements");
  if (!isNodeArray(statements)) {
    return false;
  }
  for (const statement of statements) {
    if (statement === node) {
      return true;
    }
    if (!ts.isExpressionStatement(statement) || !ts.isStringLiteral(statement.expression)) {
      return false;
    }
  }
  return false;
};

const isFunctionBody = (node: ts.Block, parent: ts.Node | undefined): boolean | undefined => {
  if (parent === undefined) {
    return undefined;
  }
  return ts.isFunctionLike(parent) && Reflect.get(parent, "body") === node;
};

const block = (node: ts.Block, parent: ts.Node | undefined): readonly string[] => {
  const body = isFunctionBody(node, parent);
  if (body === undefined) {
    return ["BlockStatement", "FunctionBody"];
  }
  if (body) {
    return ["FunctionBody"];
  }
  return ["BlockStatement"];
};

const heritage = (
  node: ts.ExpressionWithTypeArguments,
  parent: ts.Node | undefined,
): readonly string[] => {
  if (parent === undefined) {
    return ["TSClassImplements", "TSInterfaceHeritage", "TSInstantiationExpression"];
  }
  if (!ts.isHeritageClause(parent)) {
    return ["TSInstantiationExpression"];
  }
  if (parent.token === SK.ImplementsKeyword) {
    return ["TSClassImplements"];
  }
  const owner = parent.parent as ts.Node | undefined;
  if (owner === undefined) {
    return ["TSInterfaceHeritage"];
  }
  if (ts.isInterfaceDeclaration(owner)) {
    return ["TSInterfaceHeritage"];
  }
  return [];
};

const moduleDeclaration = (node: ts.ModuleDeclaration): readonly string[] => {
  if ((node.flags & ts.NodeFlags.NestedNamespace) !== 0) {
    return [];
  }
  if ((node.flags & ts.NodeFlags.GlobalAugmentation) !== 0) {
    return ["TSGlobalDeclaration", ...exported(node)];
  }
  return ["TSModuleDeclaration", ...exported(node)];
};

const keywords = new Map<ts.SyntaxKind, string>([
  [SK.AnyKeyword, "TSAnyKeyword"],
  [SK.StringKeyword, "TSStringKeyword"],
  [SK.BooleanKeyword, "TSBooleanKeyword"],
  [SK.NumberKeyword, "TSNumberKeyword"],
  [SK.NeverKeyword, "TSNeverKeyword"],
  [SK.IntrinsicKeyword, "TSIntrinsicKeyword"],
  [SK.UnknownKeyword, "TSUnknownKeyword"],
  [SK.UndefinedKeyword, "TSUndefinedKeyword"],
  [SK.VoidKeyword, "TSVoidKeyword"],
  [SK.SymbolKeyword, "TSSymbolKeyword"],
  [SK.ObjectKeyword, "TSObjectKeyword"],
  [SK.BigIntKeyword, "TSBigIntKeyword"],
]);

const simple = new Map<ts.SyntaxKind, readonly string[]>([
  [SK.PrivateIdentifier, ["PrivateIdentifier"]],
  [SK.SuperKeyword, ["Super"]],
  [SK.StringLiteral, ["StringLiteral"]],
  [SK.NumericLiteral, ["NumericLiteral"]],
  [SK.BigIntLiteral, ["BigIntLiteral"]],
  [SK.RegularExpressionLiteral, ["RegExpLiteral"]],
  [SK.TrueKeyword, ["BooleanLiteral"]],
  [SK.FalseKeyword, ["BooleanLiteral"]],
  [SK.NullKeyword, ["NullLiteral"]],
  [SK.NoSubstitutionTemplateLiteral, ["TemplateLiteral", "TemplateElement"]],
  [SK.TemplateExpression, ["TemplateLiteral"]],
  [SK.TemplateHead, ["TemplateElement"]],
  [SK.TemplateMiddle, ["TemplateElement"]],
  [SK.TemplateTail, ["TemplateElement"]],
  [SK.ArrayLiteralExpression, ["ArrayExpression", "ArrayAssignmentTarget"]],
  [SK.ObjectLiteralExpression, ["ObjectExpression", "ObjectAssignmentTarget"]],
  [SK.PropertyAssignment, ["ObjectProperty", "AssignmentTargetPropertyProperty"]],
  [SK.SpreadAssignment, ["SpreadElement", "AssignmentTargetRest"]],
  [SK.SpreadElement, ["SpreadElement", "AssignmentTargetRest"]],
  [SK.NewExpression, ["NewExpression"]],
  [SK.MetaProperty, ["MetaProperty"]],
  [SK.TaggedTemplateExpression, ["TaggedTemplateExpression"]],
  [SK.PostfixUnaryExpression, ["UpdateExpression"]],
  [SK.TypeOfExpression, ["UnaryExpression"]],
  [SK.VoidExpression, ["UnaryExpression"]],
  [SK.DeleteExpression, ["UnaryExpression"]],
  [SK.ConditionalExpression, ["ConditionalExpression"]],
  [SK.AwaitExpression, ["AwaitExpression"]],
  [SK.YieldExpression, ["YieldExpression"]],
  [SK.ParenthesizedExpression, ["ParenthesizedExpression"]],
  [SK.ArrowFunction, ["ArrowFunctionExpression"]],
  [SK.FunctionExpression, ["FunctionExpression"]],
  [SK.ClassExpression, ["ClassExpression"]],
  [SK.AsExpression, ["TSAsExpression"]],
  [SK.SatisfiesExpression, ["TSSatisfiesExpression"]],
  [SK.TypeAssertionExpression, ["TSTypeAssertion"]],
  [SK.Decorator, ["Decorator"]],
  [SK.JsxElement, ["JSXElement"]],
  [SK.JsxSelfClosingElement, ["JSXElement", "JSXOpeningElement"]],
  [SK.JsxOpeningElement, ["JSXOpeningElement"]],
  [SK.JsxClosingElement, ["JSXClosingElement"]],
  [SK.JsxFragment, ["JSXFragment"]],
  [SK.JsxOpeningFragment, ["JSXOpeningFragment"]],
  [SK.JsxClosingFragment, ["JSXClosingFragment"]],
  [SK.JsxAttribute, ["JSXAttribute"]],
  [SK.JsxSpreadAttribute, ["JSXSpreadAttribute"]],
  [SK.JsxText, ["JSXText"]],
  [SK.JsxNamespacedName, ["JSXNamespacedName"]],
  [SK.EmptyStatement, ["EmptyStatement"]],
  [SK.IfStatement, ["IfStatement"]],
  [SK.DoStatement, ["DoWhileStatement"]],
  [SK.WhileStatement, ["WhileStatement"]],
  [SK.ForStatement, ["ForStatement"]],
  [SK.ForInStatement, ["ForInStatement"]],
  [SK.ForOfStatement, ["ForOfStatement"]],
  [SK.ContinueStatement, ["ContinueStatement"]],
  [SK.BreakStatement, ["BreakStatement"]],
  [SK.ReturnStatement, ["ReturnStatement"]],
  [SK.WithStatement, ["WithStatement"]],
  [SK.SwitchStatement, ["SwitchStatement"]],
  [SK.CaseClause, ["SwitchCase"]],
  [SK.DefaultClause, ["SwitchCase"]],
  [SK.LabeledStatement, ["LabeledStatement"]],
  [SK.ThrowStatement, ["ThrowStatement"]],
  [SK.TryStatement, ["TryStatement"]],
  [SK.CatchClause, ["CatchClause"]],
  [SK.DebuggerStatement, ["DebuggerStatement"]],
  [SK.ObjectBindingPattern, ["ObjectPattern"]],
  [SK.ArrayBindingPattern, ["ArrayPattern"]],
  [SK.ClassStaticBlockDeclaration, ["StaticBlock"]],
  [SK.IndexSignature, ["TSIndexSignature"]],
  [SK.PropertySignature, ["TSPropertySignature"]],
  [SK.MethodSignature, ["TSMethodSignature"]],
  [SK.CallSignature, ["TSCallSignatureDeclaration"]],
  [SK.ConstructSignature, ["TSConstructSignatureDeclaration"]],
  [SK.ImportDeclaration, ["ImportDeclaration"]],
  [SK.NamespaceImport, ["ImportNamespaceSpecifier"]],
  [SK.ImportSpecifier, ["ImportSpecifier"]],
  [SK.ImportAttribute, ["ImportAttribute"]],
  [SK.ExportSpecifier, ["ExportSpecifier"]],
  [SK.NamespaceExportDeclaration, ["TSNamespaceExportDeclaration"]],
  [SK.ExternalModuleReference, ["TSExternalModuleReference"]],
  [SK.EnumMember, ["TSEnumMember"]],
  [SK.ModuleBlock, ["TSModuleBlock"]],
  [SK.TypeParameter, ["TSTypeParameter"]],
  [SK.QualifiedName, ["TSQualifiedName", "TSImportTypeQualifiedName"]],
]);

const types = new Map<ts.SyntaxKind, string>([
  [SK.TypeReference, "TSTypeReference"],
  [SK.ThisType, "TSThisType"],
  [SK.TypeOperator, "TSTypeOperator"],
  [SK.ArrayType, "TSArrayType"],
  [SK.IndexedAccessType, "TSIndexedAccessType"],
  [SK.TupleType, "TSTupleType"],
  [SK.OptionalType, "TSOptionalType"],
  [SK.RestType, "TSRestType"],
  [SK.UnionType, "TSUnionType"],
  [SK.IntersectionType, "TSIntersectionType"],
  [SK.ParenthesizedType, "TSParenthesizedType"],
  [SK.ConditionalType, "TSConditionalType"],
  [SK.InferType, "TSInferType"],
  [SK.FunctionType, "TSFunctionType"],
  [SK.ConstructorType, "TSConstructorType"],
  [SK.TypeLiteral, "TSTypeLiteral"],
  [SK.MappedType, "TSMappedType"],
  [SK.TypeQuery, "TSTypeQuery"],
  [SK.TemplateLiteralType, "TSTemplateLiteralType"],
  [SK.TypePredicate, "TSTypePredicate"],
  [SK.JSDocNullableType, "JSDocNullableType"],
  [SK.JSDocNonNullableType, "JSDocNonNullableType"],
  [SK.JSDocUnknownType, "JSDocUnknownType"],
]);

const typeKinds = (node: ts.TypeNode): readonly string[] => {
  const keyword = keywords.get(node.kind);
  if (keyword !== undefined) {
    return [keyword, "TSTypeAnnotation"];
  }
  const own = types.get(node.kind);
  if (own !== undefined) {
    return [own, "TSTypeAnnotation"];
  }
  if (ts.isLiteralTypeNode(node)) {
    if (node.literal.kind === SK.NullKeyword) {
      return ["TSNullKeyword", "TSTypeAnnotation"];
    }
    return ["TSLiteralType", "TSTypeAnnotation"];
  }
  if (ts.isNamedTupleMember(node)) {
    if (node.dotDotDotToken === undefined) {
      return ["TSNamedTupleMember", "TSTypeAnnotation"];
    }
    return ["TSRestType", "TSNamedTupleMember", "TSTypeAnnotation"];
  }
  if (ts.isImportTypeNode(node)) {
    if (node.isTypeOf) {
      return ["TSTypeQuery", "TSImportType", "TSTypeAnnotation"];
    }
    return ["TSImportType", "TSTypeAnnotation"];
  }
  return [];
};

const listKinds = (items: ts.NodeArray<ts.Node>): readonly string[] => {
  const [first] = items;
  if (first === undefined) {
    return [
      "ClassBody",
      "TSInterfaceBody",
      "TSEnumBody",
      "TSTypeParameterDeclaration",
      "TSTypeParameterInstantiation",
    ];
  }
  const found: string[] = [];
  if (items.every((item) => ts.isClassElement(item))) {
    found.push("ClassBody");
  }
  if (items.every((item) => ts.isTypeElement(item))) {
    found.push("TSInterfaceBody");
  }
  if (items.every((item) => ts.isEnumMember(item))) {
    found.push("TSEnumBody");
  }
  if (items.every((item) => ts.isTypeParameterDeclaration(item))) {
    found.push("TSTypeParameterDeclaration");
  }
  if (items.every((item) => ts.isTypeNode(item))) {
    found.push("TSTypeParameterInstantiation");
  }
  return found;
};

const identifierKinds = (node: ts.Identifier): readonly string[] => {
  if (ts.idText(node) === "this") {
    return ["IdentifierName", "IdentifierReference", "ThisExpression", "JSXIdentifier"];
  }
  return [
    "IdentifierName",
    "IdentifierReference",
    "BindingIdentifier",
    "LabelIdentifier",
    "JSXIdentifier",
  ];
};

const expressionKinds = (
  node: ts.Node,
  parent: ts.Node | undefined,
): readonly string[] | undefined => {
  switch (node.kind) {
    case SK.Identifier:
      return identifierKinds(node as ts.Identifier);
    case SK.ThisKeyword:
      return ["ThisExpression", "JSXIdentifier"];
    case SK.ShorthandPropertyAssignment:
      if ((node as ts.ShorthandPropertyAssignment).objectAssignmentInitializer === undefined) {
        return ["ObjectProperty", "AssignmentTargetPropertyIdentifier"];
      }
      return ["AssignmentTargetPropertyIdentifier", "AssignmentTargetWithDefault"];
    case SK.PropertyAccessExpression: {
      if (ts.isPrivateIdentifier((node as ts.PropertyAccessExpression).name)) {
        return chained(node, parent, ["PrivateFieldExpression"]);
      }
      return chained(node, parent, ["StaticMemberExpression", "JSXMemberExpression"]);
    }
    case SK.ElementAccessExpression:
      return chained(node, parent, ["ComputedMemberExpression"]);
    case SK.CallExpression: {
      const callee = (node as ts.CallExpression).expression;
      if (callee.kind === SK.ImportKeyword || ts.isMetaProperty(callee)) {
        return ["ImportExpression"];
      }
      return chained(node, parent, ["CallExpression"]);
    }
    case SK.NonNullExpression:
      return chained(node, parent, ["TSNonNullExpression"]);
    case SK.PrefixUnaryExpression: {
      const { operator } = node as ts.PrefixUnaryExpression;
      if (operator === SK.PlusPlusToken || operator === SK.MinusMinusToken) {
        return ["UpdateExpression"];
      }
      return ["UnaryExpression"];
    }
    case SK.BinaryExpression:
      return binary(node as ts.BinaryExpression);
    case SK.ExpressionWithTypeArguments:
      return heritage(node as ts.ExpressionWithTypeArguments, parent);
    case SK.JsxExpression: {
      const expression = node as ts.JsxExpression;
      if (expression.dotDotDotToken !== undefined) {
        return ["JSXSpreadChild"];
      }
      if (expression.expression === undefined) {
        return ["JSXExpressionContainer", "JSXEmptyExpression"];
      }
      return ["JSXExpressionContainer"];
    }
    default:
      return undefined;
  }
};

const declarationKinds = (
  node: ts.Node,
  parent: ts.Node | undefined,
): readonly string[] | undefined => {
  switch (node.kind) {
    case SK.SourceFile: {
      const { text } = node as ts.SourceFile;
      if (text.startsWith("#!")) {
        return ["Program", "Hashbang"];
      }
      return ["Program"];
    }
    case SK.ExpressionStatement:
      if (isPrologue(node as ts.ExpressionStatement, parent)) {
        return ["Directive"];
      }
      return ["ExpressionStatement"];
    case SK.Block:
      return block(node as ts.Block, parent);
    case SK.VariableStatement:
      return ["VariableDeclaration", ...exported(node)];
    case SK.VariableDeclarationList:
      if (parent !== undefined && ts.isVariableStatement(parent)) {
        return [];
      }
      return ["VariableDeclaration"];
    case SK.VariableDeclaration:
      return variable(node as ts.VariableDeclaration, parent);
    case SK.Parameter:
      return parameter(node as ts.ParameterDeclaration, parent);
    case SK.BindingElement:
      return bindingElement(node as ts.BindingElement, parent);
    case SK.FunctionDeclaration: {
      if ((node as ts.FunctionDeclaration).body === undefined) {
        return ["TSDeclareFunction", ...exported(node)];
      }
      return ["FunctionDeclaration", ...exported(node)];
    }
    case SK.ClassDeclaration:
      return ["ClassDeclaration", ...exported(node)];
    case SK.MethodDeclaration:
    case SK.GetAccessor:
    case SK.SetAccessor:
      return method(node as ts.MethodDeclaration | ts.AccessorDeclaration, parent);
    case SK.Constructor:
      if ((node as ts.ConstructorDeclaration).body === undefined) {
        return ["MethodDefinition", "TSEmptyBodyFunctionExpression"];
      }
      return ["MethodDefinition", "FunctionExpression"];
    case SK.PropertyDeclaration: {
      const abstract = has(node, SK.AbstractKeyword);
      const accessor = has(node, SK.AccessorKeyword);
      if (abstract && accessor) {
        return ["TSAbstractAccessorProperty"];
      }
      if (accessor) {
        return ["AccessorProperty"];
      }
      if (abstract) {
        return ["TSAbstractPropertyDefinition"];
      }
      return ["PropertyDefinition"];
    }
    case SK.ImportClause:
      if ((node as ts.ImportClause).name === undefined) {
        return [];
      }
      return ["ImportDefaultSpecifier"];
    case SK.ExportDeclaration: {
      const clause = (node as ts.ExportDeclaration).exportClause;
      if (clause !== undefined && ts.isNamedExports(clause)) {
        return ["ExportNamedDeclaration"];
      }
      return ["ExportAllDeclaration"];
    }
    case SK.ExportAssignment:
      if ((node as ts.ExportAssignment).isExportEquals === true) {
        return ["TSExportAssignment"];
      }
      return ["ExportDefaultDeclaration"];
    case SK.ImportEqualsDeclaration:
      return ["TSImportEqualsDeclaration", ...exported(node)];
    case SK.TypeAliasDeclaration:
      return ["TSTypeAliasDeclaration", ...exported(node)];
    case SK.InterfaceDeclaration:
      return ["TSInterfaceDeclaration", ...exported(node)];
    case SK.EnumDeclaration:
      return ["TSEnumDeclaration", ...exported(node)];
    case SK.ModuleDeclaration:
      return moduleDeclaration(node as ts.ModuleDeclaration);
    default:
      return undefined;
  }
};

export const valueKinds = (value: unknown, parent?: ts.Node): readonly string[] => {
  if (isNodeArray(value)) {
    return listKinds(value);
  }
  if (!isNode(value)) {
    return [];
  }
  const around = parentNode(value, parent);
  const found =
    simple.get(value.kind) ?? expressionKinds(value, around) ?? declarationKinds(value, around);
  if (found !== undefined) {
    return found;
  }
  if (ts.isTypeNode(value)) {
    return typeKinds(value);
  }
  return [];
};

export const plays = (value: unknown, tag: string): boolean =>
  valueKinds(value).some((kind) => kindTag(kind) === tag);
