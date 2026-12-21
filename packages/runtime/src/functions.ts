import type { Abstract, Library, Operations } from "./operations.ts";
import type { Connectable, Instance, Lambda, connection } from "./connection.ts";
import type { TerminalKind, TerminalValues } from "./terminal.ts";

export type Parts<L extends Library = Abstract> = readonly [
  string,
  ...(readonly [L["Expression"], string])[],
];

export type Visit<L extends Library = Abstract> = (
  node: L["Node"],
  parent: L["Node"] | null,
) => L["Node"] | readonly L["Node"][] | undefined | void;

export interface Runtime<L extends Library = Abstract> extends Operations<L> {
  readonly walk: <Root extends L["Node"]>(root: Root, visit: Visit<L>) => Root;
  readonly tagIn: (value: unknown, types: ReadonlySet<unknown>) => boolean;
  readonly cooked: (literal: L["TemplateLiteral"]) => boolean;
  readonly parts: (literal: L["TemplateLiteral"]) => Parts<L>;
  readonly same: (literal: L["TemplateLiteral"], parts: Parts<L>) => boolean;
  readonly template: (parts: Parts<L>) => L["TemplateLiteral"];
  readonly placed: (subject: unknown, kinds: readonly string[]) => boolean;
  readonly standsAs: (subject: unknown, goal: string) => boolean;
  readonly equal: (left: unknown, right: unknown) => boolean;
  readonly terminal: <K extends TerminalKind>(kind: K, value: unknown) => TerminalValues[K];
  readonly enclosed: <T>(node: T) => T | undefined;
  readonly enclosure: {
    (node: L["ParenthesizedExpression"]): L["Expression"];
    (node: L["TSParenthesizedType"]): L["TSType"];
  };
}

export const runtime: unique symbol = Symbol();

interface TsaMembers<L extends Library> {
  readonly [runtime]: Runtime<L>;
  readonly walk: Runtime<L>["walk"];
}

interface TsaLambda extends Lambda {
  readonly instance: Instance<this["self"], TsaMembers<this["library"] & Library>>;
}

export abstract class Tsa {
  abstract readonly [runtime]: Runtime;

  abstract walk<Root extends Abstract["Node"]>(root: Root, visit: Visit): Root;

  declare readonly [connection]?: TsaLambda;
}

const written = (prototype: object, key: PropertyKey): boolean => {
  for (
    let object: object | null = prototype;
    object !== null;
    object = Reflect.getPrototypeOf(object)
  ) {
    const descriptor = Reflect.getOwnPropertyDescriptor(object, key);
    if (descriptor !== undefined) {
      return descriptor.configurable === true;
    }
  }
  return false;
};

const supply = (prototype: object, key: PropertyKey, value: unknown): void => {
  if (!written(prototype, key)) {
    Object.defineProperty(prototype, key, { value });
  }
};

export const implement = <L extends Library>(
  value: Connectable<L>,
  operations: Runtime<L>,
): void => {
  const { prototype } = value as { readonly prototype: object };
  supply(prototype, runtime, operations);
  supply(prototype, "walk", operations.walk);
};
