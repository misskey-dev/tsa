import { UnsupportedForm, declarationName } from "./unsupported.ts";
import {
  type Widening,
  backReference,
  jsOnly,
  omittedWhenAbsent,
  positions,
  tag,
  widenings,
} from "./rules.ts";
import ts from "typescript";

const f = ts.factory;

type Property = ts.PropertySignature & { readonly name: ts.Identifier; readonly type: ts.TypeNode };

interface Pending {
  readonly widenings: Set<Widening>;
  readonly omitted: Set<string>;
  readonly skipped: Set<string>;
}

const widened = (type: ts.TypeNode, member: Property, pending: Set<Widening>): ts.TypeNode => {
  let result = type;
  for (const widening of pending) {
    if (widening.field === member.name.text) {
      if (!widening.accepts(member.type)) {
        throw new UnsupportedForm(declarationName(member));
      }
      result = widening.widen(result);
      pending.delete(widening);
    }
  }
  return result;
};

const copiedLiteral = (literal: ts.LiteralTypeNode["literal"]): ts.LiteralTypeNode["literal"] => {
  switch (literal.kind) {
    case ts.SyntaxKind.StringLiteral:
      return f.createStringLiteral(literal.text);
    case ts.SyntaxKind.NumericLiteral:
      return f.createNumericLiteral(literal.text);
    case ts.SyntaxKind.TrueKeyword:
      return f.createTrue();
    case ts.SyntaxKind.FalseKeyword:
      return f.createFalse();
    case ts.SyntaxKind.NullKeyword:
      return f.createNull();
    default:
      throw new UnsupportedForm(declarationName(literal));
  }
};

const placements = (name: string, context: string | undefined): readonly string[] | undefined => {
  if (context === undefined) {
    return undefined;
  }
  return positions.get(name)!.get(context);
};

const memberContext = (owner: string | undefined, name: string): string | undefined => {
  if (owner === undefined) {
    return undefined;
  }
  return `${owner}.${name}`;
};

const questionToken = (optional: boolean): ts.QuestionToken | undefined => {
  if (optional) {
    return f.createToken(ts.SyntaxKind.QuestionToken);
  }
  return undefined;
};

const pendingRules = (owner: string | undefined): Pending => {
  if (owner === undefined) {
    return { omitted: new Set(), skipped: new Set(), widenings: new Set() };
  }
  return {
    omitted: new Set(omittedWhenAbsent.get(owner)),
    skipped: new Set(jsOnly.get(owner)),
    widenings: new Set(widenings.get(owner)),
  };
};

export class Copier {
  readonly #dropped: ReadonlySet<string>;
  readonly #splits: ReadonlyMap<string, readonly string[]>;
  readonly #unplaced = new Set(
    [...positions].flatMap(([name, contexts]) =>
      [...contexts.keys()].map((context) => `${name} ${context}`),
    ),
  );

  constructor(dropped: ReadonlySet<string>, splits: ReadonlyMap<string, readonly string[]>) {
    this.#dropped = dropped;
    this.#splits = splits;
  }

  get unplaced(): ReadonlySet<string> {
    return this.#unplaced;
  }

  #placed(type: ts.TypeReferenceNode, context: string | undefined): ts.TypeNode[] | undefined {
    if (!ts.isIdentifier(type.typeName)) {
      return undefined;
    }
    const name = type.typeName.text;
    const values = this.#splits.get(name);
    if (values === undefined) {
      return undefined;
    }
    const placed = placements(name, context);
    if (placed === undefined || type.typeArguments) {
      throw new UnsupportedForm(context ?? name);
    }
    this.#unplaced.delete(`${name} ${context}`);
    return values
      .filter((value) => placed.includes(value))
      .map((value) => f.createTypeReferenceNode(value));
  }

  #reference(type: ts.TypeReferenceNode, context: string | undefined): ts.TypeNode {
    const placed = this.#placed(type, context);
    if (placed !== undefined) {
      if (placed.length === 1) {
        return placed[0];
      }
      return f.createUnionTypeNode(placed);
    }
    if (!ts.isIdentifier(type.typeName)) {
      throw new UnsupportedForm(declarationName(type));
    }
    const name = type.typeName.text;
    if (this.#dropped.has(name)) {
      throw new UnsupportedForm(declarationName(type));
    }
    return f.createTypeReferenceNode(
      name,
      type.typeArguments?.map((argument) => this.type(argument, context)),
    );
  }

  #element(element: ts.TypeNode, context: string | undefined): ts.TypeNode {
    if (
      ts.isNamedTupleMember(element) ||
      ts.isOptionalTypeNode(element) ||
      ts.isRestTypeNode(element)
    ) {
      throw new UnsupportedForm(declarationName(element));
    }
    return this.type(element, context);
  }

  type(type: ts.TypeNode, context: string | undefined): ts.TypeNode {
    if (
      type.kind === ts.SyntaxKind.StringKeyword ||
      type.kind === ts.SyntaxKind.NumberKeyword ||
      type.kind === ts.SyntaxKind.BooleanKeyword ||
      type.kind === ts.SyntaxKind.BigIntKeyword
    ) {
      return f.createKeywordTypeNode(type.kind);
    }
    if (ts.isLiteralTypeNode(type)) {
      return f.createLiteralTypeNode(copiedLiteral(type.literal));
    }
    if (ts.isTypeReferenceNode(type)) {
      return this.#reference(type, context);
    }
    if (ts.isUnionTypeNode(type)) {
      return f.createUnionTypeNode(
        type.types.flatMap((member) => {
          if (ts.isTypeReferenceNode(member)) {
            const placed = this.#placed(member, context);
            if (placed !== undefined) {
              return placed;
            }
          }
          return [this.type(member, context)];
        }),
      );
    }
    if (ts.isIntersectionTypeNode(type)) {
      return f.createIntersectionTypeNode(type.types.map((member) => this.type(member, context)));
    }
    if (ts.isArrayTypeNode(type)) {
      return f.createArrayTypeNode(this.type(type.elementType, context));
    }
    if (ts.isTupleTypeNode(type)) {
      return f.createTupleTypeNode(type.elements.map((element) => this.#element(element, context)));
    }
    if (ts.isTypeLiteralNode(type)) {
      return f.createTypeLiteralNode(this.members(type.members));
    }
    throw new UnsupportedForm(declarationName(type));
  }

  #propertyType(
    property: Property,
    owner: string | undefined,
    value: string | undefined,
  ): ts.TypeNode {
    const name = property.name.text;
    if (value !== undefined && name === tag) {
      return f.createLiteralTypeNode(f.createStringLiteral(value));
    }
    return this.type(property.type, memberContext(owner, name));
  }

  #member(
    member: ts.TypeElement,
    owner: string | undefined,
    value: string | undefined,
    pending: Pending,
  ): ts.TypeElement | undefined {
    if (
      !ts.isPropertySignature(member) ||
      member.modifiers ||
      !ts.isIdentifier(member.name) ||
      !member.type
    ) {
      throw new UnsupportedForm(declarationName(member));
    }
    const property = member as Property;
    const name = property.name.text;
    if (name === backReference) {
      return;
    }
    if (pending.skipped.delete(name)) {
      if (!property.questionToken) {
        throw new UnsupportedForm(declarationName(property));
      }
      return;
    }
    if (
      value === undefined &&
      name === tag &&
      (!ts.isLiteralTypeNode(property.type) || !ts.isStringLiteral(property.type.literal))
    ) {
      throw new UnsupportedForm(declarationName(property));
    }
    const copied = this.#propertyType(property, owner, value);
    const type = widened(copied, property, pending.widenings);
    const optional = pending.omitted.delete(name);
    if (optional && !property.questionToken) {
      throw new UnsupportedForm(declarationName(property));
    }
    return f.createPropertySignature(undefined, name, questionToken(optional), type);
  }

  members(members: ts.NodeArray<ts.TypeElement>, owner?: string, value?: string): ts.TypeElement[] {
    const pending = pendingRules(owner);
    const copied: ts.TypeElement[] = [];
    for (const member of members) {
      const property = this.#member(member, owner, value, pending);
      if (property !== undefined) {
        copied.push(property);
      }
    }
    if (
      owner !== undefined &&
      (pending.widenings.size > 0 || pending.omitted.size > 0 || pending.skipped.size > 0)
    ) {
      throw new UnsupportedForm(owner);
    }
    return copied;
  }
}
