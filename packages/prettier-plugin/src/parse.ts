import {
  type Comment,
  type Construct,
  type Hole,
  type Parsed,
  type Span,
  parse,
} from "@misskey-dev/tsa-translator/parser";
import { type Host, hosts, memberWrappers, singleHosts, verbatimGoals } from "./goals.ts";

export interface Tree {
  type: string;
  start: number;
  end: number;
  comments?: Tree[];
  [key: string]: unknown;
}

export const isTree = (value: unknown): value is Tree =>
  typeof value === "object" && value !== null && typeof (value as Tree).type === "string";

const isPlaceholder = (node: Tree): boolean =>
  (node.type === "Identifier" && node.name === "#") ||
  (node.type === "Literal" && node.value === "#" && node.raw === null);

const pathStep = (container: object, key: string): string | number => {
  if (Array.isArray(container)) {
    return Number(key);
  }
  return key;
};

const holePath = (value: unknown, start: number): readonly (string | number)[] | undefined => {
  if (typeof value !== "object" || value === null) {
    return undefined;
  }
  if (isTree(value) && value.type === "TsaHole" && value.start === start) {
    return [];
  }
  for (const [key, child] of Object.entries(value)) {
    const found = holePath(child, start);
    if (found !== undefined) {
      return [pathStep(value, key), ...found];
    }
  }
  return undefined;
};

const goalHost = (goal: string, list: boolean): Host | undefined => {
  if (list) {
    return hosts[goal];
  }
  return singleHosts[goal];
};

const holeContentWrappers: Readonly<Record<"Expression" | "Spread", Host>> = {
  Expression: { key: "expression", type: "ParenthesizedExpression" },
  Spread: { key: "argument", type: "SpreadElement" },
};

class Conversion {
  readonly verbatim: Span[] = [];
  readonly #text: string;
  readonly #constructs: ReadonlyMap<string, Construct>;
  readonly #holes: ReadonlyMap<number, Hole>;
  readonly #holeSpans: ReadonlySet<string>;
  readonly #unknownGoals: ReadonlySet<number>;

  constructor(text: string, parsed: Parsed) {
    this.#text = text;
    this.#constructs = new Map(
      parsed.constructs.map((construct) => [`${construct.start}:${construct.end}`, construct]),
    );
    this.#holes = new Map(parsed.holes.map((hole) => [hole.start, hole]));
    this.#holeSpans = new Set(parsed.holes.map((hole) => `${hole.start}:${hole.end}`));
    this.#unknownGoals = new Set(
      parsed.errors.filter((error) => error.kind === "UnknownGoal").map((error) => error.start),
    );
  }

  convert(value: unknown): unknown {
    if (Array.isArray(value)) {
      return value.map((item) => this.convert(item));
    }
    if (!isTree(value)) {
      return value;
    }
    switch (value.type) {
      case "ParenthesizedExpression":
        return this.convert(value.expression);
      case "TSParenthesizedType":
        return this.convert(value.typeAnnotation);
      case "V8IntrinsicExpression":
        return this.#intrinsic(value);
    }
    if (isPlaceholder(value)) {
      const construct = this.#constructs.get(`${value.start}:${value.end}`);
      if (construct !== undefined) {
        return this.#construct(construct);
      }
      const hole = this.#holes.get(value.start);
      if (hole !== undefined) {
        return this.#hole(hole, value);
      }
    }
    const converted: Tree = { ...value };
    for (const [key, child] of Object.entries(value)) {
      converted[key] = this.convert(child);
    }
    if (this.#holeSpans.has(`${value.start}:${value.end}`)) {
      converted.tsaHolePath = holePath(converted, value.start);
      converted.tsaMember = memberWrappers.has(value.type);
    }
    return converted;
  }

  #intrinsic(value: Tree): Tree {
    const name = value.name as Tree;
    return {
      arguments: this.convert(value.arguments),
      callee: {
        end: name.end,
        name: name.name,
        start: name.start - 1,
        type: "V8IntrinsicIdentifier",
      },
      end: value.end,
      optional: false,
      start: value.start,
      type: "CallExpression",
      typeArguments: null,
    };
  }

  #construct(construct: Construct): Tree {
    const tsaType = this.convert(construct.typeAnnotation) as Tree | null;
    const opening = this.#text.indexOf("{", tsaType?.end ?? construct.atom.start);
    const goal = this.#goal(construct);
    const host = goalHost(goal, construct.list);
    const key = host?.key ?? "body";
    const atom: Tree = {
      end: construct.atom.end,
      goal,
      host: {
        end: construct.atom.end - 1,
        [key]: this.#body(construct, goal, opening),
        start: opening + 1,
        tsaHost: true,
        type: host?.type ?? "TsaBody",
      },
      list: construct.list,
      opening,
      start: construct.atom.start,
      tsaKey: key,
      tsaType,
      type: "TsaConstruct",
    };
    if (construct.subject === null) {
      return atom;
    }
    return {
      end: construct.end,
      left: this.convert(construct.subject),
      operator: "<",
      right: atom,
      start: construct.start,
      tsaMatch: true,
      type: "BinaryExpression",
    };
  }

  #goal(construct: Construct): string {
    if (
      construct.typeAnnotation !== null &&
      this.#unknownGoals.has(construct.typeAnnotation.start)
    ) {
      return "";
    }
    return construct.goal;
  }

  #body(construct: Construct, goal: string, opening: number): unknown {
    if (verbatimGoals.has(goal)) {
      this.verbatim.push({ end: construct.atom.end, start: opening });
      return [];
    }
    const converted = this.convert(construct.body) as readonly (Tree | null)[];
    const [program] = converted;
    if (goal === "Program" && isTree(program)) {
      return program.body;
    }
    return converted;
  }

  #hole(hole: Hole, placeholder: Tree): Tree {
    const { type: _type, name: _name, value: _value, raw: _raw, ...rest } = placeholder;
    const node: Tree = {
      ...(this.convert(rest) as Tree),
      kind: hole.kind,
      tsaLabel: this.convert(hole.label),
      tsaType: this.convert(hole.typeAnnotation),
      type: "TsaHole",
    };
    switch (hole.kind) {
      case "Expression":
      case "Spread": {
        const expression = this.convert(hole.expression) as Tree;
        const wrapper = holeContentWrappers[hole.kind];
        node.content = {
          end: expression.end,
          start: expression.start,
          tsaHost: true,
          type: wrapper.type,
          [wrapper.key]: expression,
        };
        break;
      }
      case "Capture":
      case "SpreadCapture":
        node.declaration = hole.declaration;
        node.binding = this.convert(hole.binding);
        break;
      case "Wildcard":
      case "Rest":
        break;
    }
    return node;
  }
}

const commentDelimiters: Readonly<Record<Comment["type"], readonly [string, string]>> = {
  Block: ["/*", "*/"],
  Line: ["//", ""],
};

const syntaxError = (message: string, start: number, text: string): Error => {
  const before = text.slice(0, start);
  return Object.assign(new SyntaxError(message), {
    loc: {
      start: { column: before.length - before.lastIndexOf("\n"), line: before.split("\n").length },
    },
  });
};

export const parseTsa = (text: string): Tree => {
  const parsed = parse(text);
  const [diagnostic] = parsed.diagnostics;
  if (diagnostic !== undefined) {
    throw syntaxError(diagnostic.message, diagnostic.labels[0]?.start ?? 0, text);
  }
  const conversion = new Conversion(text, parsed);
  const program = conversion.convert(parsed.program) as Tree;
  const hashbang = program.hashbang as Tree | null;
  const outside = (inner: Span): boolean =>
    !conversion.verbatim.some((span) => span.start <= inner.start && inner.end <= span.end);
  const comments: Tree[] = parsed.comments.filter(outside).map((comment) => {
    const [opener, closer] = commentDelimiters[comment.type];
    return {
      end: comment.end,
      start: comment.start,
      type: comment.type,
      value: text.slice(comment.start + opener.length, comment.end - closer.length),
    };
  });
  if (hashbang !== null) {
    comments.unshift({
      end: hashbang.end,
      start: hashbang.start,
      type: "Line",
      value: hashbang.value as string,
    });
  }
  return { ...program, comments, hashbang: null };
};
