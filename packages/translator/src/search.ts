import {
  type CaptureHole,
  type Code,
  type Site,
  SiteFailure,
  type SiteFailureKind,
} from "./site.ts";
import { type Construct, type Node, type Reading, readings } from "./parser.ts";
import { Defect, type estree } from "@misskey-dev/tsa-runtime";
import {
  arrayExpression,
  arrowFunctionExpression,
  assignmentExpression,
  bindingIdentifier,
  booleanLiteral,
  callExpression,
  conditionalExpression,
  identifierReference,
  nullLiteral,
  numericLiteral,
  sequenceExpression,
  tsQualifiedName,
  tsTypeReference,
  unaryExpression,
} from "./factory.ts";
import { build, match } from "./emitter.ts";
import { children, goal, isNode, owners, siteSlots } from "./slots.ts";
import { exchangeText, serializable } from "./memory.ts";

export type SearchField = "pattern" | "replacement";

export type SearchLang = "ts" | "tsx";

export interface SearchOptions {
  readonly lang?: SearchLang;
}

export interface SearchFailure {
  readonly field: SearchField;
  readonly kind: SiteFailureKind | "Unreadable";
  readonly start: number;
  readonly end: number;
  readonly argument: string;
}

export interface SearchCode {
  readonly code: string;
  readonly failures: readonly SearchFailure[];
}

const placeholder = "#";

const key = (node: { readonly start: number; readonly end: number }): string =>
  `${node.start}:${node.end}`;

const root = (reading: Reading, text: string): Construct => {
  const whole = reading.constructs.find(
    (construct) => construct.atom.start === 0 && construct.atom.end === text.length,
  );
  if (whole === undefined) {
    throw new Defect();
  }
  return whole;
};

const rootNode = (reading: Reading, text: string): Node | undefined =>
  root(reading, text).body[0] ?? undefined;

const sameSpanTypes = (node: Node): string[] => {
  const types: string[] = [];
  let current: Node | undefined = node;
  while (current !== undefined) {
    const outer: Node = current;
    current = children(outer).find((child) => key(child) === key(outer));
    if (current !== undefined) {
      types.push(current.type);
    }
  }
  return types;
};

const innermost = (found: readonly Reading[], text: string): Reading[] => {
  const roots = new Set(found.map((reading) => rootNode(reading, text)?.type));
  return found.filter((reading) => {
    const node = rootNode(reading, text);
    return node !== undefined && !sameSpanTypes(node).some((type) => roots.has(type));
  });
};

const typeOnly = new Set([
  "TSAsExpression",
  "TSInstantiationExpression",
  "TSNonNullExpression",
  "TSSatisfiesExpression",
  "TSTypeAssertion",
]);

const typeFields = new Set(["returnType", "typeAnnotation", "typeArguments", "typeParameters"]);

const untyped = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    return value.map(untyped);
  }
  if (!isNode(value)) {
    return value;
  }
  if (typeOnly.has(value.type)) {
    return untyped(value.expression);
  }
  return Object.fromEntries(
    Object.entries(value).map(([name, field]) => {
      if (typeFields.has(name)) {
        return [name, null];
      }
      return [name, untyped(field)];
    }),
  );
};

const print = (program: estree.Program): string =>
  exchangeText(
    [JSON.stringify({ kind: "Program", value: untyped(program) }, serializable)],
    (exports, [pointer, length], output) => exports.print(pointer!, length!, output),
  );

export const searchCode = (
  pattern: string,
  replacement?: string,
  options: SearchOptions = {},
): SearchCode => {
  const found = readings(pattern, replacement ?? null, options.lang ?? "ts");
  const named = (name: string): string => `${found.prefix}${name}`;
  const failures = new Map<string, SearchFailure>();
  const fail = (failure: SearchFailure): void => {
    failures.set(`${failure.field}:${failure.kind}:${key(failure)}`, failure);
  };
  const modules = new Map<string, estree.Expression>();
  const fieldText = (field: SearchField): string => {
    if (field === "pattern") {
      return pattern;
    }
    return replacement ?? "";
  };
  const unreadable = (field: SearchField, text: string): void => {
    fail({ argument: text, end: text.length, field, kind: "Unreadable", start: 0 });
  };
  const patterns = innermost(found.pattern, pattern);
  if (patterns.length === 0) {
    unreadable("pattern", pattern);
  }
  const replacements = new Map<string, Reading>();
  if (replacement !== undefined && found.replacement !== null) {
    for (const reading of found.replacement) {
      replacements.set(goal(root(reading, replacement)), reading);
    }
    if (replacements.size === 0) {
      unreadable("replacement", replacement);
    }
  }
  const emitted = (
    reading: Reading,
    text: string,
    names: Set<string>,
    labels: Set<string>,
    subject?: estree.Expression,
  ): estree.Expression => {
    const owned = owners(reading.holes, reading.constructs);
    const nested = new Map(reading.constructs.map((construct) => [key(construct), construct]));
    const hosted = (value: unknown): unknown => {
      if (Array.isArray(value)) {
        return value.map(hosted);
      }
      if (!isNode(value)) {
        return value;
      }
      const construct = nested.get(key(value));
      if (value.type === "Identifier" && value.name === placeholder && construct !== undefined) {
        return expression(construct);
      }
      return Object.fromEntries(
        Object.entries(value).map(([name, field]) => [name, hosted(field)]),
      );
    };
    const expression = (construct: Construct, matched?: estree.Expression): estree.Expression => {
      const site: Site = {
        comments: reading.comments,
        construct,
        goal: goal(construct),
        holes: [...owned]
          .filter(([, owner]) => owner === construct)
          .map(([hole]) => hole)
          .toSorted((left, right) => left.start - right.start),
        text,
      };
      const slots = siteSlots(site);
      const code: Code = {
        capture(hole: CaptureHole, value: estree.Expression): estree.Expression {
          const { name } = hole.binding;
          if (typeof name !== "string") {
            throw new Defect();
          }
          names.add(name);
          return sequenceExpression([
            assignmentExpression(identifierReference(name), value),
            booleanLiteral(true),
          ]);
        },
        fail(range, kind, argument): never {
          throw new SiteFailure(range, kind, argument);
        },
        hole: (node) => slots.get(node),
        module(name, initializer) {
          const local = named(name);
          if (!modules.has(local)) {
            modules.set(local, initializer);
          }
          return identifierReference(local);
        },
        runtime: () => identifierReference(named("runtime")),
        type: (name) => tsTypeReference(tsQualifiedName(identifierReference(named("types")), name)),
        value(hole) {
          if (hole.kind === "Wildcard") {
            const { name } = hole.label;
            if (typeof name !== "string") {
              throw new Defect();
            }
            labels.add(name);
            return identifierReference(name);
          }
          return hosted(hole.expression) as estree.Expression;
        },
      };
      if (matched !== undefined) {
        return match(site, matched, code);
      }
      if (construct.subject === null) {
        return build(site, code);
      }
      return match(site, hosted(construct.subject) as estree.Expression, code);
    };
    return expression(root(reading, text), subject);
  };
  const attempt = <T>(field: SearchField, produce: () => T): T | undefined => {
    try {
      return produce();
    } catch (error) {
      if (!(error instanceof SiteFailure)) {
        throw error;
      }
      const text = fieldText(field);
      fail({
        argument: text.slice(error.range.start, error.range.end),
        end: error.range.end,
        field,
        kind: error.kind,
        start: error.range.start,
      });
      return undefined;
    }
  };
  const arms: estree.Expression[] = [];
  const usable = new Set<SearchField>();
  for (const reading of patterns) {
    const names = new Set<string>();
    const labels = new Set<string>();
    const test = attempt("pattern", () =>
      emitted(reading, pattern, names, labels, identifierReference(named("subject"))),
    );
    if (test !== undefined) {
      usable.add("pattern");
      const other = replacements.get(goal(root(reading, pattern)));
      let built: estree.Expression | undefined = undefined;
      if (other !== undefined && replacement !== undefined) {
        built = attempt("replacement", () => emitted(other, replacement, names, labels));
      }
      if (built !== undefined) {
        usable.add("replacement");
      }
      const symbols = [...labels].map((label) =>
        assignmentExpression(
          identifierReference(label),
          callExpression(identifierReference(named("symbol")), []),
        ),
      );
      let condition = test;
      if (symbols.length > 0) {
        condition = sequenceExpression([...symbols, test]);
      }
      arms.push(
        arrowFunctionExpression(
          [named("subject"), ...new Set([...names, ...labels])].map(bindingIdentifier),
          conditionalExpression(
            condition,
            built ?? nullLiteral(),
            unaryExpression("void", numericLiteral(0)),
          ),
        ),
      );
    }
  }
  const factory = arrowFunctionExpression(
    [bindingIdentifier(named("runtime")), bindingIdentifier(named("symbol"))],
    callExpression(
      arrowFunctionExpression([...modules.keys()].map(bindingIdentifier), arrayExpression(arms)),
      [...modules.values()],
    ),
  );
  const printed = print({
    body: [{ declaration: factory, exportKind: "value", type: "ExportDefaultDeclaration" }],
    hashbang: null,
    sourceType: "module",
    type: "Program",
  });
  return {
    code: printed,
    failures: [...failures.values()].filter(({ field }) => !usable.has(field)),
  };
};
