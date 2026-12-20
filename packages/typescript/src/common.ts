import type { Operations } from "@misskey-dev/tsa-runtime";
import type { TypeScript } from "./types.ts";
import ts from "typescript";

export type O = Operations<TypeScript>;

export const { factory } = ts;

export class UnrepresentableNode extends Error {}

export const isNodeArray = (value: unknown): value is ts.NodeArray<ts.Node> =>
  Array.isArray(value) && Object.hasOwn(value, "pos") && Object.hasOwn(value, "hasTrailingComma");

export const isNode = (value: unknown): value is ts.Node =>
  typeof value === "object" &&
  value !== null &&
  !Array.isArray(value) &&
  typeof Reflect.get(value, "kind") === "number" &&
  typeof Reflect.get(value, "pos") === "number";

export const nodeModifiers = (node: ts.Node): readonly ts.ModifierLike[] => {
  const found: unknown = Reflect.get(node, "modifiers");
  if (isNodeArray(found)) {
    return found as readonly ts.ModifierLike[];
  }
  return [];
};

export const has = (node: ts.Node, kind: ts.SyntaxKind): boolean =>
  nodeModifiers(node).some((modifier) => modifier.kind === kind);

export const nodeDecorators = (node: ts.Node): readonly ts.Decorator[] =>
  nodeModifiers(node).filter((modifier) => ts.isDecorator(modifier));

export const accessibility = (node: ts.Node): "private" | "protected" | "public" | null => {
  if (has(node, ts.SyntaxKind.PrivateKeyword)) {
    return "private";
  }
  if (has(node, ts.SyntaxKind.ProtectedKeyword)) {
    return "protected";
  }
  if (has(node, ts.SyntaxKind.PublicKeyword)) {
    return "public";
  }
  return null;
};

export interface Flags {
  readonly decorators?: readonly ts.Decorator[];
  readonly export?: boolean;
  readonly default?: boolean;
  readonly declare?: boolean;
  readonly accessibility?: "private" | "protected" | "public" | null;
  readonly static?: boolean;
  readonly abstract?: boolean;
  readonly override?: boolean;
  readonly readonly?: boolean;
  readonly accessor?: boolean;
  readonly async?: boolean;
  readonly const?: boolean;
  readonly in?: boolean;
  readonly out?: boolean;
}

const accessibilityKinds = {
  private: ts.SyntaxKind.PrivateKeyword,
  protected: ts.SyntaxKind.ProtectedKeyword,
  public: ts.SyntaxKind.PublicKeyword,
} as const;

const flagKinds = [
  ["export", ts.SyntaxKind.ExportKeyword],
  ["default", ts.SyntaxKind.DefaultKeyword],
  ["declare", ts.SyntaxKind.DeclareKeyword],
] as const;

const memberKinds = [
  ["static", ts.SyntaxKind.StaticKeyword],
  ["abstract", ts.SyntaxKind.AbstractKeyword],
  ["override", ts.SyntaxKind.OverrideKeyword],
  ["readonly", ts.SyntaxKind.ReadonlyKeyword],
  ["accessor", ts.SyntaxKind.AccessorKeyword],
  ["async", ts.SyntaxKind.AsyncKeyword],
  ["const", ts.SyntaxKind.ConstKeyword],
  ["in", ts.SyntaxKind.InKeyword],
  ["out", ts.SyntaxKind.OutKeyword],
] as const;

export const modifiers = (flags: Flags): ts.ModifierLike[] | undefined => {
  const found: ts.ModifierLike[] = [...(flags.decorators ?? [])];
  for (const [key, kind] of flagKinds) {
    if (flags[key] === true) {
      found.push(factory.createModifier(kind));
    }
  }
  if (flags.accessibility !== undefined && flags.accessibility !== null) {
    found.push(factory.createModifier(accessibilityKinds[flags.accessibility]));
  }
  for (const [key, kind] of memberKinds) {
    if (flags[key] === true) {
      found.push(factory.createModifier(kind));
    }
  }
  if (found.length === 0) {
    return undefined;
  }
  return found;
};

export const kept = (node: ts.Node, flags: Flags): ts.ModifierLike[] | undefined =>
  modifiers({
    abstract: has(node, ts.SyntaxKind.AbstractKeyword),
    accessibility: accessibility(node),
    accessor: has(node, ts.SyntaxKind.AccessorKeyword),
    async: has(node, ts.SyntaxKind.AsyncKeyword),
    const: has(node, ts.SyntaxKind.ConstKeyword),
    declare: has(node, ts.SyntaxKind.DeclareKeyword),
    decorators: nodeDecorators(node),
    default: has(node, ts.SyntaxKind.DefaultKeyword),
    export: has(node, ts.SyntaxKind.ExportKeyword),
    in: has(node, ts.SyntaxKind.InKeyword),
    out: has(node, ts.SyntaxKind.OutKeyword),
    override: has(node, ts.SyntaxKind.OverrideKeyword),
    readonly: has(node, ts.SyntaxKind.ReadonlyKeyword),
    static: has(node, ts.SyntaxKind.StaticKeyword),
    ...flags,
  });

const symbols = new Map<symbol, ts.Identifier>();

const named = new WeakMap<ts.Identifier, symbol>();

export const identifier = (name: string | symbol): ts.Identifier => {
  if (typeof name === "string") {
    return factory.createIdentifier(name);
  }
  let found = symbols.get(name);
  if (found === undefined) {
    found = factory.createTempVariable(undefined);
    symbols.set(name, found);
    named.set(found, name);
  }
  return found;
};

export const nodeName = (node: ts.Identifier): string | symbol =>
  named.get(node) ?? ts.idText(node);

export const cached = <K extends object, V>(): ((key: K, make: () => V) => V) => {
  const values = new WeakMap<K, V>();
  return (key, make) => {
    let value = values.get(key);
    if (value === undefined) {
      value = make();
      values.set(key, value);
    }
    return value;
  };
};

export const nullable = <T>(value: T | undefined): T | null => value ?? null;

export const optional = <T>(value: T | null): T | undefined => value ?? undefined;

export const nodes = <T extends ts.Node>(
  items: readonly T[] | undefined,
): ts.NodeArray<T> | undefined => {
  if (items === undefined) {
    return undefined;
  }
  if (isNodeArray(items)) {
    return items as ts.NodeArray<T>;
  }
  return factory.createNodeArray(items);
};

export const token = <K extends ts.PunctuationSyntaxKind>(
  present: boolean,
  kind: K,
): ts.PunctuationToken<K> | undefined => {
  if (present) {
    return factory.createToken(kind);
  }
  return undefined;
};

export const keyword = <K extends ts.KeywordSyntaxKind>(
  present: boolean,
  kind: K,
): ts.KeywordToken<K> | undefined => {
  if (present) {
    return factory.createToken(kind);
  }
  return undefined;
};

export const mapped = <T, R>(value: T | null | undefined, map: (value: T) => R): R | undefined => {
  if (value === null || value === undefined) {
    return undefined;
  }
  return map(value);
};

export const plain = (flags: Omit<Flags, "decorators">): ts.Modifier[] | undefined =>
  modifiers(flags) as ts.Modifier[] | undefined;

export const sourceFile = (node: ts.Node): ts.SourceFile | undefined => {
  let current: ts.Node | undefined = node;
  while (current !== undefined && !ts.isSourceFile(current)) {
    current = current.parent as ts.Node | undefined;
  }
  return current;
};
