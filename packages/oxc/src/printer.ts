import { type Node, type Printed, type Spelling, type Unit, isNode, serialize } from "./units.ts";
import { printJson } from "./arena.ts";

export interface Anchor {
  readonly start: number;
  readonly end: number;
  readonly node: Node;
}

export interface Rendered {
  readonly text: string;
  readonly anchors: readonly Anchor[];
}

const bare = new Set([
  "Identifier",
  "Literal",
  "ThisExpression",
  "Super",
  "ArrayExpression",
  "TemplateLiteral",
  "MetaProperty",
  "ParenthesizedExpression",
  "JSXElement",
  "JSXFragment",
]);

const identifier = (name: string): unknown => ({
  decorators: [],
  name,
  optional: false,
  type: "Identifier",
  typeAnnotation: null,
});

const placeholder = (unit: Unit, name: string): unknown => {
  switch (unit) {
    case "Expression":
      return identifier(name);
    case "Statement":
      return { directive: null, expression: identifier(name), type: "ExpressionStatement" };
    case "TSType":
      return { type: "TSTypeReference", typeArguments: null, typeName: identifier(name) };
  }
};

const freePrefix = (source: string): string => {
  let prefix = "$tsa";
  while (source.includes(prefix)) {
    prefix = `$${prefix}`;
  }
  return prefix;
};

const occursOnce = (text: string, target: string): number | undefined => {
  const at = text.indexOf(target);
  if (at === -1 || text.includes(target, at + 1)) {
    return undefined;
  }
  return at;
};

const located = (text: string, name: string, unit: Unit): readonly [number, number] | undefined => {
  if (unit === "Statement") {
    const at = occursOnce(text, `${name};`);
    if (at !== undefined) {
      return [at, name.length + 1];
    }
  }
  const at = occursOnce(text, name);
  if (at === undefined) {
    return undefined;
  }
  return [at, name.length];
};

const shifted = (rendered: Rendered, before: string, after: string): Rendered => ({
  anchors: rendered.anchors.map((anchor) => ({
    end: anchor.end + before.length,
    node: anchor.node,
    start: anchor.start + before.length,
  })),
  text: `${before}${rendered.text}${after}`,
});

export class Printer {
  readonly #parenthesize: boolean;

  readonly #source: string;

  readonly #objects: WeakSet<object>;

  readonly #prefix: string;

  readonly #spelling: Spelling;

  constructor(source: string, objects: WeakSet<object>, parenthesize: boolean, spelling: Spelling) {
    this.#parenthesize = parenthesize;
    this.#spelling = spelling;
    this.#source = source;
    this.#objects = objects;
    this.#prefix = freePrefix(source);
  }

  #original(value: unknown): value is Node {
    return isNode(value) && this.#objects.has(value);
  }

  #slice(node: Node, unit: Unit): Rendered {
    const text = this.#source.slice(node.start, node.end);
    return this.#parenthesized(unit, node, {
      anchors: [{ end: text.length, node, start: 0 }],
      text,
    });
  }

  #parenthesized(unit: Unit, node: Node, rendered: Rendered): Rendered {
    if (this.#parenthesize && unit === "Expression" && !bare.has(node.type)) {
      return shifted(rendered, "(", ")");
    }
    return rendered;
  }

  text(printed: Printed, value: unknown, head = false): Rendered | undefined {
    if (printed !== "Program" && printed !== "Statements" && this.#original(value)) {
      return this.#slice(value, printed);
    }
    if (printed !== "Expression" || !isNode(value)) {
      return this.#printed(printed, value);
    }
    const rendered = this.#expression(value, head);
    if (rendered === undefined) {
      return undefined;
    }
    return this.#parenthesized(printed, value, rendered);
  }

  #expression(value: Node, head: boolean): Rendered | undefined {
    if (head) {
      return this.#head(value);
    }
    return this.#printed("Expression", value);
  }

  #head(value: Node): Rendered | undefined {
    const statement = { directive: null, expression: value, type: "ExpressionStatement" };
    const rendered = this.#printed("Statement", statement);
    if (rendered?.text.endsWith(";")) {
      return { anchors: rendered.anchors, text: rendered.text.slice(0, -1) };
    }
    return undefined;
  }

  #printed(printed: Printed, value: unknown): Rendered | undefined {
    const pieces: { readonly name: string; readonly unit: Unit; readonly node: Node }[] = [];
    const json = serialize(
      printed,
      value,
      (node, unit) => {
        if (!this.#objects.has(node) || node.type === "Identifier") {
          return node;
        }
        const name = `${this.#prefix}${pieces.length}_`;
        pieces.push({ name, node, unit });
        return placeholder(unit, name);
      },
      this.#spelling,
    );
    const output = printJson(json);
    if (output === undefined) {
      if (pieces.length === 0) {
        return undefined;
      }
      return this.#whole(printed, value);
    }
    const trimmed = output.trimEnd();
    const found: { readonly at: number; readonly length: number; readonly node: Node }[] = [];
    for (const { name, node, unit } of pieces) {
      const place = located(trimmed, name, unit);
      if (place === undefined) {
        return this.#whole(printed, value);
      }
      const [at, length] = place;
      found.push({ at, length, node });
    }
    found.sort((left, right) => left.at - right.at);
    const anchors: Anchor[] = [];
    let text = "";
    let position = 0;
    for (const { at, length, node } of found) {
      text += trimmed.slice(position, at);
      const slice = this.#source.slice(node.start, node.end);
      anchors.push({ end: text.length + slice.length, node, start: text.length });
      text += slice;
      position = at + length;
    }
    text += trimmed.slice(position);
    return { anchors, text };
  }

  #whole(printed: Printed, value: unknown): Rendered | undefined {
    const text = printJson(serialize(printed, value, (node) => node, this.#spelling))?.trimEnd();
    if (text === undefined) {
      return undefined;
    }
    return { anchors: [], text };
  }
}
