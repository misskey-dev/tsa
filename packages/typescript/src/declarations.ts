import {
  type O,
  UnrepresentableNode,
  cached,
  factory,
  has,
  keyword,
  modifiers,
  nullable,
  plain,
  token,
} from "./common.ts";
import { bindingIdentifier, parameters, typeArguments, typeParameters } from "./bindings.ts";
import { keyExpression, propertyName, statementList } from "./expressions.ts";
import ts from "typescript";

const SK = ts.SyntaxKind;

export const tsEnumDeclarationId: O["tsEnumDeclarationId"] = (node) => node.name;

export const tsEnumDeclarationBody: O["tsEnumDeclarationBody"] = (node) => node.members;

export const tsEnumDeclarationConst: O["tsEnumDeclarationConst"] = (node) =>
  has(node, SK.ConstKeyword);

export const tsEnumDeclarationDeclare: O["tsEnumDeclarationDeclare"] = (node) =>
  has(node, SK.DeclareKeyword);

export const createTSEnumDeclaration: O["createTSEnumDeclaration"] = (fields) =>
  factory.createEnumDeclaration(
    modifiers({ const: fields.const, declare: fields.declare }),
    bindingIdentifier(fields.id),
    fields.body,
  );

export const tsEnumBodyMembers: O["tsEnumBodyMembers"] = (node) => node;

export const createTSEnumBody: O["createTSEnumBody"] = ({ members }) =>
  factory.createNodeArray(members);

export const tsEnumMemberId: O["tsEnumMemberId"] = (node) =>
  keyExpression(node.name) as ts.Expression | ts.Identifier;

export const tsEnumMemberInitializer: O["tsEnumMemberInitializer"] = (node) =>
  nullable(node.initializer);

export const tsEnumMemberComputed: O["tsEnumMemberComputed"] = (node) =>
  ts.isComputedPropertyName(node.name);

export const createTSEnumMember: O["createTSEnumMember"] = ({ id, initializer, computed }) =>
  factory.createEnumMember(propertyName(id, computed), initializer ?? undefined);

export const tsTypeAliasDeclarationId: O["tsTypeAliasDeclarationId"] = (node) => node.name;

export const tsTypeAliasDeclarationTypeParameters: O["tsTypeAliasDeclarationTypeParameters"] = (
  node,
) => nullable(node.typeParameters);

export const tsTypeAliasDeclarationTypeAnnotation: O["tsTypeAliasDeclarationTypeAnnotation"] = (
  node,
) => node.type;

export const tsTypeAliasDeclarationDeclare: O["tsTypeAliasDeclarationDeclare"] = (node) =>
  has(node, SK.DeclareKeyword);

export const createTSTypeAliasDeclaration: O["createTSTypeAliasDeclaration"] = (fields) =>
  factory.createTypeAliasDeclaration(
    modifiers({ declare: fields.declare }),
    bindingIdentifier(fields.id),
    typeParameters(fields.typeParameters),
    fields.typeAnnotation,
  );

const heritageExpression = (node: ts.ExpressionWithTypeArguments): ts.Expression => node.expression;

const heritageTypeArguments = (
  node: ts.ExpressionWithTypeArguments,
): ts.NodeArray<ts.TypeNode> | null => nullable(node.typeArguments);

export const tsClassImplementsExpression: O["tsClassImplementsExpression"] = (node) =>
  heritageExpression(node) as ts.Identifier | ts.PropertyAccessExpression;

export const tsClassImplementsTypeArguments: O["tsClassImplementsTypeArguments"] =
  heritageTypeArguments;

export const createTSClassImplements: O["createTSClassImplements"] = ({
  expression,
  typeArguments: types,
}) => factory.createExpressionWithTypeArguments(expression, typeArguments(types));

export const tsInterfaceDeclarationId: O["tsInterfaceDeclarationId"] = (node) => node.name;

export const tsInterfaceDeclarationTypeParameters: O["tsInterfaceDeclarationTypeParameters"] = (
  node,
) => nullable(node.typeParameters);

export const tsInterfaceDeclarationExtends: O["tsInterfaceDeclarationExtends"] = (node) =>
  (node.heritageClauses ?? []).flatMap((clause) => {
    if (clause.token === SK.ExtendsKeyword) {
      return clause.types;
    }
    return [];
  });

export const tsInterfaceDeclarationBody: O["tsInterfaceDeclarationBody"] = (node) => node.members;

export const tsInterfaceDeclarationDeclare: O["tsInterfaceDeclarationDeclare"] = (node) =>
  has(node, SK.DeclareKeyword);

const heritage = (
  types: readonly ts.ExpressionWithTypeArguments[],
): ts.HeritageClause[] | undefined => {
  if (types.length === 0) {
    return undefined;
  }
  return [factory.createHeritageClause(SK.ExtendsKeyword, types)];
};

export const createTSInterfaceDeclaration: O["createTSInterfaceDeclaration"] = (fields) =>
  factory.createInterfaceDeclaration(
    modifiers({ declare: fields.declare }),
    bindingIdentifier(fields.id),
    typeParameters(fields.typeParameters),
    heritage(fields.extends),
    fields.body,
  );

export const tsInterfaceBodyBody: O["tsInterfaceBodyBody"] = (node) => node;

export const createTSInterfaceBody: O["createTSInterfaceBody"] = ({ body }) =>
  factory.createNodeArray(body);

const isComputed = (node: { readonly name: ts.PropertyName }): boolean =>
  ts.isComputedPropertyName(node.name);

export const tsPropertySignatureComputed: O["tsPropertySignatureComputed"] = isComputed;

export const tsPropertySignatureOptional: O["tsPropertySignatureOptional"] = (node) =>
  node.questionToken !== undefined;

export const tsPropertySignatureReadonly: O["tsPropertySignatureReadonly"] = (node) =>
  has(node, SK.ReadonlyKeyword);

export const tsPropertySignatureKey: O["tsPropertySignatureKey"] = (node) =>
  keyExpression(node.name);

export const tsPropertySignatureTypeAnnotation: O["tsPropertySignatureTypeAnnotation"] = (node) =>
  nullable(node.type);

export const tsPropertySignatureAccessibility: O["tsPropertySignatureAccessibility"] = () => null;

export const tsPropertySignatureStatic: O["tsPropertySignatureStatic"] = () => false;

export const createTSPropertySignature: O["createTSPropertySignature"] = (fields) =>
  factory.createPropertySignature(
    plain({ readonly: fields.readonly }),
    propertyName(fields.key, fields.computed),
    token(fields.optional, SK.QuestionToken),
    fields.typeAnnotation ?? undefined,
  );

export const tsIndexSignatureParameters: O["tsIndexSignatureParameters"] = (node) =>
  node.parameters;

export const tsIndexSignatureTypeAnnotation: O["tsIndexSignatureTypeAnnotation"] = (node) =>
  node.type;

export const tsIndexSignatureReadonly: O["tsIndexSignatureReadonly"] = (node) =>
  has(node, SK.ReadonlyKeyword);

export const tsIndexSignatureStatic: O["tsIndexSignatureStatic"] = (node) =>
  has(node, SK.StaticKeyword);

export const tsIndexSignatureAccessibility: O["tsIndexSignatureAccessibility"] = () => null;

export const createTSIndexSignature: O["createTSIndexSignature"] = (fields) =>
  factory.createIndexSignature(
    modifiers({ readonly: fields.readonly, static: fields.static }),
    fields.parameters,
    fields.typeAnnotation,
  );

export const tsCallSignatureDeclarationTypeParameters: O["tsCallSignatureDeclarationTypeParameters"] =
  (node) => nullable(node.typeParameters);

export const tsCallSignatureDeclarationParams: O["tsCallSignatureDeclarationParams"] = (node) =>
  node.parameters;

export const tsCallSignatureDeclarationReturnType: O["tsCallSignatureDeclarationReturnType"] = (
  node,
) => nullable(node.type);

export const createTSCallSignatureDeclaration: O["createTSCallSignatureDeclaration"] = (fields) =>
  factory.createCallSignature(
    typeParameters(fields.typeParameters),
    parameters(fields.params),
    fields.returnType ?? undefined,
  );

type MethodSignature = ts.AccessorDeclaration | ts.MethodSignature;

export const tsMethodSignatureKey: O["tsMethodSignatureKey"] = (node: MethodSignature) =>
  keyExpression(node.name);

export const tsMethodSignatureComputed: O["tsMethodSignatureComputed"] = isComputed;

export const tsMethodSignatureOptional: O["tsMethodSignatureOptional"] = (node: MethodSignature) =>
  Reflect.get(node, "questionToken") !== undefined;

export const tsMethodSignatureKind: O["tsMethodSignatureKind"] = (node: MethodSignature) => {
  switch (node.kind) {
    case SK.GetAccessor:
      return "get";
    case SK.SetAccessor:
      return "set";
    default:
      return "method";
  }
};

export const tsMethodSignatureTypeParameters: O["tsMethodSignatureTypeParameters"] = (
  node: MethodSignature,
) => nullable(node.typeParameters);

export const tsMethodSignatureParams: O["tsMethodSignatureParams"] = (node: MethodSignature) =>
  node.parameters;

export const tsMethodSignatureReturnType: O["tsMethodSignatureReturnType"] = (
  node: MethodSignature,
) => nullable(node.type);

export const tsMethodSignatureAccessibility: O["tsMethodSignatureAccessibility"] = () => null;

export const tsMethodSignatureReadonly: O["tsMethodSignatureReadonly"] = () => false;

export const tsMethodSignatureStatic: O["tsMethodSignatureStatic"] = () => false;

export const createTSMethodSignature: O["createTSMethodSignature"] = (fields) => {
  const name = propertyName(fields.key, fields.computed);
  const list = parameters(fields.params);
  const type = fields.returnType ?? undefined;
  switch (fields.kind) {
    case "get":
      return factory.createGetAccessorDeclaration(undefined, name, list, type, undefined);
    case "set":
      return factory.createSetAccessorDeclaration(undefined, name, list, undefined);
    default:
      return factory.createMethodSignature(
        undefined,
        name,
        token(fields.optional, SK.QuestionToken),
        typeParameters(fields.typeParameters),
        list,
        type,
      );
  }
};

export const tsConstructSignatureDeclarationTypeParameters: O["tsConstructSignatureDeclarationTypeParameters"] =
  (node) => nullable(node.typeParameters);

export const tsConstructSignatureDeclarationParams: O["tsConstructSignatureDeclarationParams"] = (
  node,
) => node.parameters;

export const tsConstructSignatureDeclarationReturnType: O["tsConstructSignatureDeclarationReturnType"] =
  (node) => nullable(node.type);

export const createTSConstructSignatureDeclaration: O["createTSConstructSignatureDeclaration"] = (
  fields,
) =>
  factory.createConstructSignature(
    typeParameters(fields.typeParameters),
    parameters(fields.params),
    fields.returnType ?? undefined,
  );

export const tsInterfaceHeritageExpression: O["tsInterfaceHeritageExpression"] = heritageExpression;

export const tsInterfaceHeritageTypeArguments: O["tsInterfaceHeritageTypeArguments"] =
  heritageTypeArguments;

export const createTSInterfaceHeritage: O["createTSInterfaceHeritage"] = ({
  expression,
  typeArguments: types,
}) => factory.createExpressionWithTypeArguments(expression, typeArguments(types));

export const tsTypePredicateParameterName: O["tsTypePredicateParameterName"] = (node) =>
  node.parameterName;

export const tsTypePredicateAsserts: O["tsTypePredicateAsserts"] = (node) =>
  node.assertsModifier !== undefined;

export const tsTypePredicateTypeAnnotation: O["tsTypePredicateTypeAnnotation"] = (node) =>
  nullable(node.type);

export const createTSTypePredicate: O["createTSTypePredicate"] = ({
  parameterName,
  asserts,
  typeAnnotation,
}) =>
  factory.createTypePredicateNode(
    keyword(asserts, SK.AssertsKeyword),
    parameterName,
    typeAnnotation ?? undefined,
  );

const nested = (node: ts.ModuleDeclaration): readonly ts.ModuleDeclaration[] => {
  const found = [node];
  let { body } = node;
  while (body !== undefined && ts.isModuleDeclaration(body)) {
    found.push(body);
    ({ body } = body);
  }
  return found;
};

const dotted = cached<ts.ModuleDeclaration, ts.QualifiedName>();

export const tsModuleDeclarationId: O["tsModuleDeclarationId"] = (node) => {
  const [first, ...rest] = nested(node);
  if (first === undefined || rest.length === 0) {
    return node.name;
  }
  return dotted(
    node,
    () =>
      rest.reduce<ts.EntityName>(
        (left, declaration) => factory.createQualifiedName(left, declaration.name as ts.Identifier),
        first.name as ts.Identifier,
      ) as ts.QualifiedName,
  );
};

export const tsModuleDeclarationBody: O["tsModuleDeclarationBody"] = (node) => {
  const body = nested(node).at(-1)?.body;
  if (body === undefined) {
    return undefined;
  }
  if (ts.isModuleBlock(body)) {
    return body;
  }
  throw new UnrepresentableNode();
};

export const tsModuleDeclarationAttributes: O["tsModuleDeclarationAttributes"] = () => undefined;

const isGlobal = (node: ts.ModuleDeclaration): boolean =>
  (node.flags & ts.NodeFlags.GlobalAugmentation) !== 0;

export const tsModuleDeclarationKind: O["tsModuleDeclarationKind"] = (node) => {
  if (isGlobal(node)) {
    return "global";
  }
  if ((node.flags & ts.NodeFlags.Namespace) === 0) {
    return "module";
  }
  return "namespace";
};

export const tsModuleDeclarationDeclare: O["tsModuleDeclarationDeclare"] = (node) =>
  has(node, SK.DeclareKeyword);

export const tsModuleDeclarationGlobal: O["tsModuleDeclarationGlobal"] = (node) => isGlobal(node);

const names = (id: ts.Node): ts.Identifier[] => {
  if (ts.isQualifiedName(id)) {
    return [...names(id.left), id.right];
  }
  if (ts.isIdentifier(id)) {
    return [id];
  }
  return [bindingIdentifier(id)];
};

const namespaceFlags = (kind: "module" | "namespace"): ts.NodeFlags => {
  if (kind === "namespace") {
    return ts.NodeFlags.Namespace;
  }
  return ts.NodeFlags.None;
};

export const createTSModuleDeclaration: O["createTSModuleDeclaration"] = (fields) => {
  const flags = namespaceFlags(fields.kind);
  const marks = modifiers({ declare: fields.declare });
  if (ts.isStringLiteral(fields.id)) {
    return factory.createModuleDeclaration(marks, fields.id, fields.body, flags);
  }
  const [outer, ...rest] = names(fields.id);
  if (outer === undefined) {
    throw new UnrepresentableNode();
  }
  const body = rest.reduceRight<ts.ModuleBody | undefined>(
    (inside, name) =>
      factory.createModuleDeclaration(
        undefined,
        name,
        inside as ts.NamespaceBody | undefined,
        flags | ts.NodeFlags.NestedNamespace,
      ) as ts.NamespaceDeclaration,
    fields.body,
  );
  return factory.createModuleDeclaration(marks, outer, body, flags);
};

export const createTSGlobalDeclaration: O["createTSGlobalDeclaration"] = (fields) =>
  factory.createModuleDeclaration(
    modifiers({ declare: fields.declare }),
    fields.id,
    fields.body,
    ts.NodeFlags.GlobalAugmentation,
  );

export const tsModuleBlockBody: O["tsModuleBlockBody"] = (node) => node.statements;

export const createTSModuleBlock: O["createTSModuleBlock"] = ({ body }) =>
  factory.createModuleBlock(statementList(body));
