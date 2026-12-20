import * as runtime from "@misskey-dev/tsa-oxc";
import { type Edit, type ParseOptions, dispose, edits, parse } from "@misskey-dev/tsa-oxc/parser";
import { Defect } from "@misskey-dev/tsa-runtime";
import type { SearchLang } from "@misskey-dev/tsa-translator";
import { sections } from "./sections.ts";

export type Arms = (
  functions: typeof runtime,
  symbol: SymbolConstructor,
) => readonly ((subject: unknown) => unknown)[];

interface Span {
  readonly start: number;
  readonly end: number;
}

export interface Hit extends Span {
  readonly replacement: string | undefined;
}

export interface Outcome {
  readonly error: string | undefined;
  readonly hits: readonly Hit[];
}

interface Found extends Span {
  readonly replaced: boolean;
}

const span = (node: unknown): Span => {
  if (
    typeof node === "object" &&
    node !== null &&
    "start" in node &&
    "end" in node &&
    typeof node.start === "number" &&
    typeof node.end === "number"
  ) {
    return { end: node.end, start: node.start };
  }
  throw new Defect();
};

const applied = (text: string, { end, start }: Span, changes: readonly Edit[]): string => {
  let result = "";
  let position = start;
  for (const change of changes) {
    result += text.slice(position, change.start) + change.text;
    position = change.end;
  }
  return result + text.slice(position, end);
};

const hit = (text: string, { end, replaced, start }: Found, changes: readonly Edit[]): Hit => {
  if (!replaced) {
    return { end, replacement: undefined, start };
  }
  const touching = changes.filter((change) => change.end >= start && change.start <= end);
  const covered = {
    end: Math.max(end, ...touching.map((change) => change.end)),
    start: Math.min(start, ...touching.map((change) => change.start)),
  };
  return { ...covered, replacement: applied(text, covered, touching) };
};

const outcome = (arms: ReturnType<Arms>, text: string, options: ParseOptions): Outcome => {
  const read = (code: string) => parse(code, options);
  const found: Found[] = [];
  const {
    diagnostics: [diagnostic],
    program,
  } = read(text);
  try {
    if (diagnostic !== undefined) {
      return { error: diagnostic.message, hits: [] };
    }
    const result = runtime.walk(program, (node) => {
      let matched = false;
      for (const arm of arms) {
        const built = arm(node);
        if (built !== undefined) {
          if (built !== null) {
            found.push({ ...span(node), replaced: true });
            return built as typeof node;
          }
          matched = true;
        }
      }
      if (matched) {
        found.push({ ...span(node), replaced: false });
        return node;
      }
      return undefined;
    });
    let changes: readonly Edit[] = [];
    if (found.some(({ replaced }) => replaced)) {
      changes = edits(text, program, result, read);
    }
    const ranges = new Set<string>();
    const hits = found
      .map((each) => hit(text, each, changes))
      .filter(({ end, start }) => ranges.size < ranges.add(`${start}:${end}`).size);
    return { error: undefined, hits };
  } finally {
    dispose(program);
  }
};

export const finder = (
  factories: ReadonlyMap<SearchLang, Arms>,
): ((text: string, filename: string) => Outcome) => {
  const arms = new Map<SearchLang, ReturnType<Arms>>();
  for (const [lang, factory] of factories) {
    arms.set(lang, factory(runtime, Symbol));
  }
  return (text, filename) => {
    const outcomes = sections(text, filename).flatMap(({ end, lang, options, start }) => {
      const read = arms.get(lang);
      if (read === undefined) {
        return [];
      }
      const { error, hits } = outcome(read, text.slice(start, end), options);
      return [
        {
          error,
          hits: hits.map(({ end: last, replacement, start: first }) => ({
            end: last + start,
            replacement,
            start: first + start,
          })),
        },
      ];
    });
    return {
      error: outcomes.find(({ error }) => error !== undefined)?.error,
      hits: outcomes.flatMap(({ hits }) => hits),
    };
  };
};
