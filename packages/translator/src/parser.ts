import { exchange } from "./memory.ts";

export interface Span {
  readonly start: number;
  readonly end: number;
}

export type Json = null | boolean | number | bigint | string | readonly Json[] | JsonObject;

export interface JsonObject {
  readonly [key: string]: Json;
}

export type Node = JsonObject & Span & { readonly type: string };

export type Construct = Span & {
  readonly atom: Span;
  readonly string: boolean;
  readonly subject: Node | null;
  readonly typeAnnotation: Node | null;
  readonly goal: string | null;
  readonly nodeType: string | null;
  readonly list: boolean;
  readonly body: readonly (Node | null)[];
};

type HoleBase = Span & {
  readonly string: boolean;
  readonly typeAnnotation: Node | null;
  readonly label: Node | null;
  readonly nodes: readonly string[];
};

export type Hole = HoleBase &
  (
    | { readonly kind: "Expression" | "Spread"; readonly expression: Node }
    | {
        readonly kind: "Capture" | "SpreadCapture";
        readonly declaration: "const" | "let";
        readonly binding: Node;
      }
    | { readonly kind: "Wildcard" | "Rest" }
  );

export interface Diagnostic {
  readonly message: string;
  readonly labels: readonly Span[];
}

export type Comment = Span & { readonly type: "Line" | "Block" };

export type ParseError = Span & {
  readonly kind: string;
  readonly name: (Span & { readonly name: string }) | null;
};

export interface Parsed {
  readonly program: Node;
  readonly comments: readonly Comment[];
  readonly diagnostics: readonly Diagnostic[];
  readonly constructs: readonly Construct[];
  readonly holes: readonly Hole[];
  readonly errors: readonly ParseError[];
}

export interface Reading {
  readonly comments: readonly Comment[];
  readonly constructs: readonly Construct[];
  readonly holes: readonly Hole[];
}

export interface Readings {
  readonly prefix: string;
  readonly pattern: readonly Reading[];
  readonly replacement: readonly Reading[] | null;
}

export const readings = (
  pattern: string,
  replacement: string | null,
  lang: "ts" | "tsx",
): Readings =>
  exchange([JSON.stringify({ lang, pattern, replacement })], (exports, [pointer, length], output) =>
    exports.readings(pointer!, length!, output),
  ) as Readings;

export const parse = (source: string): Parsed =>
  exchange([source], (exports, [pointer, length], output) =>
    exports.parse(pointer!, length!, output),
  ) as Parsed;
