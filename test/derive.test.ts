import { expect, it } from "vitest";
import { derive } from "../packages/translator/src/derive.ts";

const translate = (source: string) => derive(source, { check: true });

it("calls the runtime through the instance", () => {
  const source = `import { type Program, Tsa } from "@misskey-dev/tsa-runtime";
export class Rule extends Tsa {
  check(ast: Program) {
    this.walk(ast, (node) => {
      if (node #= #<CallExpression>{ f(#(const found)) }) return #<Expression>{ g(#(found)) };
    });
  }
}
`;
  const derived = translate(source);
  expect(derived.failures).toEqual([]);
  expect(derived.code).toBe(`import { type Program, Tsa } from "@misskey-dev/tsa-runtime";
import { runtime as a } from "@misskey-dev/tsa-runtime";
import type * as r from "@misskey-dev/tsa-runtime";
import type { connection as l, Instance, Chain, Concrete, Returned, Member, Argument, CallExpression, IdentifierReference, Expression } from "@misskey-dev/tsa-runtime";
const n = Tsa;
abstract class t extends n {}
interface i extends r.Lambda {
\treadonly instance: Instance<this["self"], o<this["library"], this["self"]> & Chain<typeof t, this["library"], typeof n>>;
\treadonly concrete?: true;
}
abstract class o<
\te,
\ts
> {
\tcheck(ast: Concrete<Program, e>): Concrete<Returned<Member<s, "check">>, e> {
\t\tthrow null;
\t}
}
export class Rule extends n {
\tcheck(ast: Program) {
\t\tconst e = this[a];
\t\tthis.walk(ast, (node) => {
\t\t\tlet s;
\t\t\t{
\t\t\t\tlet found!: Argument;
\t\t\t\tif (s = node, e.isCallExpression(s) && e.callExpressionTypeArguments(s as CallExpression) == null && !e.callExpressionOptional(s as CallExpression) && e.isIdentifier(e.callExpressionCallee(s as CallExpression)) && e.identifierName(e.callExpressionCallee(s as CallExpression) as IdentifierReference) === "f" && !e.identifierOptional(e.callExpressionCallee(s as CallExpression) as IdentifierReference) && e.identifierTypeAnnotation(e.callExpressionCallee(s as CallExpression) as IdentifierReference) == null && (e.identifierDecorators(e.callExpressionCallee(s as CallExpression) as IdentifierReference) == null || e.identifierDecorators(e.callExpressionCallee(s as CallExpression) as IdentifierReference)!.length === 0) && e.callExpressionArguments(s as CallExpression)!.length === 1 && e.callExpressionArguments(s as CallExpression)![0]! != null && (found = e.callExpressionArguments(s as CallExpression)![0]! as Argument, true)) return false && (() => async function* (this: any) {
\t\t\t\t\tvar c: any;
\t\t\t\t\t{
\t\t\t\t\t\tlet g!: p;
\t\t\t\t\t\tg(c);
\t\t\t\t\t}
\t\t\t\t})() || ((e.createCallExpression({
\t\t\t\t\tcallee: e.createIdentifierReference({
\t\t\t\t\t\tdecorators: [],
\t\t\t\t\t\tname: "g",
\t\t\t\t\t\toptional: false,
\t\t\t\t\t\ttypeAnnotation: null
\t\t\t\t\t}),
\t\t\t\t\ttypeArguments: null,
\t\t\t\t\targuments: [found],
\t\t\t\t\toptional: false
\t\t\t\t}) satisfies Expression) as unknown) as Expression;
\t\t\t}
\t\t});
\t}
\tdeclare readonly [l]?: i;
}
type p = typeof g;
`);
  const found = source.indexOf("found");
  const declaration = derived.code.indexOf("found");
  expect(derived.mappings).toContainEqual({
    checked: true,
    generated: declaration,
    generatedLength: "found".length,
    quoted: false,
    source: found,
    sourceLength: "found".length,
    verbatim: true,
  });
  expect(derived.mappings).toContainEqual({
    checked: true,
    generated: derived.code.indexOf("g(c)"),
    generatedLength: "g".length,
    quoted: true,
    source: source.indexOf("g("),
    sourceLength: "g".length,
    verbatim: true,
  });
});

it("ignores the quote text and its holes in the check and keeps the holes it builds", () => {
  const derived = translate(`import { Tsa } from "@misskey-dev/tsa-runtime";
export class Rule extends Tsa {
  build(found: Node) {
    return #<Expression>{ g(#(found)) };
  }
}
`);
  const call = derived.code.indexOf("g(l)");
  const hole = call + "g(".length;
  const built = derived.code.indexOf("[found]") + "[".length;
  const within = (offset: number) =>
    derived.ignored.some((range) => range.start <= offset && offset < range.end);
  expect(within(call)).toBe(true);
  expect(within(hole)).toBe(true);
  expect(within(built)).toBe(false);
});

it("checks the statements of a quote that a declared type reaches", () => {
  const derived = translate(`import { Tsa, declare } from "@misskey-dev/tsa-runtime";
@declare(#{ let point: { x: number }; })
export class Rule extends Tsa {
  build() {
    return #<Statement[]>{ const copy = point; if (copy.x) { first(); } second(); };
  }
}
`);
  const within = (text: string) => {
    const offset = derived.code.indexOf(text);
    expect(offset).not.toBe(-1);
    return derived.ignored.some((range) => range.start <= offset && offset < range.end);
  };
  expect(within("point;")).toBe(false);
  expect(within("copy.x")).toBe(false);
  expect(within("first()")).toBe(true);
  expect(within("second()")).toBe(true);
});

it("reports quotes outside the bodies and initializers of class members", () => {
  const source = `import { Tsa } from "@misskey-dev/tsa-runtime";
class Rule extends Tsa {
  value = #<Expression>{ 1 };
  static shared = #<Expression>{ 2 };
  get current() {
    return #<Expression>{ 3 };
  }
  static {
    #<Expression>{ 4 };
  }
  [#<Expression>{ 5 } as never]() {}
  method(parameter = #<Expression>{ 6 }) {
    return parameter;
  }
}
export const outside = #<Expression>{ 7 };
`;
  const derived = translate(source);
  expect(
    derived.failures.map((failure) => [
      failure.kind,
      source.slice(failure.start, failure.end),
      failure.argument,
    ]),
  ).toEqual([
    ["QuoteOutsideMember", "#<Expression>{ 5 }", ""],
    ["QuoteOutsideMember", "#<Expression>{ 6 }", ""],
    ["QuoteOutsideMember", "#<Expression>{ 7 }", ""],
  ]);
});

it("reports patterns the translator refuses", () => {
  const source = `import { Tsa } from "@misskey-dev/tsa-runtime";
class Rule extends Tsa {
  check(node: unknown) {
    if (node #= #<Expression>{ f(#<Expression[]>(node)) }) {}
  }
}
`;
  const derived = translate(source);
  expect(
    derived.failures.map((failure) => [
      failure.kind,
      source.slice(failure.start, failure.end),
      failure.argument,
    ]),
  ).toEqual([["TypedHoleMismatch", "#<Expression[]>(node)", "#<Expression[]>(node)"]]);
});

it("removes declares and the imports only they use from the code to check and to run", () => {
  const source = `import { type Expression, Tsa, declare as d } from "@misskey-dev/tsa-runtime";
import { declare } from "@misskey-dev/tsa-runtime";
@d(#{ let size: number; })
export class Rule extends Tsa {
  @declare(#{ let name: string; })
  build(): Expression {
    return #<Expression>{ size + name.length };
  }
}
`;
  for (const check of [true, false]) {
    const derived = derive(source, { check });
    expect(derived.failures).toEqual([]);
    expect(derived.code).toContain(
      'import { type Expression, Tsa } from "@misskey-dev/tsa-runtime";',
    );
    expect(derived.code).toContain('import "@misskey-dev/tsa-runtime";');
    expect(derived.code).not.toMatch(/@d\(|@declare\(|\{ declare \}/u);
  }
});

it("gives the subclass a decorator connects the types of its connection", () => {
  const source = `import { oxc } from "@misskey-dev/tsa-oxc";
import * as connections from "./connections.ts";
import { Rule } from "./rule.tsa";
@oxc
export class Oxc extends Rule {}
@connections.oxc({ preserveParens: false })
export class Omitting extends Rule {}
`;
  const checked = derive(source, { check: true });
  expect(checked.failures).toEqual([]);
  expect(checked.code).toContain(
    'import type { connection as o, Instance, Chain, Connected } from "@misskey-dev/tsa-runtime";',
  );
  expect(checked.code).toContain(`const e = Rule;
abstract class t extends e {}
interface r extends a.Lambda {
\treadonly instance: Instance<this["self"], c<this["library"], this["self"]> & Chain<typeof t, this["library"], typeof e>>;
\treadonly concrete?: true;
}
abstract class c<
\ty,
\td
> {}
export @oxc class Oxc extends (() => {
\tabstract class Rule extends ((t as unknown) as Connected<typeof t, typeof oxc, typeof e>) {}
\treturn Rule;
})() {`);
  expect(checked.code).toContain(`const s = Rule;
abstract class n extends s {}
interface i extends a.Lambda {
\treadonly instance: Instance<this["self"], l<this["library"], this["self"]> & Chain<typeof n, this["library"], typeof s>>;
\treadonly concrete?: true;
}
abstract class l<
\ty,
\td
> {}
export @connections.oxc({ preserveParens: false }) class Omitting extends (() => {
\tabstract class Rule extends ((n as unknown) as Connected<typeof n, typeof connections.oxc, typeof s>) {}
\treturn Rule;
})() {`);
  const run = derive(source, { check: false });
  expect(run.failures).toEqual([]);
  expect(run.code).not.toContain("Connected");
  expect(run.code).toContain("Oxc = class extends Rule {");
  expect(run.code).toContain("Omitting = class extends Rule {");
});

it("reads a decorator as a declare only through the import from the runtime", () => {
  const source = `import { declare } from "elsewhere";
import { Tsa } from "@misskey-dev/tsa-runtime";
class Rule extends Tsa {
  @declare(#{ let size: number; })
  build() {
    return #<Expression>{ size };
  }
}
`;
  const derived = translate(source);
  expect(
    derived.failures.map((failure) => [failure.kind, source.slice(failure.start, failure.end)]),
  ).toEqual([["QuoteOutsideMember", "#{ let size: number; }"]]);
  expect(derived.code).toContain('import { declare } from "elsewhere";');
});

it("reports declare quotes it cannot read", () => {
  const source = `import { Tsa, declare } from "@misskey-dev/tsa-runtime";
@declare(#<Expression>{ x })
@declare(#<Statement[]>{ #(const x); })
@declare(#{ #(const y); })
class Rule extends Tsa {}
`;
  const derived = translate(source);
  expect(
    derived.failures.map((failure) => [failure.kind, source.slice(failure.start, failure.end)]),
  ).toEqual([["QuoteOutsideMember", "#<Expression>{ x }"]]);
  expect(derived.errors.map((error) => [error.kind, source.slice(error.start, error.end)])).toEqual(
    [
      ["PatternHoleInQuote", "#(const x)"],
      ["PatternHoleInQuote", "#(const y)"],
    ],
  );
});

it("links a declared module to the imports through the label of its name", () => {
  const source = `import { Tsa, declare } from "@misskey-dev/tsa-runtime";
const types: symbol = Symbol();
@declare(#{ declare module #<StringLiteral>(types: void) { const size: number; } })
class Rule extends Tsa {
  build(path: string) {
    return #<Statement[]>{ import { size, absent } from #<StringLiteral>(types: path); };
  }
}
`;
  const derived = translate(source);
  expect(
    derived.failures.map((failure) => [
      failure.kind,
      source.slice(failure.start, failure.end),
      failure.module,
    ]),
  ).toEqual([["NoExportedMember", "absent", "#<StringLiteral>(types: path)"]]);
});

it("links declared modules to the imports through names written with escapes", () => {
  const source = `import { Tsa, declare } from "@misskey-dev/tsa-runtime";
const types: symbol = Symbol();
@declare(#{ declare module #<StringLiteral>(\\u0074ypes: void) { const size: number; } })
class Labelled extends Tsa {
  build(path: string) {
    return #<Statement[]>{ import { size, absent } from #<StringLiteral>(types: path); };
  }
}
class Named extends Tsa {
  @declare(#{ declare module #<StringLiteral>(\\u{70}ath) { const size: number; } })
  build(path: string) {
    return #<Statement[]>{ import { size, missing } from #<StringLiteral>(path); };
  }
}
`;
  const derived = translate(source);
  expect(
    derived.failures.map((failure) => [failure.kind, source.slice(failure.start, failure.end)]),
  ).toEqual([
    ["NoExportedMember", "absent"],
    ["NoExportedMember", "missing"],
  ]);
});

it("links only the listed exports of a declared module with export lists", () => {
  const source = `import { Tsa, declare } from "@misskey-dev/tsa-runtime";
class Rule extends Tsa {
  @declare(#{
    declare module #<StringLiteral>(path) {
      const x: number;
      const y: number;
      export { x as "x-x", y };
    }
  })
  build(path: string) {
    return #<Statement[]>{ import { "x-x" as z, y, x } from #<StringLiteral>(path); };
  }
}
`;
  const derived = translate(source);
  expect(
    derived.failures.map((failure) => [failure.kind, source.slice(failure.start, failure.end)]),
  ).toEqual([["NoExportedMember", "x"]]);
});

it("skips comments before the parenthesis of a hole", () => {
  const source = (hole: string) => `import { type Expression, Tsa } from "@misskey-dev/tsa-runtime";
export class Rules extends Tsa {
  temporary(tmp: symbol, value: Expression) {
    return #<Expression>{ f(#(tmp: void), ${hole}) };
  }
}
`;
  const plain = translate(source("#<Expression>(value)"));
  const commented = translate(source("#<Expression>/*(*/(value)"));
  expect(commented.failures).toEqual([]);
  expect(commented.code).toBe(plain.code);
});

it("leaves the classes of ambient module declarations as they are", () => {
  const source = `declare module "ambient" {
  export class Holder extends Array<string> {
    take(): string;
  }
}
declare global {
  class Global extends Array<string> {
    take(): string;
  }
}
`;
  const derived = translate(source);
  expect(derived.failures).toEqual([]);
  expect(derived.code).toBe(`${source}export {};\n`);
});

it("compares the keys of class members by their structure", () => {
  const source = `export class Spaced {
  [Symbol.iterator](): Iterator<number>;
  [Symbol . iterator](): Iterator<number> {
    return [1][Symbol.iterator]();
  }
}
export class Hidden {
  private [Symbol.iterator](): Iterator<number>;
  private [Symbol . iterator](): Iterator<number> {
    return [1][Symbol.iterator]();
  }
}
export class Surrogates {
  private "\\ud800" = 1;
  private "\\udc00" = 2;
}
`;
  const derived = translate(source);
  expect(derived.failures).toEqual([]);
  const hidden = "declare private [Symbol.iterator]: unknown;";
  expect(derived.code).toContain("[Symbol.iterator](...args: unknown[]): unknown {");
  expect(derived.code).toContain(hidden);
  expect(derived.code.indexOf(hidden)).toBe(derived.code.lastIndexOf(hidden));
  expect(derived.code).toContain('declare private "\\ud800": unknown;');
  expect(derived.code).toContain('declare private "\\udc00": unknown;');
});
