import * as exports from "#tsa";
import type { Comment, Diagnostic } from "@misskey-dev/tsa-translator/parser";
import { type Deserialized, deserialize } from "#lazy";
import { Defect } from "@misskey-dev/tsa-runtime";
import type { Program } from "./generated/types.ts";

const outputWords = 7;

const printedWords = 3;

const encoder = new TextEncoder();

const decoder = new TextDecoder();

export interface Arena {
  readonly handle: number;
  readonly source: string;
  readonly state: Deserialized;
}

const arenas = new WeakMap<Program, Arena>();

const unreleased = new FinalizationRegistry<number>((handle) => exports.dispose_arena(handle));

export interface Parsed {
  readonly program: Program;
  readonly comments: readonly Comment[];
  readonly diagnostics: readonly Diagnostic[];
}

export interface ParseOptions {
  readonly filename?: string;
  readonly sourceType?: "commonjs" | "module" | "script" | "unambiguous";
  readonly preserveParens?: boolean;
}

const allocated = (bytes: Uint8Array): number => {
  const pointer = exports.alloc(bytes.length);
  new Uint8Array(exports.memory.buffer, pointer, bytes.length).set(bytes);
  return pointer;
};

export const parse = (text: string, options: ParseOptions = {}): Parsed => {
  const { memory, alloc, dealloc, parse_arena } = exports;
  const source = text.toWellFormed();
  const bytes = encoder.encode(source);
  const filename = encoder.encode(options.filename ?? "");
  const sourceType = encoder.encode(options.sourceType ?? "");
  const pointer = allocated(bytes);
  const filenamePointer = allocated(filename);
  const sourceTypePointer = allocated(sourceType);
  const output = alloc(outputWords * Uint32Array.BYTES_PER_ELEMENT);
  try {
    if (
      !parse_arena(
        pointer,
        bytes.length,
        filenamePointer,
        filename.length,
        sourceTypePointer,
        sourceType.length,
        output,
        options.preserveParens ?? true,
      )
    ) {
      throw new Defect();
    }
    const [handle, program, start, length, extras, extrasLength, extrasCapacity] = new Uint32Array(
      memory.buffer,
      output,
      outputWords,
    );
    const { comments, diagnostics } = JSON.parse(
      decoder.decode(new Uint8Array(memory.buffer, extras!, extrasLength!)),
    ) as Omit<Parsed, "program">;
    dealloc(extras!, extrasCapacity!);
    const state = deserialize(memory, program!, source, start!, length!);
    arenas.set(state.program, { handle: handle!, source, state });
    unreleased.register(state.program, handle!, state.program);
    return { comments, diagnostics, program: state.program };
  } finally {
    dealloc(output, outputWords * Uint32Array.BYTES_PER_ELEMENT);
  }
};

export const programArena = (program: Program): Arena => {
  const arena = arenas.get(program);
  if (arena === undefined) {
    throw new Defect();
  }
  return arena;
};

export const dispose = (program: Program): void => {
  const arena = programArena(program);
  arenas.delete(program);
  unreleased.unregister(program);
  arena.state.nodes = null;
  exports.dispose_arena(arena.handle);
};

export const nodeCount = (program: Program): number => {
  const { nodes } = programArena(program).state;
  if (nodes === null) {
    throw new Defect();
  }
  return nodes.size;
};

export const printJson = (json: string): string | undefined => {
  const { memory, alloc, dealloc } = exports;
  const bytes = encoder.encode(json);
  const pointer = allocated(bytes);
  const output = alloc(printedWords * Uint32Array.BYTES_PER_ELEMENT);
  try {
    if (!exports.print(pointer, bytes.length, output)) {
      return undefined;
    }
    const [text, length, capacity] = new Uint32Array(memory.buffer, output, printedWords);
    const printed = decoder.decode(new Uint8Array(memory.buffer, text!, length!));
    dealloc(text!, capacity!);
    return printed;
  } finally {
    dealloc(output, printedWords * Uint32Array.BYTES_PER_ELEMENT);
  }
};

export const tokenize = (text: string): Uint32Array | undefined => {
  const { memory, alloc, dealloc } = exports;
  const bytes = encoder.encode(text);
  const pointer = allocated(bytes);
  const output = alloc(printedWords * Uint32Array.BYTES_PER_ELEMENT);
  try {
    if (!exports.tokens(pointer, bytes.length, output)) {
      return undefined;
    }
    const [offsets, length, capacity] = new Uint32Array(memory.buffer, output, printedWords);
    const copied = new Uint8Array(memory.buffer, offsets!, length!).slice();
    dealloc(offsets!, capacity!);
    return new Uint32Array(copied.buffer);
  } finally {
    dealloc(output, printedWords * Uint32Array.BYTES_PER_ELEMENT);
  }
};
