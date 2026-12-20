import type * as ir from "@misskey-dev/tsa-runtime";
import {
  type O,
  UnrepresentableNode,
  cached,
  factory,
  identifier,
  isNode,
  mapped,
  modifiers,
  nodeDecorators,
  nodeName,
  nullable,
  sourceFile,
  token,
} from "./common.ts";
import {
  asBindingElement,
  bindingParts,
  bindingTarget,
  carrier,
  typeArguments,
} from "./bindings.ts";
import { functionParts } from "./functions.ts";
import { isParameterProperty } from "./kinds.ts";
import { itemRoles } from "./position.ts";
import ts from "typescript";

const SK = ts.SyntaxKind;

const tokens = new Map<string, ts.SyntaxKind>();
for (let kind = SK.FirstToken; kind <= SK.LastKeyword; kind++) {
  const text = ts.tokenToString(kind);
  if (text !== undefined && !tokens.has(text)) {
    tokens.set(text, kind);
  }
}

export const tokenKind = (text: string): ts.SyntaxKind => {
  const kind = tokens.get(text);
  if (kind === undefined) {
    throw new UnrepresentableNode();
  }
  return kind;
};

export const tokenText = (kind: ts.SyntaxKind): string => {
  const text = ts.tokenToString(kind);
  if (text === undefined) {
    throw new UnrepresentableNode();
  }
  return text;
};

export const open = new WeakSet<ts.Node>();

export const opened = <T extends ts.Node>(node: T): T => {
  if ((node.flags & ts.NodeFlags.OptionalChain) !== 0) {
    open.add(node);
  }
  return node;
};

export const inner = <T extends ts.Node>(node: T, child: ts.Expression): ts.Expression => {
  if ((node.flags & ts.NodeFlags.OptionalChain) !== 0) {
    opened(child);
  }
  return child;
};

export const continues = (object: ts.Expression, optional: boolean): boolean =>
  optional || open.has(object);

export const keyExpression = (
  name: ts.PropertyName | ts.BindingName,
): ts.Expression | ts.Identifier | ts.PrivateIdentifier => {
  if (ts.isComputedPropertyName(name)) {
    return name.expression;
  }
  if (ts.isObjectBindingPattern(name) || ts.isArrayBindingPattern(name)) {
    throw new UnrepresentableNode();
  }
  return name;
};

export const propertyName = (key: ts.Node, computed: boolean): ts.PropertyName => {
  if (computed) {
    return factory.createComputedPropertyName(key as ts.Expression);
  }
  return key as ts.PropertyName;
};

export const spread = (node: ts.Expression): ts.Expression => {
  if (ts.isSpreadAssignment(node as ts.Node)) {
    return factory.createSpreadElement((node as unknown as ts.SpreadAssignment).expression);
  }
  return node;
};

const member = (
  node: ts.ObjectLiteralElementLike | ts.SpreadElement,
): ts.ObjectLiteralElementLike => {
  if (ts.isSpreadElement(node)) {
    return factory.createSpreadAssignment(node.expression);
  }
  return node;
};

const enclosed = (node: ts.Expression): ts.Expression => {
  if (
    ts.isAsExpression(node) ||
    ts.isSatisfiesExpression(node) ||
    ts.isTypeAssertionExpression(node)
  ) {
    return factory.createParenthesizedExpression(node);
  }
  return node;
};

export const target = (node: ts.Node): ts.Expression => {
  if (ts.isShorthandPropertyAssignment(node)) {
    if (node.objectAssignmentInitializer === undefined) {
      return node.name;
    }
    return factory.createBinaryExpression(
      node.name,
      SK.EqualsToken,
      node.objectAssignmentInitializer,
    );
  }
  return enclosed(node as ts.Expression);
};

const arrayElements = (node: ts.ArrayLiteralExpression): (ts.Expression | null)[] =>
  node.elements.map((element) => {
    if (ts.isOmittedExpression(element)) {
      return null;
    }
    return element;
  });

export const unparenthesized = <T>(node: T): T => {
  if (!isNode(node)) {
    return node;
  }
  if (ts.isParenthesizedExpression(node)) {
    return unparenthesized(node.expression as T);
  }
  if (ts.isParenthesizedTypeNode(node)) {
    return unparenthesized(node.type as T);
  }
  return node;
};

const targetIn = (element: ts.Expression | null): ts.Expression | null => {
  if (element === null) {
    return null;
  }
  return unparenthesized(element);
};

const omitted = (element: ts.Node | null): ts.Expression => {
  if (element === null) {
    return factory.createOmittedExpression();
  }
  return spread(element as ts.Expression);
};

type Patterned = ts.ParameterDeclaration | ts.VariableDeclaration;

const isCarrier = (node: ts.Node): node is Patterned =>
  ts.isParameter(node) || ts.isVariableDeclaration(node);

const carriedPattern = (node: ts.Node): ts.Node => {
  if (isCarrier(node)) {
    return node.name;
  }
  return node;
};

const bindingElements = (pattern: ts.ArrayBindingPattern): (ts.Node | null)[] =>
  pattern.elements.map((element) => {
    if (ts.isOmittedExpression(element)) {
      return null;
    }
    if (element.dotDotDotToken !== undefined || element.initializer !== undefined) {
      return element;
    }
    return element.name;
  });

const metas = cached<ts.MetaProperty, ts.Identifier>();

export const programBody: O["programBody"] = (node) => node.statements;

export const programSourceType: O["programSourceType"] = (node) => {
  if (ts.isExternalModule(node)) {
    return "module";
  }
  return "script";
};

export const programHashbang: O["programHashbang"] = (node) => {
  if (ts.getShebang(node.text) === undefined) {
    return null;
  }
  return node;
};

export const wrappedStatement = (node: ts.Statement | ts.VariableDeclarationList): ts.Statement => {
  if (ts.isVariableDeclarationList(node)) {
    return factory.createVariableStatement(undefined, node);
  }
  return node;
};

export const statementList = (items: readonly ts.Node[]): ts.Statement[] =>
  items.map((item) => wrappedStatement(item as ts.Statement));

export const shebangText = (file: ts.SourceFile): string => ts.getShebang(file.text) ?? "";

const retexted = (basis: ts.SourceFile, shebang: string): string => {
  const room = shebangText(basis).length;
  const fill = room - shebang.length;
  if (fill < 0) {
    throw new UnrepresentableNode();
  }
  const rest = basis.text.slice(room);
  if (shebang === "" || fill === 0) {
    return `${shebang}${" ".repeat(fill)}${rest}`;
  }
  return `${shebang}\n${" ".repeat(fill - 1)}${rest}`;
};

const basisFile = (node: ts.Node): ts.SourceFile | undefined =>
  sourceFile(node) ?? ts.forEachChild(node, basisFile);

export const programFile = (
  body: readonly ts.Statement[],
  shebang: string,
  basis: ts.SourceFile,
): ts.SourceFile => {
  const statements = factory.createNodeArray(body);
  if (statements.pos === -1) {
    ts.setTextRange(statements, basis.statements);
  }
  if (shebangText(basis) === shebang) {
    return factory.updateSourceFile(basis, statements);
  }
  const file = ts.createSourceFile(
    basis.fileName,
    retexted(basis, shebang),
    basis.languageVersion,
    false,
  );
  return factory.updateSourceFile(file, statements);
};

export const createProgram: O["createProgram"] = ({ body, hashbang }) => {
  const statements = statementList(body);
  const basis =
    statements.reduce<ts.SourceFile | undefined>(
      (found, statement) => found ?? basisFile(statement),
      undefined,
    ) ?? hashbang;
  if (basis === null) {
    return factory.createSourceFile(
      statements,
      factory.createToken(SK.EndOfFileToken),
      ts.NodeFlags.None,
    );
  }
  return programFile(statements, mapped(hashbang, shebangText) ?? "", basis);
};

export const identifierDecorators: O["identifierDecorators"] = (node) => {
  if (ts.isParameter(node) && !isParameterProperty(node)) {
    return nodeDecorators(node);
  }
  return [];
};

export const identifierName: O["identifierName"] = (node) => {
  const name = carriedPattern(node);
  if (!ts.isIdentifier(name)) {
    throw new UnrepresentableNode();
  }
  return nodeName(name);
};

export const identifierOptional: O["identifierOptional"] = (node) =>
  ts.isParameter(node) && node.questionToken !== undefined && node.initializer === undefined;

export const identifierTypeAnnotation: O["identifierTypeAnnotation"] = (node) => {
  if (isCarrier(node)) {
    return nullable(node.type);
  }
  return null;
};

export const createIdentifierName: O["createIdentifierName"] = ({ name }) => identifier(name);

export const createIdentifierReference: O["createIdentifierReference"] = ({ name }) =>
  identifier(name);

export const createBindingIdentifier: O["createBindingIdentifier"] = ({
  decorators,
  name,
  optional,
  typeAnnotation,
}) => {
  const made = carrier({
    decorators,
    initializer: undefined,
    name: identifier(name),
    question: optional,
    type: typeAnnotation ?? undefined,
  });
  return made as ts.Identifier | ts.ParameterDeclaration;
};

export const createLabelIdentifier: O["createLabelIdentifier"] = ({ name }) => identifier(name);

export const createTSThisParameter: O["createTSThisParameter"] = ({ typeAnnotation }) =>
  factory.createParameterDeclaration(
    undefined,
    undefined,
    "this",
    undefined,
    typeAnnotation ?? undefined,
  );

export const createTSIndexSignatureName: O["createTSIndexSignatureName"] = ({
  name,
  typeAnnotation,
}) => factory.createParameterDeclaration(undefined, undefined, name, undefined, typeAnnotation);

export const createThisExpression: O["createThisExpression"] = () => factory.createThis();

export const arrayExpressionElements: O["arrayExpressionElements"] = (node) => arrayElements(node);

export const createArrayExpression: O["createArrayExpression"] = ({ elements }) =>
  factory.createArrayLiteralExpression(elements.map((element) => omitted(element)));

export const objectExpressionProperties: O["objectExpressionProperties"] = (node) =>
  node.properties;

export const createObjectExpression: O["createObjectExpression"] = ({ properties }) =>
  factory.createObjectLiteralExpression(properties.map((property) => member(property)));

type PropertyNode =
  | ts.BindingElement
  | ts.GetAccessorDeclaration
  | ts.MethodDeclaration
  | ts.PropertyAssignment
  | ts.SetAccessorDeclaration
  | ts.ShorthandPropertyAssignment;

export const propertyKind: O["propertyKind"] = (node) => {
  if (ts.isGetAccessorDeclaration(node)) {
    return "get";
  }
  if (ts.isSetAccessorDeclaration(node)) {
    return "set";
  }
  return "init";
};

export const propertyKey: O["propertyKey"] = (node: PropertyNode) => {
  if (ts.isBindingElement(node)) {
    return keyExpression(node.propertyName ?? node.name);
  }
  return keyExpression(node.name);
};

export const propertyValue: O["propertyValue"] = (node: PropertyNode) => {
  if (ts.isPropertyAssignment(node)) {
    const roles = itemRoles(node);
    if (roles.includes("AssignmentTargetPropertyProperty") && !roles.includes("ObjectProperty")) {
      return unparenthesized(node.initializer);
    }
    return node.initializer;
  }
  if (ts.isShorthandPropertyAssignment(node)) {
    if (node.objectAssignmentInitializer === undefined) {
      return node.name;
    }
    return node;
  }
  if (ts.isBindingElement(node)) {
    if (node.initializer === undefined) {
      return node.name;
    }
    return node;
  }
  return node;
};

export const propertyMethod: O["propertyMethod"] = (node) => ts.isMethodDeclaration(node);

export const propertyShorthand: O["propertyShorthand"] = (node: PropertyNode) => {
  if (ts.isShorthandPropertyAssignment(node)) {
    return true;
  }
  if (ts.isBindingElement(node)) {
    return node.propertyName === undefined;
  }
  return false;
};

export const propertyComputed: O["propertyComputed"] = (node: PropertyNode) => {
  if (ts.isBindingElement(node)) {
    return node.propertyName !== undefined && ts.isComputedPropertyName(node.propertyName);
  }
  return ts.isComputedPropertyName(node.name);
};

export const propertyOptional: O["propertyOptional"] = () => false;

export const createObjectProperty: O["createObjectProperty"] = ({
  key,
  value,
  shorthand,
  computed,
}) => {
  if (shorthand && ts.isIdentifier(key)) {
    return factory.createShorthandPropertyAssignment(key);
  }
  return factory.createPropertyAssignment(propertyName(key, computed), value);
};

export const methodDeclaration = (
  kind: ir.ObjectMethodKind | ir.MethodDefinitionKind,
  name: ts.PropertyName,
  value: ts.Node,
  flags: Parameters<typeof modifiers>[0],
  question: boolean,
): ts.MethodDeclaration | ts.AccessorDeclaration | ts.ConstructorDeclaration => {
  const parts = functionParts(value);
  if (kind === "get") {
    return factory.createGetAccessorDeclaration(
      modifiers(flags),
      name,
      parts.parameters,
      parts.type,
      parts.body,
    );
  }
  if (kind === "set") {
    return factory.createSetAccessorDeclaration(
      modifiers(flags),
      name,
      parts.parameters,
      parts.body,
    );
  }
  if (kind === "constructor") {
    return factory.createConstructorDeclaration(modifiers(flags), parts.parameters, parts.body);
  }
  return factory.createMethodDeclaration(
    modifiers({ ...flags, async: parts.async }),
    token(parts.generator, SK.AsteriskToken),
    name,
    token(question, SK.QuestionToken),
    parts.typeParameters,
    parts.parameters,
    parts.type,
    parts.body,
  );
};

export const createObjectMethodProperty: O["createObjectMethodProperty"] = ({
  kind,
  key,
  value,
  method,
  computed,
}) => {
  const name = propertyName(key, computed);
  if (kind === "init" && !method) {
    throw new UnrepresentableNode();
  }
  return methodDeclaration(kind, name, value, {}, false) as ts.MethodDeclaration;
};

export const createAssignmentTargetPropertyIdentifier: O["createAssignmentTargetPropertyIdentifier"] =
  ({ key, value }) => {
    if (ts.isBinaryExpression(value)) {
      return factory.createShorthandPropertyAssignment(key, value.right);
    }
    if (ts.isShorthandPropertyAssignment(value)) {
      return factory.createShorthandPropertyAssignment(key, value.objectAssignmentInitializer);
    }
    return factory.createShorthandPropertyAssignment(key);
  };

export const createAssignmentTargetPropertyProperty: O["createAssignmentTargetPropertyProperty"] =
  ({ key, value, computed }) =>
    factory.createPropertyAssignment(propertyName(key, computed), target(value));

export const createBindingProperty: O["createBindingProperty"] = ({
  key,
  value,
  shorthand,
  computed,
}) => {
  if (shorthand) {
    return asBindingElement(value);
  }
  return asBindingElement(value, propertyName(key, computed));
};

export const memberExpressionObject: O["memberExpressionObject"] = (node) =>
  inner(node, node.expression);

export const memberExpressionProperty: O["memberExpressionProperty"] = (node) => {
  if (ts.isPropertyAccessExpression(node)) {
    return node.name;
  }
  return node.argumentExpression;
};

export const memberExpressionOptional: O["memberExpressionOptional"] = (node) =>
  node.questionDotToken !== undefined;

export const memberExpressionComputed: O["memberExpressionComputed"] = (node) =>
  ts.isElementAccessExpression(node);

export const questionDot = (optional: boolean): ts.QuestionDotToken | undefined => {
  if (optional) {
    return factory.createToken(SK.QuestionDotToken);
  }
  return undefined;
};

export const createComputedMemberExpression: O["createComputedMemberExpression"] = ({
  object,
  property,
  optional,
}) => {
  if (continues(object, optional)) {
    return opened(factory.createElementAccessChain(object, questionDot(optional), property));
  }
  return factory.createElementAccessExpression(object, property);
};

export const createStaticMemberExpression: O["createStaticMemberExpression"] = ({
  object,
  property,
  optional,
}) => {
  if (continues(object, optional)) {
    return opened(factory.createPropertyAccessChain(object, questionDot(optional), property));
  }
  return factory.createPropertyAccessExpression(object, property);
};

export const createPrivateFieldExpression: O["createPrivateFieldExpression"] = ({
  object,
  property,
  optional,
}) => {
  if (continues(object, optional)) {
    return opened(factory.createPropertyAccessChain(object, questionDot(optional), property));
  }
  return factory.createPropertyAccessExpression(object, property);
};

export const callExpressionCallee: O["callExpressionCallee"] = (node) =>
  inner(node, node.expression);

export const callExpressionTypeArguments: O["callExpressionTypeArguments"] = (node) =>
  nullable(node.typeArguments);

export const callExpressionArguments: O["callExpressionArguments"] = (node) => node.arguments;

export const callExpressionOptional: O["callExpressionOptional"] = (node) =>
  node.questionDotToken !== undefined;

export const createCallExpression: O["createCallExpression"] = ({
  callee,
  typeArguments: types,
  arguments: items,
  optional,
}) => {
  const list = items.map((item) => spread(item));
  if (continues(callee, optional)) {
    return opened(
      factory.createCallChain(callee, questionDot(optional), typeArguments(types), list),
    );
  }
  return factory.createCallExpression(callee, typeArguments(types), list);
};

export const newExpressionCallee: O["newExpressionCallee"] = (node) => node.expression;

export const newExpressionTypeArguments: O["newExpressionTypeArguments"] = (node) =>
  nullable(node.typeArguments);

export const newExpressionArguments: O["newExpressionArguments"] = (node) => node.arguments ?? [];

export const createNewExpression: O["createNewExpression"] = ({
  callee,
  typeArguments: types,
  arguments: items,
}) =>
  factory.createNewExpression(
    callee,
    typeArguments(types),
    items.map((item) => spread(item)),
  );

export const metaPropertyMeta: O["metaPropertyMeta"] = (node) =>
  metas(node, () => factory.createIdentifier(tokenText(node.keywordToken)));

export const metaPropertyProperty: O["metaPropertyProperty"] = (node) => node.name;

export const createMetaProperty: O["createMetaProperty"] = ({ meta, property }) => {
  const keyword = ts.idText(meta);
  if (keyword === "new") {
    return factory.createMetaProperty(SK.NewKeyword, property);
  }
  if (keyword === "import") {
    return factory.createMetaProperty(SK.ImportKeyword, property);
  }
  throw new UnrepresentableNode();
};

export const spreadElementArgument: O["spreadElementArgument"] = (node) => node.expression;

export const createSpreadElement: O["createSpreadElement"] = ({ argument }) =>
  factory.createSpreadElement(argument);

const updates = { "++": SK.PlusPlusToken, "--": SK.MinusMinusToken } as const;

export const updateExpressionOperator: O["updateExpressionOperator"] = (node) => {
  if (node.operator === SK.PlusPlusToken) {
    return "++";
  }
  return "--";
};

export const updateExpressionPrefix: O["updateExpressionPrefix"] = (node) =>
  ts.isPrefixUnaryExpression(node);

export const updateExpressionArgument: O["updateExpressionArgument"] = (node) =>
  unparenthesized(node.operand);

export const createUpdateExpression: O["createUpdateExpression"] = ({
  operator,
  prefix,
  argument,
}) => {
  if (prefix) {
    return factory.createPrefixUnaryExpression(updates[operator], target(argument));
  }
  return factory.createPostfixUnaryExpression(target(argument), updates[operator]);
};

export const unaryExpressionOperator: O["unaryExpressionOperator"] = (node) => {
  if (ts.isTypeOfExpression(node)) {
    return "typeof";
  }
  if (ts.isVoidExpression(node)) {
    return "void";
  }
  if (ts.isDeleteExpression(node)) {
    return "delete";
  }
  return tokenText(node.operator) as ir.UnaryOperator;
};

export const unaryExpressionArgument: O["unaryExpressionArgument"] = (node) => {
  if (ts.isPrefixUnaryExpression(node)) {
    return node.operand;
  }
  return node.expression;
};

export const unaryExpressionPrefix: O["unaryExpressionPrefix"] = () => true;

export const createUnaryExpression: O["createUnaryExpression"] = ({ operator, argument }) => {
  switch (operator) {
    case "typeof":
      return factory.createTypeOfExpression(argument);
    case "void":
      return factory.createVoidExpression(argument);
    case "delete":
      return factory.createDeleteExpression(argument);
    default:
      return factory.createPrefixUnaryExpression(
        tokenKind(operator) as ts.PrefixUnaryOperator,
        argument,
      );
  }
};

export const binaryExpressionLeft: O["binaryExpressionLeft"] = (node) => node.left;

export const binaryExpressionOperator: O["binaryExpressionOperator"] = (node) =>
  tokenText(node.operatorToken.kind) as ir.BinaryOperator;

export const binaryExpressionRight: O["binaryExpressionRight"] = (node) => node.right;

const binary = (left: ts.Expression, operator: string, right: ts.Expression): ts.BinaryExpression =>
  factory.createBinaryExpression(left, tokenKind(operator) as ts.BinaryOperator, right);

export const createBinaryExpression: O["createBinaryExpression"] = ({ left, operator, right }) =>
  binary(left, operator, right);

export const createPrivateInExpression: O["createPrivateInExpression"] = ({ left, right }) =>
  factory.createBinaryExpression(left as unknown as ts.Expression, SK.InKeyword, right);

export const logicalExpressionLeft: O["logicalExpressionLeft"] = (node) => node.left;

export const logicalExpressionOperator: O["logicalExpressionOperator"] = (node) =>
  tokenText(node.operatorToken.kind) as ir.LogicalOperator;

export const logicalExpressionRight: O["logicalExpressionRight"] = (node) => node.right;

export const createLogicalExpression: O["createLogicalExpression"] = ({ left, operator, right }) =>
  binary(left, operator, right);

export const conditionalExpressionTest: O["conditionalExpressionTest"] = (node) => node.condition;

export const conditionalExpressionConsequent: O["conditionalExpressionConsequent"] = (node) =>
  node.whenTrue;

export const conditionalExpressionAlternate: O["conditionalExpressionAlternate"] = (node) =>
  node.whenFalse;

export const createConditionalExpression: O["createConditionalExpression"] = ({
  test,
  consequent,
  alternate,
}) => factory.createConditionalExpression(test, undefined, consequent, undefined, alternate);

export const assignmentExpressionOperator: O["assignmentExpressionOperator"] = (node) =>
  tokenText(node.operatorToken.kind) as ir.AssignmentOperator;

export const assignmentExpressionLeft: O["assignmentExpressionLeft"] = (node) =>
  unparenthesized(node.left);

export const assignmentExpressionRight: O["assignmentExpressionRight"] = (node) => node.right;

export const createAssignmentExpression: O["createAssignmentExpression"] = ({
  operator,
  left,
  right,
}) => binary(target(left), operator, right);

export const arrayPatternDecorators: O["arrayPatternDecorators"] = (node) =>
  identifierDecorators(node as never);

export const arrayPatternElements: O["arrayPatternElements"] = (node) => {
  if (ts.isArrayLiteralExpression(node)) {
    return arrayElements(node).map((element) => targetIn(element));
  }
  return bindingElements(carriedPattern(node) as ts.ArrayBindingPattern) as ts.BindingName[];
};

export const arrayPatternOptional: O["arrayPatternOptional"] = (node) =>
  ts.isParameter(node) && node.questionToken !== undefined && node.initializer === undefined;

export const arrayPatternTypeAnnotation: O["arrayPatternTypeAnnotation"] = (node) => {
  if (isCarrier(node)) {
    return nullable(node.type);
  }
  return null;
};

export const createArrayAssignmentTarget: O["createArrayAssignmentTarget"] = ({ elements }) =>
  factory.createArrayLiteralExpression(
    elements.map((element) => {
      if (element === null) {
        return omitted(null);
      }
      return spread(target(element));
    }),
  );

export const createArrayPattern: O["createArrayPattern"] = ({
  decorators,
  elements,
  optional,
  typeAnnotation,
}) => {
  const pattern = factory.createArrayBindingPattern(
    elements.map((element) => {
      if (element === null) {
        return factory.createOmittedExpression();
      }
      return asBindingElement(element);
    }),
  );
  return carrier({
    decorators,
    initializer: undefined,
    name: pattern,
    question: optional,
    type: typeAnnotation ?? undefined,
  }) as ts.ArrayBindingPattern | ts.ParameterDeclaration;
};

export const objectPatternDecorators: O["objectPatternDecorators"] = (node) =>
  identifierDecorators(node as never);

export const objectPatternProperties: O["objectPatternProperties"] = (node) => {
  if (ts.isObjectLiteralExpression(node)) {
    return node.properties as readonly (ts.PropertyAssignment | ts.ShorthandPropertyAssignment)[];
  }
  return (carriedPattern(node) as ts.ObjectBindingPattern).elements;
};

export const objectPatternOptional: O["objectPatternOptional"] = (node) =>
  ts.isParameter(node) && node.questionToken !== undefined && node.initializer === undefined;

export const objectPatternTypeAnnotation: O["objectPatternTypeAnnotation"] = (node) => {
  if (isCarrier(node)) {
    return nullable(node.type);
  }
  return null;
};

export const createObjectAssignmentTarget: O["createObjectAssignmentTarget"] = ({ properties }) =>
  factory.createObjectLiteralExpression(properties.map((property) => member(property)));

export const createObjectPattern: O["createObjectPattern"] = ({
  decorators,
  properties,
  optional,
  typeAnnotation,
}) => {
  const pattern = factory.createObjectBindingPattern(
    properties.map((property) => asBindingElement(property)),
  );
  return carrier({
    decorators,
    initializer: undefined,
    name: pattern,
    question: optional,
    type: typeAnnotation ?? undefined,
  }) as ts.ObjectBindingPattern | ts.ParameterDeclaration;
};

export const restElementDecorators: O["restElementDecorators"] = (node) => {
  if (ts.isParameter(node)) {
    return nodeDecorators(node);
  }
  return [];
};

export const restElementArgument: O["restElementArgument"] = (node) => {
  if (ts.isSpreadElement(node) || ts.isSpreadAssignment(node)) {
    return unparenthesized(node.expression);
  }
  return node.name;
};

export const restElementOptional: O["restElementOptional"] = (node) =>
  ts.isParameter(node) && node.questionToken !== undefined;

export const restElementTypeAnnotation: O["restElementTypeAnnotation"] = (node) => {
  if (ts.isParameter(node)) {
    return nullable(node.type);
  }
  return null;
};

export const restElementValue: O["restElementValue"] = () => null;

export const createAssignmentTargetRest: O["createAssignmentTargetRest"] = ({ argument }) =>
  factory.createSpreadElement(target(argument));

export const createBindingRestElement: O["createBindingRestElement"] = ({ argument }) =>
  factory.createBindingElement(
    factory.createToken(SK.DotDotDotToken),
    undefined,
    bindingParts(argument).name,
  );

export const createFormalParameterRest: O["createFormalParameterRest"] = ({
  argument,
  decorators,
  optional,
  typeAnnotation,
}) =>
  factory.createParameterDeclaration(
    modifiers({ decorators }),
    factory.createToken(SK.DotDotDotToken),
    bindingParts(argument).name,
    token(optional, SK.QuestionToken),
    typeAnnotation ?? undefined,
  );

export const assignmentPatternDecorators: O["assignmentPatternDecorators"] = (node) => {
  if (ts.isParameter(node)) {
    return bindingParts(node).decorators;
  }
  return [];
};

export const assignmentPatternLeft: O["assignmentPatternLeft"] = (node) => {
  if (ts.isBinaryExpression(node)) {
    return unparenthesized(node.left);
  }
  if (ts.isShorthandPropertyAssignment(node)) {
    return node.name;
  }
  return bindingTarget(node);
};

const defaultValue = (
  node: ts.BindingElement | ts.ParameterDeclaration | ts.ShorthandPropertyAssignment,
): ts.Expression | undefined => {
  if (ts.isShorthandPropertyAssignment(node)) {
    return node.objectAssignmentInitializer;
  }
  return node.initializer;
};

export const assignmentPatternRight: O["assignmentPatternRight"] = (node) => {
  if (ts.isBinaryExpression(node)) {
    return node.right;
  }
  const right = defaultValue(node);
  if (right === undefined) {
    throw new UnrepresentableNode();
  }
  return right;
};

export const assignmentPatternOptional: O["assignmentPatternOptional"] = () => false;

export const assignmentPatternTypeAnnotation: O["assignmentPatternTypeAnnotation"] = () => null;

export const createAssignmentTargetWithDefault: O["createAssignmentTargetWithDefault"] = ({
  left,
  right,
}) => factory.createBinaryExpression(target(left), SK.EqualsToken, right);

export const createAssignmentPattern: O["createAssignmentPattern"] = ({
  decorators,
  left,
  right,
}) => {
  const parts = bindingParts(left);
  return factory.createParameterDeclaration(
    modifiers({ decorators: [...decorators, ...parts.decorators] }),
    undefined,
    parts.name,
    token(parts.question, SK.QuestionToken),
    parts.type,
    right,
  );
};

const flattened = (node: ts.Expression): ts.Expression[] => {
  if (ts.isBinaryExpression(node) && node.operatorToken.kind === SK.CommaToken) {
    return [...flattened(node.left), node.right];
  }
  return [node];
};

export const sequenceExpressionExpressions: O["sequenceExpressionExpressions"] = (node) => [
  ...flattened(node.left),
  node.right,
];

export const createSequenceExpression: O["createSequenceExpression"] = ({ expressions }) => {
  const [first, second, ...others] = expressions;
  if (first === undefined || second === undefined) {
    throw new UnrepresentableNode();
  }
  return others.reduce<ts.BinaryExpression>(
    (left, right) => factory.createBinaryExpression(left, SK.CommaToken, right),
    factory.createBinaryExpression(first, SK.CommaToken, second),
  );
};

export const createSuper: O["createSuper"] = () => factory.createSuper();

export const awaitExpressionArgument: O["awaitExpressionArgument"] = (node) => node.expression;

export const createAwaitExpression: O["createAwaitExpression"] = ({ argument }) =>
  factory.createAwaitExpression(argument);

export const chainExpressionExpression: O["chainExpressionExpression"] = (node) => node;

export const createChainExpression: O["createChainExpression"] = ({ expression }) => {
  open.delete(expression);
  return expression;
};

export const parenthesizedExpressionExpression: O["parenthesizedExpressionExpression"] = (node) =>
  node.expression;

export const createParenthesizedExpression: O["createParenthesizedExpression"] = ({ expression }) =>
  factory.createParenthesizedExpression(expression);
