import {
  type O,
  UnrepresentableNode,
  cached,
  factory,
  has,
  nullable,
  plain,
  token,
} from "./common.ts";
import { bindingIdentifier, parameters, typeArguments, typeParameters } from "./bindings.ts";
import { continues, inner, opened } from "./expressions.ts";
import { templateQuasis, templateSpans } from "./literals.ts";
import ts from "typescript";

const SK = ts.SyntaxKind;

export const entityName = (node: ts.Node): ts.EntityName => {
  if (node.kind === SK.ThisKeyword) {
    return factory.createIdentifier("this");
  }
  if (ts.isIdentifier(node) || ts.isQualifiedName(node)) {
    return node;
  }
  throw new UnrepresentableNode();
};

export const tsTypeAnnotationTypeAnnotation: O["tsTypeAnnotationTypeAnnotation"] = (node) => node;

export const createTSTypeAnnotation: O["createTSTypeAnnotation"] = ({ typeAnnotation }) =>
  typeAnnotation;

export const tsLiteralTypeLiteral: O["tsLiteralTypeLiteral"] = (node) => node.literal;

export const createTSLiteralType: O["createTSLiteralType"] = ({ literal }) =>
  factory.createLiteralTypeNode(literal as ts.LiteralTypeNode["literal"]);

export const tsConditionalTypeCheckType: O["tsConditionalTypeCheckType"] = (node) => node.checkType;

export const tsConditionalTypeExtendsType: O["tsConditionalTypeExtendsType"] = (node) =>
  node.extendsType;

export const tsConditionalTypeTrueType: O["tsConditionalTypeTrueType"] = (node) => node.trueType;

export const tsConditionalTypeFalseType: O["tsConditionalTypeFalseType"] = (node) => node.falseType;

export const createTSConditionalType: O["createTSConditionalType"] = ({
  checkType,
  extendsType,
  trueType,
  falseType,
}) => factory.createConditionalTypeNode(checkType, extendsType, trueType, falseType);

export const tsUnionTypeTypes: O["tsUnionTypeTypes"] = (node) => node.types;

export const createTSUnionType: O["createTSUnionType"] = ({ types }) =>
  factory.createUnionTypeNode(types);

export const tsIntersectionTypeTypes: O["tsIntersectionTypeTypes"] = (node) => node.types;

export const createTSIntersectionType: O["createTSIntersectionType"] = ({ types }) =>
  factory.createIntersectionTypeNode(types);

export const tsParenthesizedTypeTypeAnnotation: O["tsParenthesizedTypeTypeAnnotation"] = (node) =>
  node.type;

export const createTSParenthesizedType: O["createTSParenthesizedType"] = ({ typeAnnotation }) =>
  factory.createParenthesizedType(typeAnnotation);

const operators = {
  keyof: SK.KeyOfKeyword,
  readonly: SK.ReadonlyKeyword,
  unique: SK.UniqueKeyword,
} as const;

export const tsTypeOperatorOperator: O["tsTypeOperatorOperator"] = (node) => {
  switch (node.operator) {
    case SK.KeyOfKeyword:
      return "keyof";
    case SK.UniqueKeyword:
      return "unique";
    default:
      return "readonly";
  }
};

export const tsTypeOperatorTypeAnnotation: O["tsTypeOperatorTypeAnnotation"] = (node) => node.type;

export const createTSTypeOperator: O["createTSTypeOperator"] = ({ operator, typeAnnotation }) =>
  factory.createTypeOperatorNode(operators[operator], typeAnnotation);

export const tsArrayTypeElementType: O["tsArrayTypeElementType"] = (node) => node.elementType;

export const createTSArrayType: O["createTSArrayType"] = ({ elementType }) =>
  factory.createArrayTypeNode(elementType);

export const tsIndexedAccessTypeObjectType: O["tsIndexedAccessTypeObjectType"] = (node) =>
  node.objectType;

export const tsIndexedAccessTypeIndexType: O["tsIndexedAccessTypeIndexType"] = (node) =>
  node.indexType;

export const createTSIndexedAccessType: O["createTSIndexedAccessType"] = ({
  objectType,
  indexType,
}) => factory.createIndexedAccessTypeNode(objectType, indexType);

export const tsTupleTypeElementTypes: O["tsTupleTypeElementTypes"] = (node) => node.elements;

export const createTSTupleType: O["createTSTupleType"] = ({ elementTypes }) =>
  factory.createTupleTypeNode(elementTypes);

export const tsNamedTupleMemberLabel: O["tsNamedTupleMemberLabel"] = (node) => node.name;

export const tsNamedTupleMemberElementType: O["tsNamedTupleMemberElementType"] = (node) =>
  node.type;

export const tsNamedTupleMemberOptional: O["tsNamedTupleMemberOptional"] = (node) =>
  node.questionToken !== undefined;

export const createTSNamedTupleMember: O["createTSNamedTupleMember"] = ({
  label,
  elementType,
  optional,
}) =>
  factory.createNamedTupleMember(undefined, label, token(optional, SK.QuestionToken), elementType);

export const tsOptionalTypeTypeAnnotation: O["tsOptionalTypeTypeAnnotation"] = (node) => node.type;

export const createTSOptionalType: O["createTSOptionalType"] = ({ typeAnnotation }) =>
  factory.createOptionalTypeNode(typeAnnotation);

export const tsRestTypeTypeAnnotation: O["tsRestTypeTypeAnnotation"] = (node) => {
  if (ts.isNamedTupleMember(node)) {
    return node;
  }
  return node.type;
};

export const createTSRestType: O["createTSRestType"] = ({ typeAnnotation }) => {
  if (ts.isNamedTupleMember(typeAnnotation) && typeAnnotation.dotDotDotToken === undefined) {
    return factory.createNamedTupleMember(
      factory.createToken(SK.DotDotDotToken),
      typeAnnotation.name,
      typeAnnotation.questionToken,
      typeAnnotation.type,
    );
  }
  return factory.createRestTypeNode(typeAnnotation);
};

export const createTSAnyKeyword: O["createTSAnyKeyword"] = () =>
  factory.createKeywordTypeNode(SK.AnyKeyword);

export const createTSStringKeyword: O["createTSStringKeyword"] = () =>
  factory.createKeywordTypeNode(SK.StringKeyword);

export const createTSBooleanKeyword: O["createTSBooleanKeyword"] = () =>
  factory.createKeywordTypeNode(SK.BooleanKeyword);

export const createTSNumberKeyword: O["createTSNumberKeyword"] = () =>
  factory.createKeywordTypeNode(SK.NumberKeyword);

export const createTSNeverKeyword: O["createTSNeverKeyword"] = () =>
  factory.createKeywordTypeNode(SK.NeverKeyword);

export const createTSIntrinsicKeyword: O["createTSIntrinsicKeyword"] = () =>
  factory.createKeywordTypeNode(SK.IntrinsicKeyword);

export const createTSUnknownKeyword: O["createTSUnknownKeyword"] = () =>
  factory.createKeywordTypeNode(SK.UnknownKeyword);

export const createTSNullKeyword: O["createTSNullKeyword"] = () =>
  factory.createLiteralTypeNode(factory.createNull());

export const createTSUndefinedKeyword: O["createTSUndefinedKeyword"] = () =>
  factory.createKeywordTypeNode(SK.UndefinedKeyword);

export const createTSVoidKeyword: O["createTSVoidKeyword"] = () =>
  factory.createKeywordTypeNode(SK.VoidKeyword);

export const createTSSymbolKeyword: O["createTSSymbolKeyword"] = () =>
  factory.createKeywordTypeNode(SK.SymbolKeyword);

export const createTSThisType: O["createTSThisType"] = () => factory.createThisTypeNode();

export const createTSObjectKeyword: O["createTSObjectKeyword"] = () =>
  factory.createKeywordTypeNode(SK.ObjectKeyword);

export const createTSBigIntKeyword: O["createTSBigIntKeyword"] = () =>
  factory.createKeywordTypeNode(SK.BigIntKeyword);

export const tsTypeReferenceTypeName: O["tsTypeReferenceTypeName"] = (node) => node.typeName;

export const tsTypeReferenceTypeArguments: O["tsTypeReferenceTypeArguments"] = (node) =>
  nullable(node.typeArguments);

export const createTSTypeReference: O["createTSTypeReference"] = ({
  typeName,
  typeArguments: types,
}) => factory.createTypeReferenceNode(entityName(typeName), typeArguments(types));

export const tsQualifiedNameLeft: O["tsQualifiedNameLeft"] = (node) => node.left;

export const tsQualifiedNameRight: O["tsQualifiedNameRight"] = (node) => node.right;

export const createTSQualifiedName: O["createTSQualifiedName"] = ({ left, right }) =>
  factory.createQualifiedName(entityName(left), right);

export const createTSImportTypeQualifiedName: O["createTSImportTypeQualifiedName"] = ({
  left,
  right,
}) => factory.createQualifiedName(entityName(left), right);

export const tsTypeParameterInstantiationParams: O["tsTypeParameterInstantiationParams"] = (node) =>
  node;

export const createTSTypeParameterInstantiation: O["createTSTypeParameterInstantiation"] = ({
  params,
}) => factory.createNodeArray(params);

export const tsTypeParameterName: O["tsTypeParameterName"] = (node) => node.name;

export const tsTypeParameterConstraint: O["tsTypeParameterConstraint"] = (node) =>
  nullable(node.constraint);

export const tsTypeParameterDefault: O["tsTypeParameterDefault"] = (node) => nullable(node.default);

export const tsTypeParameterIn: O["tsTypeParameterIn"] = (node) => has(node, SK.InKeyword);

export const tsTypeParameterOut: O["tsTypeParameterOut"] = (node) => has(node, SK.OutKeyword);

export const tsTypeParameterConst: O["tsTypeParameterConst"] = (node) => has(node, SK.ConstKeyword);

export const createTSTypeParameter: O["createTSTypeParameter"] = (fields) =>
  factory.createTypeParameterDeclaration(
    plain({ const: fields.const, in: fields.in, out: fields.out }),
    bindingIdentifier(fields.name),
    fields.constraint ?? undefined,
    fields.default ?? undefined,
  );

export const tsTypeParameterDeclarationParams: O["tsTypeParameterDeclarationParams"] = (node) =>
  node;

export const createTSTypeParameterDeclaration: O["createTSTypeParameterDeclaration"] = ({
  params,
}) => factory.createNodeArray(params);

export const tsTypeLiteralMembers: O["tsTypeLiteralMembers"] = (node) => node.members;

export const createTSTypeLiteral: O["createTSTypeLiteral"] = ({ members }) =>
  factory.createTypeLiteralNode(members);

export const tsInferTypeTypeParameter: O["tsInferTypeTypeParameter"] = (node) => node.typeParameter;

export const createTSInferType: O["createTSInferType"] = ({ typeParameter }) =>
  factory.createInferTypeNode(typeParameter);

export const tsTypeQueryExprName: O["tsTypeQueryExprName"] = (node) => {
  if (ts.isImportTypeNode(node)) {
    return node;
  }
  return node.exprName;
};

export const tsTypeQueryTypeArguments: O["tsTypeQueryTypeArguments"] = (node) => {
  if (ts.isImportTypeNode(node)) {
    return null;
  }
  return nullable(node.typeArguments);
};

export const createTSTypeQuery: O["createTSTypeQuery"] = ({ exprName, typeArguments: types }) => {
  if (ts.isImportTypeNode(exprName)) {
    if (types !== null) {
      throw new UnrepresentableNode();
    }
    return factory.createImportTypeNode(
      exprName.argument,
      exprName.attributes,
      exprName.qualifier,
      exprName.typeArguments,
      true,
    );
  }
  return factory.createTypeQueryNode(entityName(exprName), typeArguments(types));
};

const importSource = (node: ts.ImportTypeNode): ts.StringLiteral => {
  const { argument } = node;
  if (ts.isLiteralTypeNode(argument) && ts.isStringLiteral(argument.literal)) {
    return argument.literal;
  }
  throw new UnrepresentableNode();
};

const options = cached<ts.ImportAttributes, ts.ObjectLiteralExpression>();

const optionKey = (attributes: ts.ImportAttributes): string => {
  if (attributes.token === SK.AssertKeyword) {
    return "assert";
  }
  return "with";
};

const importOptions = (attributes: ts.ImportAttributes): ts.ObjectLiteralExpression =>
  options(attributes, () =>
    factory.createObjectLiteralExpression([
      factory.createPropertyAssignment(
        optionKey(attributes),
        factory.createObjectLiteralExpression(
          attributes.elements.map((element) =>
            factory.createPropertyAssignment(element.name, element.value),
          ),
        ),
      ),
    ]),
  );

const keyText = (name: ts.PropertyName): string | undefined => {
  if (ts.isIdentifier(name) || ts.isStringLiteral(name)) {
    return name.text;
  }
  return undefined;
};

const attribute = (property: ts.ObjectLiteralElementLike): ts.ImportAttribute => {
  if (
    !ts.isPropertyAssignment(property) ||
    !(ts.isIdentifier(property.name) || ts.isStringLiteral(property.name))
  ) {
    throw new UnrepresentableNode();
  }
  return factory.createImportAttribute(property.name, property.initializer);
};

const typeImportAttributes = (
  value: ts.ObjectLiteralExpression | null,
): ts.ImportAttributes | undefined => {
  if (value === null) {
    return undefined;
  }
  const [property, ...rest] = value.properties;
  if (
    property === undefined ||
    rest.length > 0 ||
    !ts.isPropertyAssignment(property) ||
    keyText(property.name) !== "with" ||
    !ts.isObjectLiteralExpression(property.initializer)
  ) {
    throw new UnrepresentableNode();
  }
  return factory.createImportAttributes(
    factory.createNodeArray(property.initializer.properties.map((item) => attribute(item))),
  );
};

export const tsImportTypeSource: O["tsImportTypeSource"] = (node) => importSource(node);

export const tsImportTypeOptions: O["tsImportTypeOptions"] = (node) => {
  if (node.attributes === undefined) {
    return null;
  }
  return importOptions(node.attributes);
};

export const tsImportTypeQualifier: O["tsImportTypeQualifier"] = (node) => nullable(node.qualifier);

export const tsImportTypeTypeArguments: O["tsImportTypeTypeArguments"] = (node) =>
  nullable(node.typeArguments);

export const createTSImportType: O["createTSImportType"] = ({
  source,
  options: value,
  qualifier,
  typeArguments: types,
}) =>
  factory.createImportTypeNode(
    factory.createLiteralTypeNode(source),
    typeImportAttributes(value),
    qualifier ?? undefined,
    typeArguments(types),
    false,
  );

export const tsFunctionTypeTypeParameters: O["tsFunctionTypeTypeParameters"] = (node) =>
  nullable(node.typeParameters);

export const tsFunctionTypeParams: O["tsFunctionTypeParams"] = (node) => node.parameters;

export const tsFunctionTypeReturnType: O["tsFunctionTypeReturnType"] = (node) => node.type;

export const createTSFunctionType: O["createTSFunctionType"] = (fields) =>
  factory.createFunctionTypeNode(
    typeParameters(fields.typeParameters),
    parameters(fields.params),
    fields.returnType,
  );

export const tsConstructorTypeAbstract: O["tsConstructorTypeAbstract"] = (node) =>
  has(node, SK.AbstractKeyword);

export const tsConstructorTypeTypeParameters: O["tsConstructorTypeTypeParameters"] = (node) =>
  nullable(node.typeParameters);

export const tsConstructorTypeParams: O["tsConstructorTypeParams"] = (node) => node.parameters;

export const tsConstructorTypeReturnType: O["tsConstructorTypeReturnType"] = (node) => node.type;

export const createTSConstructorType: O["createTSConstructorType"] = (fields) =>
  factory.createConstructorTypeNode(
    plain({ abstract: fields.abstract }),
    typeParameters(fields.typeParameters),
    parameters(fields.params),
    fields.returnType,
  );

export const tsMappedTypeKey: O["tsMappedTypeKey"] = (node) => node.typeParameter.name;

export const tsMappedTypeConstraint: O["tsMappedTypeConstraint"] = (node) => {
  const { constraint } = node.typeParameter;
  if (constraint === undefined) {
    throw new UnrepresentableNode();
  }
  return constraint;
};

export const tsMappedTypeNameType: O["tsMappedTypeNameType"] = (node) => nullable(node.nameType);

export const tsMappedTypeTypeAnnotation: O["tsMappedTypeTypeAnnotation"] = (node) =>
  nullable(node.type);

const modifierValue = (found: ts.Node | undefined): "+" | "-" | true | null => {
  switch (found?.kind) {
    case undefined:
      return null;
    case SK.PlusToken:
      return "+";
    case SK.MinusToken:
      return "-";
    default:
      return true;
  }
};

export const tsMappedTypeOptional: O["tsMappedTypeOptional"] = (node) =>
  modifierValue(node.questionToken) ?? false;

export const tsMappedTypeReadonly: O["tsMappedTypeReadonly"] = (node) =>
  modifierValue(node.readonlyToken);

const signToken = (value: "+" | "-" | boolean | null): ts.MinusToken | ts.PlusToken | undefined => {
  switch (value) {
    case "+":
      return factory.createToken(SK.PlusToken);
    case "-":
      return factory.createToken(SK.MinusToken);
    default:
      return undefined;
  }
};

const readonlyToken = (
  value: "+" | "-" | true | null,
): ts.MinusToken | ts.PlusToken | ts.ReadonlyKeyword | undefined => {
  if (value === true) {
    return factory.createToken(SK.ReadonlyKeyword);
  }
  return signToken(value);
};

const questionToken = (
  value: "+" | "-" | boolean,
): ts.MinusToken | ts.PlusToken | ts.QuestionToken | undefined => {
  if (value === true) {
    return factory.createToken(SK.QuestionToken);
  }
  return signToken(value);
};

export const createTSMappedType: O["createTSMappedType"] = (fields) =>
  factory.createMappedTypeNode(
    readonlyToken(fields.readonly),
    factory.createTypeParameterDeclaration(
      undefined,
      bindingIdentifier(fields.key),
      fields.constraint,
    ),
    fields.nameType ?? undefined,
    questionToken(fields.optional),
    fields.typeAnnotation ?? undefined,
    undefined,
  );

export const tsTemplateLiteralTypeQuasis: O["tsTemplateLiteralTypeQuasis"] = (node) =>
  templateQuasis(node.head, node.templateSpans);

export const tsTemplateLiteralTypeTypes: O["tsTemplateLiteralTypeTypes"] = (node) =>
  node.templateSpans.map((span) => span.type);

export const createTSTemplateLiteralType: O["createTSTemplateLiteralType"] = ({
  quasis,
  types,
}) => {
  const { head, spans } = templateSpans(quasis, types, (type, literal) =>
    factory.createTemplateLiteralTypeSpan(type, literal),
  );
  return factory.createTemplateLiteralType(head, spans as ts.TemplateLiteralTypeSpan[]);
};

export const tsAsExpressionExpression: O["tsAsExpressionExpression"] = (node) => node.expression;

export const tsAsExpressionTypeAnnotation: O["tsAsExpressionTypeAnnotation"] = (node) => node.type;

export const createTSAsExpression: O["createTSAsExpression"] = ({ expression, typeAnnotation }) =>
  factory.createAsExpression(expression, typeAnnotation);

export const tsSatisfiesExpressionExpression: O["tsSatisfiesExpressionExpression"] = (node) =>
  node.expression;

export const tsSatisfiesExpressionTypeAnnotation: O["tsSatisfiesExpressionTypeAnnotation"] = (
  node,
) => node.type;

export const createTSSatisfiesExpression: O["createTSSatisfiesExpression"] = ({
  expression,
  typeAnnotation,
}) => factory.createSatisfiesExpression(expression, typeAnnotation);

export const tsTypeAssertionTypeAnnotation: O["tsTypeAssertionTypeAnnotation"] = (node) =>
  node.type;

export const tsTypeAssertionExpression: O["tsTypeAssertionExpression"] = (node) => node.expression;

export const createTSTypeAssertion: O["createTSTypeAssertion"] = ({ typeAnnotation, expression }) =>
  factory.createTypeAssertion(typeAnnotation, expression);

export const tsNonNullExpressionExpression: O["tsNonNullExpressionExpression"] = (node) =>
  inner(node, node.expression);

export const createTSNonNullExpression: O["createTSNonNullExpression"] = ({ expression }) => {
  if (continues(expression, false)) {
    return opened(factory.createNonNullChain(expression));
  }
  return factory.createNonNullExpression(expression);
};

export const tsInstantiationExpressionExpression: O["tsInstantiationExpressionExpression"] = (
  node,
) => node.expression;

export const tsInstantiationExpressionTypeArguments: O["tsInstantiationExpressionTypeArguments"] = (
  node,
) => node.typeArguments ?? factory.createNodeArray();

export const createTSInstantiationExpression: O["createTSInstantiationExpression"] = ({
  expression,
  typeArguments: types,
}) => factory.createExpressionWithTypeArguments(expression, types);

export const tsjsDocNullableTypeTypeAnnotation: O["tsjsDocNullableTypeTypeAnnotation"] = (node) =>
  node.type;

export const tsjsDocNullableTypePostfix: O["tsjsDocNullableTypePostfix"] = (node) => node.postfix;

export const createJSDocNullableType: O["createJSDocNullableType"] = ({
  typeAnnotation,
  postfix,
}) => factory.createJSDocNullableType(typeAnnotation, postfix);

export const tsjsDocNonNullableTypeTypeAnnotation: O["tsjsDocNonNullableTypeTypeAnnotation"] = (
  node,
) => node.type;

export const tsjsDocNonNullableTypePostfix: O["tsjsDocNonNullableTypePostfix"] = (node) =>
  node.postfix;

export const createJSDocNonNullableType: O["createJSDocNonNullableType"] = ({
  typeAnnotation,
  postfix,
}) => factory.createJSDocNonNullableType(typeAnnotation, postfix);

export const createJSDocUnknownType: O["createJSDocUnknownType"] = () =>
  factory.createJSDocUnknownType();
