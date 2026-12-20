import {
  type O,
  UnrepresentableNode,
  accessibility,
  cached,
  factory,
  has,
  identifier,
  modifiers,
  nodeDecorators,
  nullable,
  plain,
  token,
} from "./common.ts";
import { bindingParts, parameters, typeArguments, typeParameters } from "./bindings.ts";
import { keyExpression, methodDeclaration, propertyName } from "./expressions.ts";
import ts from "typescript";

const SK = ts.SyntaxKind;

type FunctionNode =
  | ts.ArrowFunction
  | ts.ConstructorDeclaration
  | ts.FunctionDeclaration
  | ts.FunctionExpression
  | ts.GetAccessorDeclaration
  | ts.MethodDeclaration
  | ts.SetAccessorDeclaration;

export interface FunctionParts {
  readonly async: boolean;
  readonly generator: boolean;
  readonly typeParameters: ts.NodeArray<ts.TypeParameterDeclaration> | undefined;
  readonly parameters: ts.NodeArray<ts.ParameterDeclaration>;
  readonly type: ts.TypeNode | undefined;
  readonly body: ts.Block | undefined;
}

const isFunctionNode = (node: ts.Node): node is FunctionNode =>
  ts.isArrowFunction(node) ||
  ts.isConstructorDeclaration(node) ||
  ts.isFunctionDeclaration(node) ||
  ts.isFunctionExpression(node) ||
  ts.isGetAccessorDeclaration(node) ||
  ts.isMethodDeclaration(node) ||
  ts.isSetAccessorDeclaration(node);

const blockBody = (body: ts.ConciseBody | undefined): ts.Block | undefined => {
  if (body !== undefined && ts.isBlock(body)) {
    return body;
  }
  return undefined;
};

export const functionParts = (node: ts.Node): FunctionParts => {
  if (!isFunctionNode(node)) {
    throw new UnrepresentableNode();
  }
  const asterisk: unknown = Reflect.get(node, "asteriskToken");
  const typed: unknown = Reflect.get(node, "type");
  const { body } = node;
  return {
    async: has(node, SK.AsyncKeyword),
    body: blockBody(body),
    generator: asterisk !== undefined,
    parameters: node.parameters,
    type: typed as ts.TypeNode | undefined,
    typeParameters: node.typeParameters,
  };
};

const nameOrNull = (node: FunctionNode): ts.Identifier | null => {
  if (
    (ts.isFunctionDeclaration(node) || ts.isFunctionExpression(node)) &&
    node.name !== undefined
  ) {
    return node.name;
  }
  return null;
};

const nameIdentifier = (id: ts.Node | null): ts.Identifier | undefined => {
  if (id === null) {
    return undefined;
  }
  const { name } = bindingParts(id);
  if (!ts.isIdentifier(name)) {
    throw new UnrepresentableNode();
  }
  return name;
};

const asterisk = (generator: boolean): ts.AsteriskToken | undefined => {
  if (generator) {
    return factory.createToken(SK.AsteriskToken);
  }
  return undefined;
};

const definedBody = (body: ts.Block | null): ts.Block => {
  if (body === null) {
    throw new UnrepresentableNode();
  }
  return body;
};

const isGenerator = (node: FunctionNode): boolean => functionParts(node).generator;

const isAsync = (node: FunctionNode): boolean => has(node, SK.AsyncKeyword);

const hasDeclare = (node: FunctionNode): boolean => has(node, SK.DeclareKeyword);

const functionTypeParameters = (
  node: FunctionNode,
): ts.NodeArray<ts.TypeParameterDeclaration> | null => nullable(node.typeParameters);

const params = (node: FunctionNode): ts.NodeArray<ts.ParameterDeclaration> => node.parameters;

const returnType = (node: FunctionNode): ts.TypeNode | null => nullable(functionParts(node).type);

const functionBody = (node: FunctionNode): ts.Block | null => nullable(functionParts(node).body);

export const functionDeclarationId: O["functionDeclarationId"] = nameOrNull;
export const functionDeclarationGenerator: O["functionDeclarationGenerator"] = isGenerator;
export const functionDeclarationAsync: O["functionDeclarationAsync"] = isAsync;
export const functionDeclarationDeclare: O["functionDeclarationDeclare"] = hasDeclare;
export const functionDeclarationTypeParameters: O["functionDeclarationTypeParameters"] =
  functionTypeParameters;
export const functionDeclarationParams: O["functionDeclarationParams"] = params;
export const functionDeclarationReturnType: O["functionDeclarationReturnType"] = returnType;
export const functionDeclarationBody: O["functionDeclarationBody"] = functionBody;
export const functionDeclarationExpression: O["functionDeclarationExpression"] = () => false;

export const createFunctionDeclaration: O["createFunctionDeclaration"] = (fields) =>
  factory.createFunctionDeclaration(
    modifiers({ async: fields.async, declare: fields.declare }),
    asterisk(fields.generator),
    nameIdentifier(fields.id),
    typeParameters(fields.typeParameters),
    parameters(fields.params),
    fields.returnType ?? undefined,
    definedBody(fields.body),
  );

export const functionExpressionId: O["functionExpressionId"] = nameOrNull;
export const functionExpressionGenerator: O["functionExpressionGenerator"] = isGenerator;
export const functionExpressionAsync: O["functionExpressionAsync"] = isAsync;
export const functionExpressionDeclare: O["functionExpressionDeclare"] = hasDeclare;
export const functionExpressionTypeParameters: O["functionExpressionTypeParameters"] =
  functionTypeParameters;
export const functionExpressionParams: O["functionExpressionParams"] = params;
export const functionExpressionReturnType: O["functionExpressionReturnType"] = returnType;
export const functionExpressionBody: O["functionExpressionBody"] = functionBody;
export const functionExpressionExpression: O["functionExpressionExpression"] = () => false;

export const createFunctionExpression: O["createFunctionExpression"] = (fields) =>
  factory.createFunctionExpression(
    plain({ async: fields.async }),
    asterisk(fields.generator),
    nameIdentifier(fields.id),
    typeParameters(fields.typeParameters),
    parameters(fields.params),
    fields.returnType ?? undefined,
    definedBody(fields.body),
  );

export const tsDeclareFunctionId: O["tsDeclareFunctionId"] = nameOrNull;
export const tsDeclareFunctionGenerator: O["tsDeclareFunctionGenerator"] = isGenerator;
export const tsDeclareFunctionAsync: O["tsDeclareFunctionAsync"] = isAsync;
export const tsDeclareFunctionDeclare: O["tsDeclareFunctionDeclare"] = hasDeclare;
export const tsDeclareFunctionTypeParameters: O["tsDeclareFunctionTypeParameters"] =
  functionTypeParameters;
export const tsDeclareFunctionParams: O["tsDeclareFunctionParams"] = params;
export const tsDeclareFunctionReturnType: O["tsDeclareFunctionReturnType"] = returnType;
export const tsDeclareFunctionBody: O["tsDeclareFunctionBody"] = () => null;
export const tsDeclareFunctionExpression: O["tsDeclareFunctionExpression"] = () => false;

export const createTSDeclareFunction: O["createTSDeclareFunction"] = (fields) =>
  factory.createFunctionDeclaration(
    modifiers({ async: fields.async, declare: fields.declare }),
    asterisk(fields.generator),
    nameIdentifier(fields.id),
    typeParameters(fields.typeParameters),
    parameters(fields.params),
    fields.returnType ?? undefined,
    undefined,
  );

export const tsEmptyBodyFunctionExpressionId: O["tsEmptyBodyFunctionExpressionId"] = () => null;
export const tsEmptyBodyFunctionExpressionGenerator: O["tsEmptyBodyFunctionExpressionGenerator"] =
  isGenerator;
export const tsEmptyBodyFunctionExpressionAsync: O["tsEmptyBodyFunctionExpressionAsync"] = isAsync;
export const tsEmptyBodyFunctionExpressionDeclare: O["tsEmptyBodyFunctionExpressionDeclare"] =
  hasDeclare;
export const tsEmptyBodyFunctionExpressionTypeParameters: O["tsEmptyBodyFunctionExpressionTypeParameters"] =
  functionTypeParameters;
export const tsEmptyBodyFunctionExpressionParams: O["tsEmptyBodyFunctionExpressionParams"] = params;
export const tsEmptyBodyFunctionExpressionReturnType: O["tsEmptyBodyFunctionExpressionReturnType"] =
  returnType;
export const tsEmptyBodyFunctionExpressionBody: O["tsEmptyBodyFunctionExpressionBody"] = () => null;
export const tsEmptyBodyFunctionExpressionExpression: O["tsEmptyBodyFunctionExpressionExpression"] =
  () => false;

export const createTSEmptyBodyFunctionExpression: O["createTSEmptyBodyFunctionExpression"] = (
  fields,
) =>
  factory.createMethodDeclaration(
    modifiers({ async: fields.async }),
    asterisk(fields.generator),
    nameIdentifier(fields.id) ?? "",
    undefined,
    typeParameters(fields.typeParameters),
    parameters(fields.params),
    fields.returnType ?? undefined,
    undefined,
  );

export const tsParameterPropertyAccessibility: O["tsParameterPropertyAccessibility"] = (node) =>
  accessibility(node);
export const tsParameterPropertyDecorators: O["tsParameterPropertyDecorators"] = (node) =>
  nodeDecorators(node);
export const tsParameterPropertyOverride: O["tsParameterPropertyOverride"] = (node) =>
  has(node, SK.OverrideKeyword);
export const tsParameterPropertyParameter: O["tsParameterPropertyParameter"] = (node) => node;
export const tsParameterPropertyReadonly: O["tsParameterPropertyReadonly"] = (node) =>
  has(node, SK.ReadonlyKeyword);
export const tsParameterPropertyStatic: O["tsParameterPropertyStatic"] = (node) =>
  has(node, SK.StaticKeyword);

export const createTSParameterProperty: O["createTSParameterProperty"] = (fields) => {
  const parts = bindingParts(fields.parameter);
  return factory.createParameterDeclaration(
    modifiers({
      accessibility: fields.accessibility,
      decorators: [...fields.decorators, ...parts.decorators],
      override: fields.override,
      readonly: fields.readonly,
      static: fields.static,
    }),
    undefined,
    parts.name,
    token(parts.question, SK.QuestionToken),
    parts.type,
    parts.initializer,
  );
};

export const arrowFunctionExpressionExpression: O["arrowFunctionExpressionExpression"] = (node) =>
  !ts.isBlock(node.body);
export const arrowFunctionExpressionAsync: O["arrowFunctionExpressionAsync"] = isAsync;
export const arrowFunctionExpressionTypeParameters: O["arrowFunctionExpressionTypeParameters"] =
  functionTypeParameters;
export const arrowFunctionExpressionParams: O["arrowFunctionExpressionParams"] = params;
export const arrowFunctionExpressionReturnType: O["arrowFunctionExpressionReturnType"] = returnType;
export const arrowFunctionExpressionBody: O["arrowFunctionExpressionBody"] = (node) => node.body;
export const arrowFunctionExpressionId: O["arrowFunctionExpressionId"] = () => null;
export const arrowFunctionExpressionGenerator: O["arrowFunctionExpressionGenerator"] = () => false;

export const createArrowFunctionExpression: O["createArrowFunctionExpression"] = (fields) =>
  factory.createArrowFunction(
    plain({ async: fields.async }),
    typeParameters(fields.typeParameters),
    parameters(fields.params),
    fields.returnType ?? undefined,
    factory.createToken(SK.EqualsGreaterThanToken),
    fields.body,
  );

export const yieldExpressionDelegate: O["yieldExpressionDelegate"] = (node) =>
  node.asteriskToken !== undefined;
export const yieldExpressionArgument: O["yieldExpressionArgument"] = (node) =>
  nullable(node.expression);

export const createYieldExpression: O["createYieldExpression"] = ({ delegate, argument }) => {
  if (delegate) {
    if (argument === null) {
      throw new UnrepresentableNode();
    }
    return factory.createYieldExpression(factory.createToken(SK.AsteriskToken), argument);
  }
  return factory.createYieldExpression(undefined, argument ?? undefined);
};

type ClassNode = ts.ClassDeclaration | ts.ClassExpression;

const heritageTypes = (
  node: ClassNode,
  clauseKind: ts.SyntaxKind,
): readonly ts.ExpressionWithTypeArguments[] =>
  node.heritageClauses?.find((clause) => clause.token === clauseKind)?.types ?? [];

const superClass = (node: ClassNode): ts.ExpressionWithTypeArguments | undefined =>
  heritageTypes(node, SK.ExtendsKeyword)[0];

const classDecorators = (node: ClassNode): readonly ts.Decorator[] => nodeDecorators(node);
const classId = (node: ClassNode): ts.Identifier | null => nullable(node.name);
const classTypeParameters = (node: ClassNode): ts.NodeArray<ts.TypeParameterDeclaration> | null =>
  nullable(node.typeParameters);
const classSuperClass = (node: ClassNode): ts.Expression | null =>
  nullable(superClass(node)?.expression);
const classSuperTypeArguments = (node: ClassNode): ts.NodeArray<ts.TypeNode> | null =>
  nullable(superClass(node)?.typeArguments);
const classImplements = (node: ClassNode): readonly ts.ExpressionWithTypeArguments[] =>
  heritageTypes(node, SK.ImplementsKeyword);
const classBody = (node: ClassNode): ts.NodeArray<ts.ClassElement> => node.members;
const classAbstract = (node: ClassNode): boolean => has(node, SK.AbstractKeyword);
const classDeclare = (node: ClassNode): boolean => has(node, SK.DeclareKeyword);

interface ClassFields {
  readonly superClass: ts.Expression | null;
  readonly superTypeArguments: readonly ts.TypeNode[] | null;
  readonly implements: readonly ts.ExpressionWithTypeArguments[];
}

const heritage = (fields: ClassFields): ts.HeritageClause[] | undefined => {
  const clauses: ts.HeritageClause[] = [];
  if (fields.superClass !== null) {
    clauses.push(
      factory.createHeritageClause(SK.ExtendsKeyword, [
        factory.createExpressionWithTypeArguments(
          fields.superClass,
          typeArguments(fields.superTypeArguments),
        ),
      ]),
    );
  }
  if (fields.implements.length > 0) {
    clauses.push(factory.createHeritageClause(SK.ImplementsKeyword, fields.implements));
  }
  if (clauses.length === 0) {
    return undefined;
  }
  return clauses;
};

export const classDeclarationDecorators: O["classDeclarationDecorators"] = classDecorators;
export const classDeclarationId: O["classDeclarationId"] = classId;
export const classDeclarationTypeParameters: O["classDeclarationTypeParameters"] =
  classTypeParameters;
export const classDeclarationSuperClass: O["classDeclarationSuperClass"] = classSuperClass;
export const classDeclarationSuperTypeArguments: O["classDeclarationSuperTypeArguments"] =
  classSuperTypeArguments;
export const classDeclarationImplements: O["classDeclarationImplements"] = classImplements;
export const classDeclarationBody: O["classDeclarationBody"] = classBody;
export const classDeclarationAbstract: O["classDeclarationAbstract"] = classAbstract;
export const classDeclarationDeclare: O["classDeclarationDeclare"] = classDeclare;

export const createClassDeclaration: O["createClassDeclaration"] = (fields) =>
  factory.createClassDeclaration(
    modifiers({
      abstract: fields.abstract,
      declare: fields.declare,
      decorators: fields.decorators,
    }),
    nameIdentifier(fields.id),
    typeParameters(fields.typeParameters),
    heritage(fields),
    fields.body,
  );

export const classExpressionDecorators: O["classExpressionDecorators"] = classDecorators;
export const classExpressionId: O["classExpressionId"] = classId;
export const classExpressionTypeParameters: O["classExpressionTypeParameters"] =
  classTypeParameters;
export const classExpressionSuperClass: O["classExpressionSuperClass"] = classSuperClass;
export const classExpressionSuperTypeArguments: O["classExpressionSuperTypeArguments"] =
  classSuperTypeArguments;
export const classExpressionImplements: O["classExpressionImplements"] = classImplements;
export const classExpressionBody: O["classExpressionBody"] = classBody;
export const classExpressionAbstract: O["classExpressionAbstract"] = classAbstract;
export const classExpressionDeclare: O["classExpressionDeclare"] = classDeclare;

export const createClassExpression: O["createClassExpression"] = (fields) =>
  factory.createClassExpression(
    modifiers({
      abstract: fields.abstract,
      declare: fields.declare,
      decorators: fields.decorators,
    }),
    nameIdentifier(fields.id),
    typeParameters(fields.typeParameters),
    heritage(fields),
    fields.body,
  );

export const classBodyBody: O["classBodyBody"] = (node) =>
  node.filter((member) => !ts.isSemicolonClassElement(member));

export const createClassBody: O["createClassBody"] = ({ body }) => factory.createNodeArray(body);

type MethodNode =
  | ts.ConstructorDeclaration
  | ts.GetAccessorDeclaration
  | ts.MethodDeclaration
  | ts.SetAccessorDeclaration;

const constructors = cached<ts.ConstructorDeclaration, ts.Identifier>();

const methodKey = (node: MethodNode): ts.Expression | ts.Identifier | ts.PrivateIdentifier => {
  if (ts.isConstructorDeclaration(node)) {
    return constructors(node, () => factory.createIdentifier("constructor"));
  }
  return keyExpression(node.name);
};

const methodKind = (node: MethodNode): "constructor" | "get" | "method" | "set" => {
  if (ts.isConstructorDeclaration(node)) {
    return "constructor";
  }
  if (ts.isGetAccessorDeclaration(node)) {
    return "get";
  }
  if (ts.isSetAccessorDeclaration(node)) {
    return "set";
  }
  return "method";
};

const methodComputed = (node: MethodNode): boolean =>
  !ts.isConstructorDeclaration(node) && ts.isComputedPropertyName(node.name);

const methodOptional = (node: MethodNode): boolean =>
  ts.isMethodDeclaration(node) && node.questionToken !== undefined;

export const methodDefinitionDecorators: O["methodDefinitionDecorators"] = (node) =>
  nodeDecorators(node);
export const methodDefinitionKey: O["methodDefinitionKey"] = methodKey;
export const methodDefinitionValue: O["methodDefinitionValue"] = (node) => node;
export const methodDefinitionKind: O["methodDefinitionKind"] = methodKind;
export const methodDefinitionComputed: O["methodDefinitionComputed"] = methodComputed;
export const methodDefinitionStatic: O["methodDefinitionStatic"] = (node) =>
  has(node, SK.StaticKeyword);
export const methodDefinitionOverride: O["methodDefinitionOverride"] = (node) =>
  has(node, SK.OverrideKeyword);
export const methodDefinitionOptional: O["methodDefinitionOptional"] = methodOptional;
export const methodDefinitionAccessibility: O["methodDefinitionAccessibility"] = (node) =>
  accessibility(node);

export const createMethodDefinition: O["createMethodDefinition"] = (fields) =>
  methodDeclaration(
    fields.kind,
    propertyName(fields.key, fields.computed),
    fields.value,
    {
      accessibility: fields.accessibility,
      decorators: fields.decorators,
      override: fields.override,
      static: fields.static,
    },
    fields.optional,
  );

export const tsAbstractMethodDefinitionDecorators: O["tsAbstractMethodDefinitionDecorators"] = (
  node,
) => nodeDecorators(node);
export const tsAbstractMethodDefinitionKey: O["tsAbstractMethodDefinitionKey"] = methodKey;
export const tsAbstractMethodDefinitionValue: O["tsAbstractMethodDefinitionValue"] = (node) => node;
export const tsAbstractMethodDefinitionKind: O["tsAbstractMethodDefinitionKind"] = methodKind;
export const tsAbstractMethodDefinitionComputed: O["tsAbstractMethodDefinitionComputed"] =
  methodComputed;
export const tsAbstractMethodDefinitionStatic: O["tsAbstractMethodDefinitionStatic"] = (node) =>
  has(node, SK.StaticKeyword);
export const tsAbstractMethodDefinitionOverride: O["tsAbstractMethodDefinitionOverride"] = (node) =>
  has(node, SK.OverrideKeyword);
export const tsAbstractMethodDefinitionOptional: O["tsAbstractMethodDefinitionOptional"] =
  methodOptional;
export const tsAbstractMethodDefinitionAccessibility: O["tsAbstractMethodDefinitionAccessibility"] =
  (node) => accessibility(node);

export const createTSAbstractMethodDefinition: O["createTSAbstractMethodDefinition"] = (fields) =>
  methodDeclaration(
    fields.kind,
    propertyName(fields.key, fields.computed),
    fields.value,
    {
      abstract: true,
      accessibility: fields.accessibility,
      decorators: fields.decorators,
      override: fields.override,
      static: fields.static,
    },
    fields.optional,
  ) as ts.MethodDeclaration;

const propertyKey = (
  node: ts.PropertyDeclaration,
): ts.Expression | ts.Identifier | ts.PrivateIdentifier => keyExpression(node.name);
const propertyType = (node: ts.PropertyDeclaration): ts.TypeNode | null => nullable(node.type);
const propertyValue = (node: ts.PropertyDeclaration): ts.Expression | null =>
  nullable(node.initializer);
const propertyComputed = (node: ts.PropertyDeclaration): boolean =>
  ts.isComputedPropertyName(node.name);
const propertyStatic = (node: ts.PropertyDeclaration): boolean => has(node, SK.StaticKeyword);
const propertyDeclare = (node: ts.PropertyDeclaration): boolean => has(node, SK.DeclareKeyword);
const propertyOverride = (node: ts.PropertyDeclaration): boolean => has(node, SK.OverrideKeyword);
const propertyOptional = (node: ts.PropertyDeclaration): boolean =>
  node.questionToken !== undefined;
const propertyDefinite = (node: ts.PropertyDeclaration): boolean =>
  node.exclamationToken !== undefined;
const propertyReadonly = (node: ts.PropertyDeclaration): boolean => has(node, SK.ReadonlyKeyword);

interface PropertyFields {
  readonly decorators: readonly ts.Decorator[];
  readonly key: ts.Node;
  readonly typeAnnotation: ts.TypeNode | null;
  readonly value: ts.Expression | null;
  readonly computed: boolean;
  readonly static: boolean;
  readonly declare: boolean;
  readonly override: boolean;
  readonly optional: boolean;
  readonly definite: boolean;
  readonly readonly: boolean;
  readonly accessibility: "private" | "protected" | "public" | null;
}

const property = (
  fields: PropertyFields,
  abstract: boolean,
  accessor: boolean,
): ts.PropertyDeclaration => {
  let mark: ts.QuestionToken | ts.ExclamationToken | undefined = undefined;
  if (fields.optional) {
    mark = factory.createToken(SK.QuestionToken);
  } else if (fields.definite) {
    mark = factory.createToken(SK.ExclamationToken);
  }
  return factory.createPropertyDeclaration(
    modifiers({
      abstract,
      accessibility: fields.accessibility,
      accessor,
      declare: fields.declare,
      decorators: fields.decorators,
      override: fields.override,
      readonly: fields.readonly,
      static: fields.static,
    }),
    propertyName(fields.key, fields.computed),
    mark,
    fields.typeAnnotation ?? undefined,
    fields.value ?? undefined,
  );
};

export const propertyDefinitionDecorators: O["propertyDefinitionDecorators"] = (node) =>
  nodeDecorators(node);
export const propertyDefinitionKey: O["propertyDefinitionKey"] = propertyKey;
export const propertyDefinitionTypeAnnotation: O["propertyDefinitionTypeAnnotation"] = propertyType;
export const propertyDefinitionValue: O["propertyDefinitionValue"] = propertyValue;
export const propertyDefinitionComputed: O["propertyDefinitionComputed"] = propertyComputed;
export const propertyDefinitionStatic: O["propertyDefinitionStatic"] = propertyStatic;
export const propertyDefinitionDeclare: O["propertyDefinitionDeclare"] = propertyDeclare;
export const propertyDefinitionOverride: O["propertyDefinitionOverride"] = propertyOverride;
export const propertyDefinitionOptional: O["propertyDefinitionOptional"] = propertyOptional;
export const propertyDefinitionDefinite: O["propertyDefinitionDefinite"] = propertyDefinite;
export const propertyDefinitionReadonly: O["propertyDefinitionReadonly"] = propertyReadonly;
export const propertyDefinitionAccessibility: O["propertyDefinitionAccessibility"] = (node) =>
  accessibility(node);
export const createPropertyDefinition: O["createPropertyDefinition"] = (fields) =>
  property(fields, false, false);

export const tsAbstractPropertyDefinitionDecorators: O["tsAbstractPropertyDefinitionDecorators"] = (
  node,
) => nodeDecorators(node);
export const tsAbstractPropertyDefinitionKey: O["tsAbstractPropertyDefinitionKey"] = propertyKey;
export const tsAbstractPropertyDefinitionTypeAnnotation: O["tsAbstractPropertyDefinitionTypeAnnotation"] =
  propertyType;
export const tsAbstractPropertyDefinitionValue: O["tsAbstractPropertyDefinitionValue"] =
  propertyValue;
export const tsAbstractPropertyDefinitionComputed: O["tsAbstractPropertyDefinitionComputed"] =
  propertyComputed;
export const tsAbstractPropertyDefinitionStatic: O["tsAbstractPropertyDefinitionStatic"] =
  propertyStatic;
export const tsAbstractPropertyDefinitionDeclare: O["tsAbstractPropertyDefinitionDeclare"] =
  propertyDeclare;
export const tsAbstractPropertyDefinitionOverride: O["tsAbstractPropertyDefinitionOverride"] =
  propertyOverride;
export const tsAbstractPropertyDefinitionOptional: O["tsAbstractPropertyDefinitionOptional"] =
  propertyOptional;
export const tsAbstractPropertyDefinitionDefinite: O["tsAbstractPropertyDefinitionDefinite"] =
  propertyDefinite;
export const tsAbstractPropertyDefinitionReadonly: O["tsAbstractPropertyDefinitionReadonly"] =
  propertyReadonly;
export const tsAbstractPropertyDefinitionAccessibility: O["tsAbstractPropertyDefinitionAccessibility"] =
  (node) => accessibility(node);
export const createTSAbstractPropertyDefinition: O["createTSAbstractPropertyDefinition"] = (
  fields,
) => property(fields, true, false);

export const privateIdentifierName: O["privateIdentifierName"] = (node) => ts.idText(node).slice(1);

export const createPrivateIdentifier: O["createPrivateIdentifier"] = ({ name }) =>
  factory.createPrivateIdentifier(`#${name}`);

export const staticBlockBody: O["staticBlockBody"] = (node) => node.body.statements;

export const createStaticBlock: O["createStaticBlock"] = ({ body }) =>
  factory.createClassStaticBlockDeclaration(factory.createBlock(body, true));

export const accessorPropertyDecorators: O["accessorPropertyDecorators"] = (node) =>
  nodeDecorators(node);
export const accessorPropertyKey: O["accessorPropertyKey"] = propertyKey;
export const accessorPropertyTypeAnnotation: O["accessorPropertyTypeAnnotation"] = propertyType;
export const accessorPropertyValue: O["accessorPropertyValue"] = propertyValue;
export const accessorPropertyComputed: O["accessorPropertyComputed"] = propertyComputed;
export const accessorPropertyStatic: O["accessorPropertyStatic"] = propertyStatic;
export const accessorPropertyOverride: O["accessorPropertyOverride"] = propertyOverride;
export const accessorPropertyDefinite: O["accessorPropertyDefinite"] = propertyDefinite;
export const accessorPropertyAccessibility: O["accessorPropertyAccessibility"] = (node) =>
  accessibility(node);
export const accessorPropertyDeclare: O["accessorPropertyDeclare"] = () => false;
export const accessorPropertyOptional: O["accessorPropertyOptional"] = () => false;
export const accessorPropertyReadonly: O["accessorPropertyReadonly"] = () => false;
export const createAccessorProperty: O["createAccessorProperty"] = (fields) =>
  property(fields, false, true);

export const tsAbstractAccessorPropertyDecorators: O["tsAbstractAccessorPropertyDecorators"] = (
  node,
) => nodeDecorators(node);
export const tsAbstractAccessorPropertyKey: O["tsAbstractAccessorPropertyKey"] = propertyKey;
export const tsAbstractAccessorPropertyTypeAnnotation: O["tsAbstractAccessorPropertyTypeAnnotation"] =
  propertyType;
export const tsAbstractAccessorPropertyValue: O["tsAbstractAccessorPropertyValue"] = propertyValue;
export const tsAbstractAccessorPropertyComputed: O["tsAbstractAccessorPropertyComputed"] =
  propertyComputed;
export const tsAbstractAccessorPropertyStatic: O["tsAbstractAccessorPropertyStatic"] =
  propertyStatic;
export const tsAbstractAccessorPropertyOverride: O["tsAbstractAccessorPropertyOverride"] =
  propertyOverride;
export const tsAbstractAccessorPropertyDefinite: O["tsAbstractAccessorPropertyDefinite"] =
  propertyDefinite;
export const tsAbstractAccessorPropertyAccessibility: O["tsAbstractAccessorPropertyAccessibility"] =
  (node) => accessibility(node);
export const tsAbstractAccessorPropertyDeclare: O["tsAbstractAccessorPropertyDeclare"] = () =>
  false;
export const tsAbstractAccessorPropertyOptional: O["tsAbstractAccessorPropertyOptional"] = () =>
  false;
export const tsAbstractAccessorPropertyReadonly: O["tsAbstractAccessorPropertyReadonly"] = () =>
  false;
export const createTSAbstractAccessorProperty: O["createTSAbstractAccessorProperty"] = (fields) =>
  property(fields, true, true);

export const decoratorExpression: O["decoratorExpression"] = (node) => node.expression;

export const createDecorator: O["createDecorator"] = ({ expression }) =>
  factory.createDecorator(expression);

export const importExpressionSource: O["importExpressionSource"] = (node) => {
  const [source] = node.arguments;
  if (source === undefined) {
    throw new UnrepresentableNode();
  }
  return source;
};

export const importExpressionOptions: O["importExpressionOptions"] = (node) =>
  nullable(node.arguments[1]);

export const importExpressionPhase: O["importExpressionPhase"] = (node) => {
  if (ts.isMetaProperty(node.expression)) {
    return "defer";
  }
  return null;
};

export const createImportExpression: O["createImportExpression"] = ({ source, options, phase }) => {
  let callee: ts.Expression = factory.createToken(SK.ImportKeyword) as unknown as ts.Expression;
  if (phase === "defer") {
    callee = factory.createMetaProperty(SK.ImportKeyword, identifier("defer") as ts.Identifier);
  } else if (phase !== null) {
    throw new UnrepresentableNode();
  }
  if (options === null) {
    return factory.createCallExpression(callee, undefined, [source]);
  }
  return factory.createCallExpression(callee, undefined, [source, options]);
};
