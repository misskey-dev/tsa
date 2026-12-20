import * as tsa from "#tsa";
import { Defect } from "@misskey-dev/tsa-runtime";

export type Exports = typeof tsa;

type Call = (exports: Exports, pointers: readonly number[], output: number) => boolean;

const outputWords = 3;

const revive = function revive(
  this: Readonly<Record<string, unknown>>,
  key: string,
  value: unknown,
): unknown {
  if (key === "value" && this.type === "Literal" && typeof this.bigint === "string") {
    return BigInt(this.bigint);
  }
  return value;
};

interface RawJson {
  readonly rawJSON: (text: string) => unknown;
}

export const serializable = (_key: string, value: unknown): unknown => {
  if (typeof value === "bigint" || value instanceof RegExp) {
    return null;
  }
  if (value === Number.POSITIVE_INFINITY) {
    return (JSON as JSON & RawJson).rawJSON("1e400");
  }
  return value;
};

export const exchangeText = (inputs: readonly string[], call: Call): string => {
  let text: string | undefined = undefined;
  try {
    text = transfer(tsa, inputs, call);
  } catch (cause) {
    throw new Defect({ cause });
  }
  if (text === undefined) {
    throw new Defect();
  }
  return text;
};

export const exchange = (inputs: readonly string[], call: Call): unknown =>
  JSON.parse(exchangeText(inputs, call), revive);

const transfer = (exports: Exports, inputs: readonly string[], call: Call): string | undefined => {
  const { memory, alloc, dealloc } = exports;
  const pointers: number[] = [];
  for (const input of inputs) {
    const bytes = new TextEncoder().encode(input);
    const pointer = alloc(bytes.length);
    new Uint8Array(memory.buffer, pointer, bytes.length).set(bytes);
    pointers.push(pointer, bytes.length);
  }
  const output = alloc(outputWords * Uint32Array.BYTES_PER_ELEMENT);
  try {
    if (!call(exports, pointers, output)) {
      return undefined;
    }
    const [pointer, length, capacity] = new Uint32Array(memory.buffer, output, outputWords);
    try {
      return new TextDecoder().decode(new Uint8Array(memory.buffer, pointer, length));
    } finally {
      dealloc(pointer, capacity);
    }
  } finally {
    dealloc(output, outputWords * Uint32Array.BYTES_PER_ELEMENT);
  }
};
