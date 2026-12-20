import { Defect, equal } from "@misskey-dev/tsa-runtime";
import { Differ, type Edit, type Rendering } from "./differ.ts";
import { type Printed, type Spelling, frames, isNode, printedKind, serialize } from "./units.ts";
import { dispose, parse, printJson } from "./arena.ts";
import { Printer } from "./printer.ts";
import type { Program } from "./generated/types.ts";
import { normalize } from "./normalize.ts";
import { refine } from "./refine.ts";
import { spellings } from "./spelling.ts";

export type { Comment, Diagnostic } from "@misskey-dev/tsa-translator/parser";
export type { Program };
export { dispose, nodeCount, parse, type ParseOptions, type Parsed } from "./arena.ts";
export type { Edit } from "./differ.ts";
export * from "./runtime.ts";

export class UnprintableNode extends Error {}

export type Read = (text: string) => {
  readonly program: unknown;
  readonly diagnostics: readonly unknown[];
};

const unwrapped: Readonly<Record<Printed, (program: Program) => unknown>> = {
  Expression: ({ body: [statement] }) =>
    statement?.type === "ExpressionStatement" && statement.expression,
  Program: (program) => program,
  Statement: ({ body }) => body.length === 1 && body[0],
  Statements: ({ body }) => body,
  TSType: ({ body: [statement] }) =>
    statement?.type === "TSTypeAliasDeclaration" && statement.typeAnnotation,
};

const reads = (kind: Printed, text: string, value: unknown, spelling: Spelling): boolean => {
  const [before, after] = frames[kind];
  const reparsed = parse(`${before}${text}${after}`);
  try {
    return (
      reparsed.diagnostics.length === 0 &&
      equal(normalize(unwrapped[kind](reparsed.program), spelling), normalize(value, spelling))
    );
  } finally {
    dispose(reparsed.program);
  }
};

export const print = (value: unknown): string => {
  const kind = printedKind(value);
  const spelling = spellings(value);
  const printed = printJson(serialize(kind, value, (node) => node, spelling))?.trimEnd();
  if (printed === undefined || !reads(kind, printed, value, spelling)) {
    throw new UnprintableNode();
  }
  return printed;
};

const applyEdits = (source: string, planned: readonly Edit[]): string => {
  let result = "";
  let position = 0;
  for (const edit of planned) {
    if (edit.start < position) {
      throw new Defect();
    }
    result += source.slice(position, edit.start) + edit.text;
    position = edit.end;
  }
  return result + source.slice(position);
};

const collect = (value: unknown, objects: WeakSet<object>): void => {
  if (Array.isArray(value)) {
    for (const item of value) {
      collect(item, objects);
    }
    return;
  }
  if (!isNode(value)) {
    return;
  }
  objects.add(value);
  for (const item of Object.values(value)) {
    collect(item, objects);
  }
};

interface Planned {
  readonly edits: readonly Edit[];
  readonly renderings: ReadonlyMap<Edit, Rendering>;
}

const planEdits = (
  source: string,
  program: Program,
  result: Program,
  objects: WeakSet<object>,
  parenthesize: boolean,
  spelling: Spelling,
): Planned | undefined => {
  const printer = new Printer(source, objects, parenthesize, spelling);
  const differ = new Differ(source, printer);
  if (!differ.reconcile(program, result)) {
    const rendered = printer.text("Program", result);
    if (rendered === undefined) {
      return undefined;
    }
    differ.edits.length = 0;
    differ.replace(
      { end: source.length, start: 0, type: "Program" },
      "Program",
      rendered.text,
      rendered.anchors,
    );
  }
  return {
    edits: differ.edits
      .map((edit, index) => ({ edit, index }))
      .toSorted((a, b) => a.edit.start - b.edit.start || a.index - b.index)
      .map(({ edit }) => edit),
    renderings: differ.renderings,
  };
};

const reproduces = (
  source: string,
  planned: readonly Edit[],
  result: Program,
  spelling: Spelling,
  read: Read,
): boolean => {
  const reparsed = read(applyEdits(source, planned));
  if (reparsed.diagnostics.length > 0) {
    return false;
  }
  return equal(normalize(reparsed.program, spelling), normalize(result, spelling));
};

const candidates = (source: string, planned: Planned | undefined): readonly (readonly Edit[])[] => {
  if (planned === undefined) {
    return [];
  }
  return [...new Set([refine(source, planned.edits, planned.renderings), planned.edits])];
};

export const edits = (
  source: string,
  program: Program,
  result: Program,
  read: Read,
): readonly Edit[] => {
  const objects = new WeakSet<object>();
  collect(program, objects);
  const spelling = spellings(result);
  for (const parenthesize of [false, true]) {
    const planned = planEdits(source, program, result, objects, parenthesize, spelling);
    if (planned?.edits.length === 0) {
      return planned.edits;
    }
    for (const candidate of candidates(source, planned)) {
      if (reproduces(source, candidate, result, spelling, read)) {
        return candidate;
      }
    }
  }
  throw new UnprintableNode();
};
