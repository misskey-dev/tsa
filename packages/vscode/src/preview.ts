import type { Hit } from "./find.ts";

export interface Preview extends Hit {
  readonly line: number;
  readonly character: number;
  readonly endLine: number;
  readonly endCharacter: number;
  readonly before: string;
  readonly match: string;
  readonly after: string;
  readonly lines: readonly string[];
}

const breaks = /\r\n|\r|\n/gu;
const contextLength = 26;
const wordCharacter = /[\p{L}\p{N}_]/u;

const wordBoundary = (text: string, index: number): boolean =>
  wordCharacter.test(text.charAt(index - 1)) !== wordCharacter.test(text.charAt(index));

export const leadingContext = (before: string): string => {
  const trimmed = before.trimStart();
  if (trimmed.length <= contextLength) {
    return trimmed;
  }
  let start = trimmed.length - contextLength;
  while (start < trimmed.length && !wordBoundary(trimmed, start)) {
    start += 1;
  }
  if (start === trimmed.length) {
    start = trimmed.length - contextLength;
  }
  return `…${trimmed.slice(start).trimStart()}`;
};

export const lineStarts = (text: string): readonly number[] => [
  0,
  ...Array.from(text.matchAll(breaks), ({ 0: matched, index }) => index + matched.length),
];

const lineNumber = (starts: readonly number[], offset: number): number => {
  let low = 0;
  let high = starts.length;
  while (high - low > 1) {
    const middle = (low + high) >>> 1;
    if (starts[middle]! <= offset) {
      low = middle;
    } else {
      high = middle;
    }
  }
  return low;
};

const lineEnd = (text: string, starts: readonly number[], line: number): number => {
  const start = starts[line]!;
  const next = starts[line + 1];
  if (next === undefined) {
    return text.length;
  }
  return text.slice(start, next).search(breaks) + start;
};

export const preview = (
  text: string,
  starts: readonly number[],
  { end, replacement, start }: Hit,
): Preview => {
  const line = lineNumber(starts, start);
  const first = starts[line]!;
  const last = lineEnd(text, starts, line);
  const cut = Math.min(end, last);
  const final = lineNumber(starts, Math.max(end - 1, start));
  const endLine = lineNumber(starts, end);
  const lines = [];
  for (let index = line; index <= final; index += 1) {
    lines.push(text.slice(starts[index], lineEnd(text, starts, index)));
  }
  return {
    after: text.slice(cut, last),
    before: text.slice(first, start),
    character: start - first,
    end,
    endCharacter: end - starts[endLine]!,
    endLine,
    line,
    lines,
    match: text.slice(start, cut),
    replacement,
    start,
  };
};
