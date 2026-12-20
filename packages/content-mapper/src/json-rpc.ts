import { MalformedHeader } from "./malformed-header.ts";

const encoder = new TextEncoder();
const decoder = new TextDecoder();
const separator = encoder.encode("\r\n\r\n");
const decimal = /^[0-9]+$/u;

const matchesAt = (bytes: Uint8Array, pattern: Uint8Array, index: number): boolean =>
  pattern.every((byte, offset) => bytes[index + offset] === byte);

const patternIndex = (bytes: Uint8Array, pattern: Uint8Array): number => {
  for (let index = 0; index + pattern.length <= bytes.length; index++) {
    if (matchesAt(bytes, pattern, index)) {
      return index;
    }
  }
  return -1;
};

const contentLength = (header: string): number => {
  for (const line of header.split("\r\n")) {
    const colon = line.indexOf(":");
    if (colon >= 0 && line.slice(0, colon).trim().toLowerCase() === "content-length") {
      const value = line.slice(colon + 1).trim();
      const length = Number(value);
      if (decimal.test(value) && Number.isSafeInteger(length)) {
        return length;
      }
      break;
    }
  }
  throw new MalformedHeader(header);
};

export class FrameReader {
  #buffer = new Uint8Array(0);

  push(chunk: Uint8Array): string[] {
    const buffer = new Uint8Array(this.#buffer.length + chunk.length);
    buffer.set(this.#buffer);
    buffer.set(chunk, this.#buffer.length);
    this.#buffer = buffer;
    const bodies: string[] = [];
    for (;;) {
      const end = patternIndex(this.#buffer, separator);
      if (end < 0) {
        break;
      }
      const length = contentLength(decoder.decode(this.#buffer.subarray(0, end)));
      const start = end + separator.length;
      if (this.#buffer.length < start + length) {
        break;
      }
      bodies.push(decoder.decode(this.#buffer.subarray(start, start + length)));
      this.#buffer = this.#buffer.slice(start + length);
    }
    return bodies;
  }
}

export const frameBody = (text: string): Uint8Array => {
  const body = encoder.encode(text);
  const header = encoder.encode(`Content-Length: ${body.length}\r\n\r\n`);
  const bytes = new Uint8Array(header.length + body.length);
  bytes.set(header);
  bytes.set(body, header.length);
  return bytes;
};

export const frame = (message: unknown): Uint8Array => frameBody(JSON.stringify(message));

export const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null;
