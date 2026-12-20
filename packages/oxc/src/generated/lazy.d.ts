// Auto-generated code, DO NOT EDIT DIRECTLY!
// To edit this generated file you have to edit `tasks/ast_tools/src/generators/lazy_estree.rs`.

import type { Program } from "./types.ts";

export interface Deserialized {
  readonly program: Program;
  nodes: Map<number, unknown> | null;
}

export declare function deserialize(
  memory: WebAssembly.Memory,
  pos: number,
  sourceText: string,
  sourceStart: number,
  sourceByteLength: number,
): Deserialized;
