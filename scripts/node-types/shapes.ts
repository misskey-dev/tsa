import { Defect } from "../../packages/runtime/src/error.ts";
import { UnsupportedForm } from "./unsupported.ts";
import { tag } from "./rules.ts";
import ts from "typescript";

export interface Shape {
  readonly nodes: Set<string>;
  readonly values: Set<string | number | boolean>;
  readonly kinds: Set<string>;
}

export const emptyShape = (): Shape => ({ kinds: new Set(), nodes: new Set(), values: new Set() });

export const merge = (into: Shape, from: Shape): void => {
  for (const node of from.nodes) {
    into.nodes.add(node);
  }
  for (const value of from.values) {
    into.values.add(value);
  }
  for (const kind of from.kinds) {
    into.kinds.add(kind);
  }
};

interface Context {
  readonly owner: string;
  readonly expand: boolean;
  readonly seen: ReadonlySet<string>;
  readonly member: boolean;
}

const keywordKinds: ReadonlyMap<ts.SyntaxKind, string> = new Map([
  [ts.SyntaxKind.StringKeyword, "string"],
  [ts.SyntaxKind.NumberKeyword, "number"],
  [ts.SyntaxKind.BooleanKeyword, "boolean"],
  [ts.SyntaxKind.BigIntKeyword, "bigint"],
  [ts.SyntaxKind.SymbolKeyword, "symbol"],
]);

const addLiteral = (literal: ts.LiteralTypeNode["literal"], shape: Shape, owner: string): void => {
  if (literal.kind === ts.SyntaxKind.NullKeyword) {
    shape.kinds.add("null");
  } else if (literal.kind === ts.SyntaxKind.TrueKeyword) {
    shape.values.add(true);
  } else if (literal.kind === ts.SyntaxKind.FalseKeyword) {
    shape.values.add(false);
  } else if (ts.isStringLiteral(literal)) {
    shape.values.add(literal.text);
  } else if (ts.isNumericLiteral(literal)) {
    shape.values.add(Number(literal.text));
  } else {
    throw new UnsupportedForm(owner);
  }
};

const declaredTag = (statement: ts.InterfaceDeclaration): string | undefined => {
  const member = statement.members.find(
    (candidate) =>
      ts.isPropertySignature(candidate) &&
      ts.isIdentifier(candidate.name) &&
      candidate.name.text === tag,
  );
  if (member === undefined) {
    return undefined;
  }
  if (
    !ts.isPropertySignature(member) ||
    !member.type ||
    !ts.isLiteralTypeNode(member.type) ||
    !ts.isStringLiteral(member.type.literal)
  ) {
    throw new UnsupportedForm(statement.name.text);
  }
  return member.type.literal.text;
};

export class Shapes {
  readonly #overlays = new Map<string, Map<string, Shape>>();
  readonly #interfaces = new Map<string, ts.InterfaceDeclaration>();
  readonly #aliases = new Map<string, ts.TypeAliasDeclaration>();
  readonly #tags = new Map<string, string>();

  constructor(statements: readonly ts.Statement[]) {
    for (const statement of statements) {
      if (ts.isInterfaceDeclaration(statement)) {
        this.#interfaces.set(statement.name.text, statement);
        const value = declaredTag(statement);
        if (value !== undefined) {
          this.#tags.set(statement.name.text, value);
        }
      } else if (ts.isTypeAliasDeclaration(statement)) {
        this.#aliases.set(statement.name.text, statement);
      }
    }
  }

  get tags(): ReadonlyMap<string, string> {
    return this.#tags;
  }

  get interfaces(): ReadonlyMap<string, ts.InterfaceDeclaration> {
    return this.#interfaces;
  }

  get aliases(): ReadonlyMap<string, ts.TypeAliasDeclaration> {
    return this.#aliases;
  }

  get overlays(): ReadonlyMap<string, ReadonlyMap<string, Shape>> {
    return this.#overlays;
  }

  of(type: ts.TypeNode, owner: string, expand: boolean): Shape {
    return this.#of(type, { expand, member: false, owner, seen: new Set() });
  }

  alias(name: string): Shape {
    const alias = this.#aliases.get(name);
    if (alias === undefined) {
      throw new Defect();
    }
    return this.#of(alias.type, { expand: true, member: true, owner: name, seen: new Set([name]) });
  }

  #of(type: ts.TypeNode, context: Context): Shape {
    const shape = emptyShape();
    this.#add(type, shape, context);
    return shape;
  }

  #opaque(members: ts.NodeArray<ts.TypeElement>, owner: string, seen: ReadonlySet<string>): void {
    for (const member of members) {
      if (!ts.isPropertySignature(member) || !ts.isIdentifier(member.name) || !member.type) {
        throw new UnsupportedForm(owner);
      }
      if (this.#of(member.type, { expand: true, member: false, owner, seen }).nodes.size > 0) {
        throw new UnsupportedForm(owner);
      }
    }
  }

  #addAlias(alias: ts.TypeAliasDeclaration, shape: Shape, context: Context): void {
    const name = alias.name.text;
    if (context.seen.has(name)) {
      throw new UnsupportedForm(context.owner);
    }
    const expanded = this.#of(alias.type, {
      expand: true,
      member: true,
      owner: name,
      seen: new Set([...context.seen, name]),
    });
    if (context.expand) {
      for (const node of expanded.nodes) {
        shape.nodes.add(node);
      }
    } else if (expanded.nodes.size > 0) {
      shape.nodes.add(name);
    }
    for (const value of expanded.values) {
      shape.values.add(value);
    }
    for (const kind of expanded.kinds) {
      shape.kinds.add(kind);
    }
  }

  #addReference(type: ts.TypeReferenceNode, name: string, shape: Shape, context: Context): void {
    const [argument, ...others] = type.typeArguments ?? [];
    if (argument !== undefined) {
      if (name !== "Array" || others.length > 0 || context.member) {
        throw new UnsupportedForm(context.owner);
      }
      this.#add(argument, shape, context);
      return;
    }
    if (this.#tags.has(name)) {
      shape.nodes.add(name);
      return;
    }
    const declaration = this.#interfaces.get(name);
    if (declaration !== undefined) {
      if (context.seen.has(name)) {
        throw new UnsupportedForm(context.owner);
      }
      this.#opaque(declaration.members, context.owner, new Set([...context.seen, name]));
      shape.kinds.add("object");
      return;
    }
    const alias = this.#aliases.get(name);
    if (alias !== undefined) {
      this.#addAlias(alias, shape, context);
      return;
    }
    if (name !== "RegExp") {
      throw new UnsupportedForm(context.owner);
    }
    shape.kinds.add("object");
  }

  #overlay(targets: ReadonlySet<string>, field: string, added: Shape): void {
    for (const target of targets) {
      const fields = this.#overlays.get(target) ?? new Map<string, Shape>();
      this.#overlays.set(target, fields);
      const overlay = fields.get(field) ?? emptyShape();
      fields.set(field, overlay);
      merge(overlay, added);
    }
  }

  #addIntersection(type: ts.IntersectionTypeNode, shape: Shape, context: Context): void {
    const [named, ...others] = type.types.filter((part) => !ts.isTypeLiteralNode(part));
    if (named === undefined || others.length > 0) {
      throw new UnsupportedForm(context.owner);
    }
    this.#add(named, shape, context);
    const targets = this.#of(named, { ...context, expand: true }).nodes;
    for (const part of type.types) {
      if (ts.isTypeLiteralNode(part)) {
        for (const field of part.members) {
          if (
            !ts.isPropertySignature(field) ||
            !ts.isIdentifier(field.name) ||
            !field.type ||
            field.name.text === tag
          ) {
            throw new UnsupportedForm(context.owner);
          }
          const added = this.#of(field.type, { ...context, expand: false, member: false });
          this.#overlay(targets, field.name.text, added);
        }
      }
    }
  }

  #add(type: ts.TypeNode, shape: Shape, context: Context): void {
    const keyword = keywordKinds.get(type.kind);
    if (keyword !== undefined) {
      shape.kinds.add(keyword);
    } else if (ts.isLiteralTypeNode(type)) {
      addLiteral(type.literal, shape, context.owner);
    } else if (ts.isTypeReferenceNode(type) && ts.isIdentifier(type.typeName)) {
      this.#addReference(type, type.typeName.text, shape, context);
    } else if (ts.isUnionTypeNode(type)) {
      for (const part of type.types) {
        this.#add(part, shape, context);
      }
    } else if (ts.isIntersectionTypeNode(type)) {
      this.#addIntersection(type, shape, context);
    } else if (ts.isArrayTypeNode(type) && !context.member) {
      this.#add(type.elementType, shape, context);
    } else if (ts.isTupleTypeNode(type) && !context.member) {
      for (const element of type.elements) {
        this.#add(element, shape, context);
      }
    } else if (ts.isTypeLiteralNode(type)) {
      this.#opaque(type.members, context.owner, context.seen);
      shape.kinds.add("object");
    } else {
      throw new UnsupportedForm(context.owner);
    }
  }
}
