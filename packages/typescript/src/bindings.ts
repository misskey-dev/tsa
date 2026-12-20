import {
  UnrepresentableNode,
  cached,
  factory,
  modifiers,
  nodeDecorators,
  nodes,
  token,
} from "./common.ts";
import { isParameterProperty } from "./kinds.ts";
import ts from "typescript";

export interface Parts {
  readonly name: ts.BindingName;
  readonly decorators: readonly ts.Decorator[];
  readonly question: boolean;
  readonly type: ts.TypeNode | undefined;
  readonly initializer: ts.Expression | undefined;
}

const ownDecorators = (node: ts.ParameterDeclaration): readonly ts.Decorator[] => {
  if (isParameterProperty(node)) {
    return [];
  }
  return nodeDecorators(node);
};

export const bindingParts = (node: ts.Node): Parts => {
  if (ts.isParameter(node)) {
    return {
      decorators: ownDecorators(node),
      initializer: node.initializer,
      name: node.name,
      question: node.questionToken !== undefined,
      type: node.type,
    };
  }
  if (ts.isVariableDeclaration(node)) {
    return {
      decorators: [],
      initializer: undefined,
      name: node.name,
      question: false,
      type: node.type,
    };
  }
  if (ts.isBindingElement(node)) {
    return {
      decorators: [],
      initializer: node.initializer,
      name: node.name,
      question: false,
      type: undefined,
    };
  }
  if (ts.isIdentifier(node) || ts.isObjectBindingPattern(node) || ts.isArrayBindingPattern(node)) {
    return { decorators: [], initializer: undefined, name: node, question: false, type: undefined };
  }
  throw new UnrepresentableNode();
};

export const carrier = (parts: Parts): ts.BindingName | ts.ParameterDeclaration => {
  if (
    parts.decorators.length === 0 &&
    !parts.question &&
    parts.type === undefined &&
    parts.initializer === undefined
  ) {
    return parts.name;
  }
  return factory.createParameterDeclaration(
    modifiers({ decorators: parts.decorators }),
    undefined,
    parts.name,
    token(parts.question, ts.SyntaxKind.QuestionToken),
    parts.type,
    parts.initializer,
  );
};

export const bindingIdentifier = (id: ts.Node): ts.Identifier => {
  const { name } = bindingParts(id);
  if (!ts.isIdentifier(name)) {
    throw new UnrepresentableNode();
  }
  return name;
};

const lefts = cached<ts.Node, ts.BindingName | ts.ParameterDeclaration>();

export const bindingTarget = (
  node: ts.ParameterDeclaration | ts.BindingElement,
): ts.BindingName | ts.ParameterDeclaration =>
  lefts(node, () => {
    const parts = bindingParts(node);
    return carrier({ ...parts, decorators: [], initializer: undefined, question: false });
  });

export const asParameter = (node: ts.Node): ts.ParameterDeclaration => {
  if (ts.isParameter(node)) {
    return node;
  }
  const parts = bindingParts(node);
  return factory.createParameterDeclaration(
    modifiers({ decorators: parts.decorators }),
    undefined,
    parts.name,
    token(parts.question, ts.SyntaxKind.QuestionToken),
    parts.type,
    parts.initializer,
  );
};

export const asBindingElement = (
  node: ts.Node,
  propertyName?: ts.PropertyName,
): ts.BindingElement => {
  if (ts.isBindingElement(node) && propertyName === undefined) {
    return node;
  }
  if (ts.isBindingElement(node) && node.dotDotDotToken !== undefined) {
    return factory.createBindingElement(node.dotDotDotToken, undefined, node.name, undefined);
  }
  const parts = bindingParts(node);
  return factory.createBindingElement(undefined, propertyName, parts.name, parts.initializer);
};

export const asVariable = (
  id: ts.Node,
  initializer: ts.Expression | undefined,
  definite: boolean,
): ts.VariableDeclaration => {
  const parts = bindingParts(id);
  return factory.createVariableDeclaration(
    parts.name,
    token(definite, ts.SyntaxKind.ExclamationToken),
    parts.type,
    initializer,
  );
};

export const parameters = (items: readonly ts.Node[]): ts.NodeArray<ts.ParameterDeclaration> =>
  factory.createNodeArray(items.map((item) => asParameter(item)));

export const typeParameters = (
  value: readonly ts.TypeParameterDeclaration[] | null,
): ts.NodeArray<ts.TypeParameterDeclaration> | undefined => nodes(value ?? undefined);

export const typeArguments = (
  value: readonly ts.TypeNode[] | null,
): ts.NodeArray<ts.TypeNode> | undefined => nodes(value ?? undefined);
