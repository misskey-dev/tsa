import type { Anchor, Printer } from "./printer.ts";
import { type Node, type Printed, isNode, nodeUnit } from "./units.ts";
import { align } from "./align.ts";
import { equal } from "@misskey-dev/tsa-runtime";

export interface Edit {
  readonly start: number;
  readonly end: number;
  readonly text: string;
}

export interface Rendering {
  readonly printed: Printed;
  readonly anchors: readonly Anchor[];
}

const heads: Readonly<Record<string, (node: Node) => unknown>> = {
  ArrowFunctionExpression: (node) =>
    Reflect.get(node, "expression") === true && Reflect.get(node, "body"),
  ExportDefaultDeclaration: (node) => Reflect.get(node, "declaration"),
  ExpressionStatement: (node) => Reflect.get(node, "expression"),
};

const lineStart = (source: string, position: number): number =>
  source.lastIndexOf("\n", position - 1) + 1;

const isBlank = (text: string): boolean => /^[ \t]*$/u.test(text);

const childNodes = (value: unknown): readonly Node[] => {
  if (Array.isArray(value)) {
    return value.filter((item) => isNode(item));
  }
  if (isNode(value)) {
    return [value];
  }
  return [];
};

const overlaps = (edit: Edit, span: Node): boolean => {
  if (edit.start === edit.end) {
    return span.start < edit.start && edit.start < span.end;
  }
  return edit.start < span.end && span.start < edit.end;
};

const areStatements = (items: readonly unknown[]): boolean =>
  items.every((item) => nodeUnit(item) === "Statement");

export class Differ {
  readonly edits: Edit[] = [];

  readonly renderings = new Map<Edit, Rendering>();

  readonly #source: string;

  readonly #printer: Printer;

  readonly #heads = new Set<number>();

  constructor(source: string, printer: Printer) {
    this.#source = source;
    this.#printer = printer;
  }

  reconcile(original: unknown, value: unknown): boolean {
    if (original === value) {
      return true;
    }
    if (Array.isArray(original) || Array.isArray(value)) {
      return Array.isArray(original) && Array.isArray(value) && this.#list(original, value);
    }
    if (!isNode(original) || !isNode(value)) {
      return equal(original, value);
    }
    const mark = this.edits.length;
    if (this.#fields(original, value)) {
      return true;
    }
    this.edits.length = mark;
    const unit = nodeUnit(original);
    if (unit === undefined) {
      return false;
    }
    const rendered = this.#printer.text(unit, value, this.#heads.has(original.start));
    if (rendered === undefined) {
      return false;
    }
    this.replace(original, unit, rendered.text, rendered.anchors);
    return true;
  }

  replace({ start, end }: Node, printed: Printed, text: string, anchors: readonly Anchor[]): void {
    const edit = { end, start, text };
    this.edits.push(edit);
    this.renderings.set(edit, { anchors, printed });
  }

  #fields(original: Node, value: Node): boolean {
    if (original.type !== value.type) {
      return false;
    }
    const head = heads[original.type];
    if (head !== undefined) {
      const node: unknown = head(original);
      if (isNode(node)) {
        this.#heads.add(node.start);
      }
    }
    const keys = [...new Set([...Object.keys(original), ...Object.keys(value)])].filter(
      (key) => key !== "start" && key !== "end" && key !== "raw",
    );
    const spans = keys.map((key) => childNodes(Reflect.get(original, key)));
    for (const [index, key] of keys.entries()) {
      const mark = this.edits.length;
      if (!this.reconcile(Reflect.get(original, key), Reflect.get(value, key))) {
        return false;
      }
      const touched = this.edits
        .slice(mark)
        .some((edit) =>
          spans.some((list, other) => other !== index && list.some((span) => overlaps(edit, span))),
        );
      if (touched) {
        return false;
      }
    }
    return true;
  }

  #list(original: readonly unknown[], value: readonly unknown[]): boolean {
    if (original.length > 0 && areStatements(original) && areStatements(value)) {
      return this.#statements(original as readonly Node[], value as readonly Node[]);
    }
    return (
      original.length === value.length &&
      original.every((item, index) => this.reconcile(item, value[index]))
    );
  }

  #statements(original: readonly Node[], value: readonly Node[]): boolean {
    let previous: Node | undefined = undefined;
    let pending: Node[] = [];
    for (const step of align(original, value)) {
      if (step.original === undefined) {
        pending.push(value[step.value!]!);
      } else if (step.value === undefined) {
        this.#remove(original[step.original]!);
      } else {
        const node = original[step.original]!;
        if (pending.length > 0) {
          if (!this.#insert(pending, previous, node)) {
            return false;
          }
          pending = [];
        }
        if (!this.reconcile(node, value[step.value])) {
          return false;
        }
        previous = node;
      }
    }
    return pending.length === 0 || this.#insert(pending, previous);
  }

  #remove({ start, end }: Node): void {
    this.edits.push({ end, start, text: "" });
  }

  #insert(nodes: readonly Node[], previous: Node | undefined, next?: Node): boolean {
    const texts: string[] = [];
    for (const node of nodes) {
      const rendered = this.#printer.text("Statement", node);
      if (rendered === undefined) {
        return false;
      }
      texts.push(rendered.text);
    }
    if (previous !== undefined) {
      const separator = this.#separator(previous);
      const text = texts.map((statement) => `${separator}${statement}`).join("");
      this.edits.push({ end: previous.end, start: previous.end, text });
      return true;
    }
    if (next === undefined) {
      return false;
    }
    const separator = this.#separator(next);
    const text = texts.map((statement) => `${statement}${separator}`).join("");
    this.edits.push({ end: next.start, start: next.start, text });
    return true;
  }

  #separator(node: Node): string {
    const prefix = this.#source.slice(lineStart(this.#source, node.start), node.start);
    if (isBlank(prefix)) {
      return `\n${prefix}`;
    }
    return " ";
  }
}
