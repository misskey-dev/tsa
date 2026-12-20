import { type O, UnrepresentableNode, factory, nullable } from "./common.ts";
import ts from "typescript";
import { typeArguments } from "./bindings.ts";

const SK = ts.SyntaxKind;

export const jsxElementOpeningElement: O["jsxElementOpeningElement"] = (node) => {
  if (ts.isJsxElement(node)) {
    return node.openingElement;
  }
  return node;
};

export const jsxElementChildren: O["jsxElementChildren"] = (node) => {
  if (ts.isJsxElement(node)) {
    return node.children;
  }
  return [];
};

export const jsxElementClosingElement: O["jsxElementClosingElement"] = (node) => {
  if (ts.isJsxElement(node)) {
    return node.closingElement;
  }
  return null;
};

const opening = (node: ts.JsxOpeningElement | ts.JsxSelfClosingElement): ts.JsxOpeningElement => {
  if (ts.isJsxOpeningElement(node)) {
    return node;
  }
  return factory.createJsxOpeningElement(node.tagName, node.typeArguments, node.attributes);
};

export const createJSXElement: O["createJSXElement"] = ({
  openingElement,
  children,
  closingElement,
}) => {
  if (closingElement === null) {
    if (ts.isJsxSelfClosingElement(openingElement)) {
      return openingElement;
    }
    return factory.createJsxSelfClosingElement(
      openingElement.tagName,
      openingElement.typeArguments,
      openingElement.attributes,
    );
  }
  return factory.createJsxElement(opening(openingElement), children, closingElement);
};

export const jsxOpeningElementName: O["jsxOpeningElementName"] = (node) => node.tagName;

export const jsxOpeningElementTypeArguments: O["jsxOpeningElementTypeArguments"] = (node) =>
  nullable(node.typeArguments);

export const jsxOpeningElementAttributes: O["jsxOpeningElementAttributes"] = (node) =>
  node.attributes.properties;

export const jsxOpeningElementSelfClosing: O["jsxOpeningElementSelfClosing"] = (node) =>
  ts.isJsxSelfClosingElement(node);

export const createJSXOpeningElement: O["createJSXOpeningElement"] = ({
  name,
  typeArguments: types,
  attributes,
  selfClosing,
}) => {
  const list = factory.createJsxAttributes(attributes);
  if (selfClosing) {
    return factory.createJsxSelfClosingElement(name, typeArguments(types), list);
  }
  return factory.createJsxOpeningElement(name, typeArguments(types), list);
};

export const jsxClosingElementName: O["jsxClosingElementName"] = (node) => node.tagName;

export const createJSXClosingElement: O["createJSXClosingElement"] = ({ name }) =>
  factory.createJsxClosingElement(name);

export const jsxFragmentOpeningFragment: O["jsxFragmentOpeningFragment"] = (node) =>
  node.openingFragment;

export const jsxFragmentChildren: O["jsxFragmentChildren"] = (node) => node.children;

export const jsxFragmentClosingFragment: O["jsxFragmentClosingFragment"] = (node) =>
  node.closingFragment;

export const createJSXFragment: O["createJSXFragment"] = ({
  openingFragment,
  children,
  closingFragment,
}) => factory.createJsxFragment(openingFragment, children, closingFragment);

export const createJSXOpeningFragment: O["createJSXOpeningFragment"] = () =>
  factory.createJsxOpeningFragment();

export const createJSXClosingFragment: O["createJSXClosingFragment"] = () =>
  factory.createJsxJsxClosingFragment();

export const jsxNamespacedNameNamespace: O["jsxNamespacedNameNamespace"] = (node) => node.namespace;

export const jsxNamespacedNameName: O["jsxNamespacedNameName"] = (node) => node.name;

const plainName = (node: ts.Identifier | ts.ThisExpression): ts.Identifier => {
  if (ts.isIdentifier(node)) {
    return node;
  }
  return factory.createIdentifier("this");
};

export const createJSXNamespacedName: O["createJSXNamespacedName"] = ({ namespace, name }) =>
  factory.createJsxNamespacedName(plainName(namespace), plainName(name));

export const jsxMemberExpressionObject: O["jsxMemberExpressionObject"] = (node) =>
  node.expression as ts.JsxTagNameExpression;

export const jsxMemberExpressionProperty: O["jsxMemberExpressionProperty"] = (node) =>
  node.name as ts.Identifier;

export const createJSXMemberExpression: O["createJSXMemberExpression"] = ({ object, property }) =>
  factory.createPropertyAccessExpression(object as ts.Expression, plainName(property));

export const jsxExpressionContainerExpression: O["jsxExpressionContainerExpression"] = (node) =>
  node.expression ?? node;

export const createJSXExpressionContainer: O["createJSXExpressionContainer"] = ({ expression }) => {
  if (ts.isJsxExpression(expression)) {
    return factory.createJsxExpression(undefined, expression.expression);
  }
  return factory.createJsxExpression(undefined, expression);
};

export const createJSXEmptyExpression: O["createJSXEmptyExpression"] = () =>
  factory.createJsxExpression(undefined, undefined);

export const jsxAttributeName: O["jsxAttributeName"] = (node) => node.name;

export const jsxAttributeValue: O["jsxAttributeValue"] = (node) => nullable(node.initializer);

const attributeName = (name: ts.JsxAttributeName | ts.ThisExpression): ts.JsxAttributeName => {
  if (ts.isJsxNamespacedName(name)) {
    return name;
  }
  return plainName(name);
};

export const createJSXAttribute: O["createJSXAttribute"] = ({ name, value }) =>
  factory.createJsxAttribute(attributeName(name), value ?? undefined);

export const jsxSpreadAttributeArgument: O["jsxSpreadAttributeArgument"] = (node) =>
  node.expression;

export const createJSXSpreadAttribute: O["createJSXSpreadAttribute"] = ({ argument }) =>
  factory.createJsxSpreadAttribute(argument);

export const jsxIdentifierName: O["jsxIdentifierName"] = (node) => {
  if (ts.isIdentifier(node)) {
    return ts.idText(node);
  }
  return "this";
};

export const createJSXIdentifier: O["createJSXIdentifier"] = ({ name }) => {
  if (name === "this") {
    return factory.createThis();
  }
  return factory.createIdentifier(name);
};

export const jsxSpreadChildExpression: O["jsxSpreadChildExpression"] = (node) => {
  if (node.expression === undefined) {
    throw new UnrepresentableNode();
  }
  return node.expression;
};

export const createJSXSpreadChild: O["createJSXSpreadChild"] = ({ expression }) =>
  factory.createJsxExpression(factory.createToken(SK.DotDotDotToken), expression);

export const jsxTextValue: O["jsxTextValue"] = (node) => node.text;

export const jsxTextRaw: O["jsxTextRaw"] = (node) => node.text;

export const createJSXText: O["createJSXText"] = ({ value }) => factory.createJsxText(value);
