import * as tsaOxc from "../packages/oxc/src/oxc.ts";
import { deriveOxc, expression, instantiate, printed, shape } from "./derive-oxc.ts";
import { expect, it } from "vitest";
import { runtime } from "../packages/runtime/src/runtime.ts";

interface Rewriting {
  readonly rewrite: (ast: tsaOxc.Program) => tsaOxc.Program;
}

it("rewrites calls through the oxc connection", () => {
  const derived = deriveOxc(`import { type Program, Tsa } from "@misskey-dev/tsa-runtime";
export class Rename extends Tsa {
  from = "foo";

  rewrite(ast: Program) {
    return this.walk(ast, (node) => {
      if (node #= #<CallExpression>{ #<IdentifierReference>(this.from)(#<IdentifierReference>(const name), #(...const rest)) }) {
        return #<Expression>{ bar(#<IdentifierReference>(name), #(...rest)) };
      }
    });
  }
}
`);
  expect(derived.failures).toEqual([]);
  expect(derived.code).toBe(`import { type Program, Tsa } from "@misskey-dev/tsa-runtime";
import { runtime as n } from "@misskey-dev/tsa-runtime";
import type * as i from "@misskey-dev/tsa-runtime";
import type { connection as a, Instance, Chain, Concrete, Member, Returned, Argument, CallExpression, IdentifierReference, Expression } from "@misskey-dev/tsa-runtime";
const r = Tsa;
abstract class t extends r {}
interface l extends i.Lambda {
\treadonly instance: Instance<this["self"], o<this["library"], this["self"]> & Chain<typeof t, this["library"], typeof r>>;
\treadonly concrete?: true;
}
abstract class o<
\te,
\ts
> {
\tdeclare from: Concrete<Member<s, "from">, e>;
\trewrite(ast: Concrete<Program, e>): Concrete<Returned<Member<s, "rewrite">>, e> {
\t\tthrow null;
\t}
}
export class Rename extends r {
\tfrom = "foo";
\trewrite(ast: Program) {
\t\tconst e = this[n];
\t\treturn this.walk(ast, (node) => {
\t\t\tlet s;
\t\t\t{
\t\t\t\tlet name!: string;
\t\t\t\tlet rest!: readonly Argument[];
\t\t\t\tif (s = node, e.isCallExpression(s) && e.callExpressionTypeArguments(s as CallExpression) == null && !e.callExpressionOptional(s as CallExpression) && e.isIdentifier(e.callExpressionCallee(s as CallExpression)) && !e.identifierOptional(e.callExpressionCallee(s as CallExpression) as IdentifierReference) && e.identifierTypeAnnotation(e.callExpressionCallee(s as CallExpression) as IdentifierReference) == null && (e.identifierDecorators(e.callExpressionCallee(s as CallExpression) as IdentifierReference) == null || e.identifierDecorators(e.callExpressionCallee(s as CallExpression) as IdentifierReference)!.length === 0) && e.identifierName(e.callExpressionCallee(s as CallExpression) as IdentifierReference) === this.from satisfies string && e.callExpressionArguments(s as CallExpression)!.length >= 1 && e.isIdentifier(e.callExpressionArguments(s as CallExpression)![0]!) && !e.identifierOptional(e.callExpressionArguments(s as CallExpression)![0]! as IdentifierReference) && e.identifierTypeAnnotation(e.callExpressionArguments(s as CallExpression)![0]! as IdentifierReference) == null && (e.identifierDecorators(e.callExpressionArguments(s as CallExpression)![0]! as IdentifierReference) == null || e.identifierDecorators(e.callExpressionArguments(s as CallExpression)![0]! as IdentifierReference)!.length === 0) && typeof e.identifierName(e.callExpressionArguments(s as CallExpression)![0]! as IdentifierReference) === "string" && (name = e.identifierName(e.callExpressionArguments(s as CallExpression)![0]! as IdentifierReference) as string, true) && (rest = e.callExpressionArguments(s as CallExpression)!.slice(1) as readonly Argument[], true)) {
\t\t\t\t\treturn false && (() => async function* (this: any) {
\t\t\t\t\t\tvar f: any;
\t\t\t\t\t\tvar c: any;
\t\t\t\t\t\t{
\t\t\t\t\t\t\tlet bar!: p;
\t\t\t\t\t\t\t(bar as any)(f, ...c);
\t\t\t\t\t\t}
\t\t\t\t\t})() || ((e.createCallExpression({
\t\t\t\t\t\tcallee: e.createIdentifierReference({
\t\t\t\t\t\t\tdecorators: [],
\t\t\t\t\t\t\tname: "bar",
\t\t\t\t\t\t\toptional: false,
\t\t\t\t\t\t\ttypeAnnotation: null
\t\t\t\t\t\t}),
\t\t\t\t\t\ttypeArguments: null,
\t\t\t\t\t\targuments: [e.createIdentifierReference({
\t\t\t\t\t\t\tdecorators: [],
\t\t\t\t\t\t\tname: e.terminal("IdentifierReference", name satisfies string),
\t\t\t\t\t\t\toptional: false,
\t\t\t\t\t\t\ttypeAnnotation: null
\t\t\t\t\t\t}), ...rest],
\t\t\t\t\t\toptional: false
\t\t\t\t\t}) satisfies Expression) as unknown) as Expression;
\t\t\t\t}
\t\t\t}
\t\t});
\t}
\tdeclare readonly [a]?: l;
}
type p = typeof bar;
`);
});

it("builds regular expressions, bigints and templates through the oxc connection", () => {
  const derived = deriveOxc(`import { Tsa } from "@misskey-dev/tsa-runtime";
export class Literals extends Tsa {
  build(inner: unknown) {
    return #<Expression>{ /ab+c/g.test(\`x\${#<Expression>(inner)}y\`, 1n) };
  }
}
`);
  expect(derived.failures).toEqual([]);
  expect(derived.code).toBe(`import { Tsa } from "@misskey-dev/tsa-runtime";
import { runtime as a } from "@misskey-dev/tsa-runtime";
import type * as s from "@misskey-dev/tsa-runtime";
import type { connection as n, Instance, Chain, Concrete, Returned, Member, Expression } from "@misskey-dev/tsa-runtime";
const t = Tsa;
abstract class r extends t {}
interface i extends s.Lambda {
\treadonly instance: Instance<this["self"], o<this["library"], this["self"]> & Chain<typeof r, this["library"], typeof t>>;
\treadonly concrete?: true;
}
abstract class o<
\te,
\tl
> {
\tbuild(inner: unknown): Concrete<Returned<Member<l, "build">>, e> {
\t\tthrow null;
\t}
}
export class Literals extends t {
\tbuild(inner: unknown) {
\t\tconst e = this[a];
\t\treturn false && (() => async function* (this: any) {
\t\t\tvar l: any;
\t\t\t{
\t\t\t\t/ab+c/g.test(\`x\${l}y\`, 1n);
\t\t\t}
\t\t})() || ((e.createCallExpression({
\t\t\tcallee: e.createStaticMemberExpression({
\t\t\t\tobject: e.createRegExpLiteral({
\t\t\t\t\tvalue: /ab+c/g,
\t\t\t\t\traw: "/ab+c/g",
\t\t\t\t\tregex: {
\t\t\t\t\t\tpattern: "ab+c",
\t\t\t\t\t\tflags: "g"
\t\t\t\t\t}
\t\t\t\t}),
\t\t\t\tproperty: e.createIdentifierName({
\t\t\t\t\tdecorators: [],
\t\t\t\t\tname: "test",
\t\t\t\t\toptional: false,
\t\t\t\t\ttypeAnnotation: null
\t\t\t\t}),
\t\t\t\toptional: false,
\t\t\t\tcomputed: false
\t\t\t}),
\t\t\ttypeArguments: null,
\t\t\targuments: [e.createTemplateLiteral({
\t\t\t\tquasis: [e.createTemplateElement({
\t\t\t\t\tvalue: {
\t\t\t\t\t\traw: "x",
\t\t\t\t\t\tcooked: "x"
\t\t\t\t\t},
\t\t\t\t\ttail: false
\t\t\t\t}), e.createTemplateElement({
\t\t\t\t\tvalue: {
\t\t\t\t\t\traw: "y",
\t\t\t\t\t\tcooked: "y"
\t\t\t\t\t},
\t\t\t\t\ttail: true
\t\t\t\t})],
\t\t\t\texpressions: [inner satisfies Expression]
\t\t\t}), e.createBigIntLiteral({
\t\t\t\tvalue: 1n,
\t\t\t\traw: "1n",
\t\t\t\tbigint: "1"
\t\t\t})],
\t\t\toptional: false
\t\t}) satisfies Expression) as unknown) as Expression;
\t}
\tdeclare readonly [n]?: i;
}
`);
});

it("matches statement lists through the oxc connection", () => {
  const derived = deriveOxc(`import { type BlockStatement, Tsa } from "@misskey-dev/tsa-runtime";
export class Lists extends Tsa {
  check(block: BlockStatement) {
    if (block.body #= #<Statement[]>{ #<ExpressionStatement>(const first)
      #<Statement>(...const others) }) {
      return [first, others];
    }
  }
}
`);
  expect(derived.failures).toEqual([]);
  expect(derived.code).toBe(`import { type BlockStatement, Tsa } from "@misskey-dev/tsa-runtime";
import { runtime as a } from "@misskey-dev/tsa-runtime";
import type * as r from "@misskey-dev/tsa-runtime";
import type { connection as s, Instance, Chain, Concrete, Returned, Member, ExpressionStatement, Statement, Directive } from "@misskey-dev/tsa-runtime";
const statementTypes = new Set([
\t"BreakStatement",
\t"ContinueStatement",
\t"DebuggerStatement",
\t"DoWhileStatement",
\t"EmptyStatement",
\t"ForInStatement",
\t"ForOfStatement",
\t"ForStatement",
\t"IfStatement",
\t"LabeledStatement",
\t"ReturnStatement",
\t"SwitchStatement",
\t"ThrowStatement",
\t"TryStatement",
\t"WhileStatement",
\t"WithStatement",
\t"VariableDeclaration",
\t"FunctionDeclaration",
\t"TSDeclareFunction",
\t"ClassDeclaration",
\t"TSTypeAliasDeclaration",
\t"TSInterfaceDeclaration",
\t"TSEnumDeclaration",
\t"TSModuleDeclaration",
\t"TSImportEqualsDeclaration",
\t"ImportDeclaration",
\t"ExportAllDeclaration",
\t"ExportDefaultDeclaration",
\t"ExportNamedDeclaration",
\t"TSExportAssignment",
\t"TSNamespaceExportDeclaration"
]);
const n = Tsa;
abstract class i extends n {}
interface o extends r.Lambda {
\treadonly instance: Instance<this["self"], m<this["library"], this["self"]> & Chain<typeof i, this["library"], typeof n>>;
\treadonly concrete?: true;
}
abstract class m<
\te,
\tt
> {
\tcheck(block: Concrete<BlockStatement, e>): Concrete<Returned<Member<t, "check">>, e> {
\t\tthrow null;
\t}
}
export class Lists extends n {
\tcheck(block: BlockStatement) {
\t\tconst e = this[a];
\t\tlet t;
\t\t{
\t\t\tlet first!: ExpressionStatement;
\t\t\tlet others!: readonly Statement[];
\t\t\tif (t = block.body, t!.length >= 1 && e.standsAs(t![0]!, "Statement") && e.isExpressionStatement(t![0]!) && typeof e.expressionStatementDirective(t![0]! as Directive | ExpressionStatement) !== "string" && (first = t![0]! as ExpressionStatement, true) && t!.slice(1).every((element) => e.tagIn(element, statementTypes) || e.isBlockStatement(element) && e.placed(element, ["BlockStatement"]) || e.isExpressionStatement(element) && typeof e.expressionStatementDirective(element as Directive | ExpressionStatement) !== "string") && (others = t!.slice(1) as readonly Statement[], true)) {
\t\t\t\treturn [first, others];
\t\t\t}
\t\t}
\t}
\tdeclare readonly [s]?: o;
}
`);
});

it("reports patterns the oxc connection refuses", () => {
  const source = `import { Tsa } from "@misskey-dev/tsa-runtime";
export class Wrong extends Tsa {
  check(node: unknown) {
    if (node #= #<Statement[]>{ #<ExpressionStatement>(const first); }) {}
    if (node #= #<Expression>{ f(#<Expression[]>(const all)) }) {}
    if (node #= #<Expression>{ f(#<string>(const text)) }) {}
    if (node #= #<Expression>{ f(#<Nothing>(const none)) }) {}
    if (node #= #<Expression>{ f(#(node)) }) {}
    if (node #= #<Expression>{ f(#(...node)) }) {}
    if (node #= #<Expression>{ f(#(...const xs), #(const x)) }) {}
    if (node #= #<Expression>{ #(...const xs).y }) {}
    const built = #<Expression>{ f(#(const x)) };
  }
}
`;
  const derived = deriveOxc(source);
  expect(
    derived.failures.map((failure) => [
      failure.kind,
      source.slice(failure.start, failure.end),
      failure.argument,
    ]),
  ).toEqual([
    [
      "TypedHoleMismatch",
      "#<ExpressionStatement>(const first)",
      "#<ExpressionStatement>(const first)",
    ],
    ["TypedHoleMismatch", "#<Expression[]>(const all)", "#<Expression[]>(const all)"],
    ["HoleTypeForm", "string", "string"],
    ["UnknownGoal", "Nothing", "Nothing"],
    ["ValueHoleInPattern", "#(node)", "#(node)"],
    ["RestPosition", "#(...const xs)", "#(...const xs)"],
    ["SpreadOutsideList", "#(...const xs)", "#(...const xs)"],
  ]);
  expect(derived.errors.map((error) => [error.kind, source.slice(error.start, error.end)])).toEqual(
    [
      ["QuoteHoleInPattern", "#(...node)"],
      ["PatternHoleInQuote", "#(const x)"],
    ],
  );
});

it("types a labelled hole with the declare of its label", () => {
  const derived = deriveOxc(`import type { Expression } from "@misskey-dev/tsa-runtime";
import { Tsa, declare } from "@misskey-dev/tsa-runtime";
export class Moved extends Tsa {
  @declare(#{ interface Point { x: number } let #(p: void): Point; })
  x(p: symbol, e: Expression) {
    return #<Expression>{ #(p: e).x };
  }
}
`);
  expect(derived.failures).toEqual([]);
  expect(derived.code)
    .toBe(`import type { Expression, Instance, Chain, Concrete, Returned, Member } from "@misskey-dev/tsa-runtime";
import { Tsa } from "@misskey-dev/tsa-runtime";
import { runtime as n } from "@misskey-dev/tsa-runtime";
import type * as r from "@misskey-dev/tsa-runtime";
import type { connection as a } from "@misskey-dev/tsa-runtime";
const t = Tsa;
abstract class i extends t {}
interface o extends r.Lambda {
\treadonly instance: Instance<this["self"], m<this["library"], this["self"]> & Chain<typeof i, this["library"], typeof t>>;
\treadonly concrete?: true;
}
abstract class m<
\ts,
\tc
> {
\tx(p: symbol, e: Concrete<Expression, s>): Concrete<Returned<Member<c, "x">>, s> {
\t\tthrow null;
\t}
}
export class Moved extends t {
\tx(p: symbol, e: Expression) {
\t\tconst s = this[n];
\t\treturn false && ((c) => {
\t\t\tinterface Point {
\t\t\t\tx: number;
\t\t\t}
\t\t\tdeclare let p: Point;
\t\t\treturn async function* (this: any) {
\t\t\t\t{
\t\t\t\t\tp.x;
\t\t\t\t}
\t\t\t};
\t\t})(p satisfies symbol) || ((s.createStaticMemberExpression({
\t\t\tobject: e,
\t\t\tproperty: s.createIdentifierName({
\t\t\t\tdecorators: [],
\t\t\t\tname: "x",
\t\t\t\toptional: false,
\t\t\t\ttypeAnnotation: null
\t\t\t}),
\t\t\toptional: false,
\t\t\tcomputed: false
\t\t}) satisfies Expression) as unknown) as Expression;
\t}
\tdeclare readonly [a]?: o;
}
declare namespace l {
\tinterface Point {
\t\tx: number;
\t}
\tlet p: Point;
}
`);
});

it("refuses a label where the hole stands for a string", () => {
  const source = `import { Tsa } from "@misskey-dev/tsa-runtime";
export class Wrong extends Tsa {
  build(l: symbol) {
    return #<Expression>{ f(#<StringLiteral>(l: void)) };
  }
}
`;
  expect(
    deriveOxc(source).failures.map((failure) => [
      failure.kind,
      source.slice(failure.start, failure.end),
    ]),
  ).toEqual([["TypedHoleMismatch", "#<StringLiteral>(l: void)"]]);
});

it("builds quotes in constructors, getters, setters and accessors through the oxc connection", () => {
  const rule = instantiate(
    `import { Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Kinds extends Tsa {
  made: unknown;

  constructor() {
    super();
    this.made = #<Expression>{ a };
  }

  get read() {
    return #<Expression>{ b };
  }

  set written(_: unknown) {
    this.made = #<Expression>{ c };
  }

  accessor kept = #<Expression>{ d };
}
`,
    "Kinds",
  ) as { made: unknown; readonly read: unknown; written: unknown; readonly kept: unknown };
  expect(shape(rule.made)).toEqual(shape(expression("a")));
  expect(shape(rule.read)).toEqual(shape(expression("b")));
  expect(shape(rule.kept)).toEqual(shape(expression("d")));
  rule.written = null;
  expect(shape(rule.made)).toEqual(shape(expression("c")));
});

it("rewrites source text with a rule over oxc nodes", () => {
  const rule = instantiate(
    `import { type Program, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rename extends Tsa {
  from = "foo";

  rewrite(ast: Program) {
    return this.walk(ast, (node) => {
      if (node #= #<CallExpression>{ #<IdentifierReference>(this.from)(#<IdentifierReference>(const name), #(...const rest)) }) {
        return #<Expression>{ bar(#<IdentifierReference>(name), #(...rest)) };
      }
    });
  }
}
`,
    "Rename",
  ) as Rewriting;
  expect(printed((ast) => rule.rewrite(ast), "foo(x, y);\nfoo();\nbaz(foo);\n")).toBe(
    "bar(x, y);\nfoo();\nbaz(foo);",
  );
});

it("spells the symbols labels hold in the edits as names the source does not use", () => {
  const rule = instantiate(
    `import { type Program, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Hoist extends Tsa {
  rewrite(ast: Program) {
    const temporary = Symbol();
    return this.walk(ast, (node) => {
      if (node #= #<Statement>{ hoist(#(const a), #(const b)); }) {
        return #<Statement[]>{ const #(temporary: void) = #(a); use(#(b), #(temporary: void)); };
      }
    });
  }
}
`,
    "Hoist",
  ) as Rewriting;
  const text = "let _a;\nhoist(x, y);\n";
  const { program } = tsaOxc.parse(text);
  expect(tsaOxc.edits(text, program, rule.rewrite(program), tsaOxc.parse)).toEqual([
    { end: 7, start: 7, text: "\nconst _b = x;" },
    { end: 13, start: 8, text: "use" },
    { end: 15, start: 14, text: "y" },
    { end: 18, start: 17, text: "_b" },
  ]);
});

it("tells identifier names from references by where they stand", () => {
  const rule = instantiate(
    `import { type Program, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Members extends Tsa {
  rewrite(ast: Program) {
    return this.walk(ast, (node) => {
      if (node #= #<Expression>{ a.#<IdentifierName>(const key) }) {
        return #<Expression>{ b[#<StringLiteral>(key)] };
      }
    });
  }
}
`,
    "Members",
  ) as Rewriting;
  expect(printed((ast) => rule.rewrite(ast), "a.c;\na[c];\n")).toBe('b["c"];\na[c];');
});

it("keeps a generator method a generator over the instance", () => {
  const rule = instantiate(
    `import { type Node, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Names extends Tsa {
  prefix = "p";

  *names(nodes: readonly Node[]) {
    for (const node of nodes) {
      if (node #= #<Expression>{ #<IdentifierReference>(void) }) {
        yield #<Expression>{ f(#<StringLiteral>(this.prefix)) };
      }
    }
  }
}
`,
    "Names",
  ) as { readonly names: (nodes: readonly unknown[]) => Iterable<tsaOxc.Program> };
  expect(
    [...rule.names([expression("a"), expression("1")])].map((node) => tsaOxc.print(node)),
  ).toEqual(['f("p")']);
});

it("refuses nodes it cannot print as source text", () => {
  expect(() => tsaOxc.print({ type: "Identifier" })).toThrow(tsaOxc.UnprintableNode);
  const text = "f(x);";
  const { program } = tsaOxc.parse(text);
  const result = {
    ...program,
    body: [
      {
        directive: null,
        expression: {
          decorators: [],
          name: "a b",
          optional: false,
          type: "Identifier",
          typeAnnotation: null,
        },
        type: "ExpressionStatement",
      },
    ],
  } as tsaOxc.Program;
  expect(() => tsaOxc.edits(text, program, result, tsaOxc.parse)).toThrow(tsaOxc.UnprintableNode);
});

it("refuses a list in place of a single node", () => {
  const { program } = tsaOxc.parse("a.b;");
  const rewrite = () =>
    tsaOxc.walk(program, (node, parent) => {
      if (parent?.type === "MemberExpression" && node.type === "Identifier") {
        return [node, node];
      }
      return undefined;
    });
  expect(rewrite).toThrow(tsaOxc.InvalidReplacement);
  expect(rewrite).toThrow("A list cannot replace 'Identifier' in 'MemberExpression.object'.");
});

it("refuses a list in place of the root", () => {
  const { program } = tsaOxc.parse("a;");
  expect(() => tsaOxc.walk(program, () => [])).toThrow("A list cannot replace 'Program'.");
});

it("refuses a value that is not a node", () => {
  const { program } = tsaOxc.parse("a;");
  const single = () =>
    tsaOxc.walk(program, (node) => {
      if (node.type === "Identifier") {
        return true as never;
      }
    });
  expect(single).toThrow(tsaOxc.InvalidReplacement);
  expect(single).toThrow("'true' is not a node or a list of nodes.");
  const list = () =>
    tsaOxc.walk(program, (node) => {
      if (node.type === "ExpressionStatement") {
        return [1] as never;
      }
    });
  expect(list).toThrow("'1' is not a node or a list of nodes.");
});

it("reports names captured twice in one condition", () => {
  const twiceInOnePattern = 4;
  const twiceInOneCondition = 5;
  const source = `import { Tsa } from "@misskey-dev/tsa-runtime";
export class Twice extends Tsa {
  check(node: unknown) {
    if (node #= #<Expression>{ f(#(const a), #(const a)) }) {}
    if (node #= #<Expression>{ f(#(const b)) } && node #= #<Expression>{ g(#(const b)) }) {}
    if (node #= #<Expression>{ f(#(const c)) }) {} else if (node #= #<Expression>{ g(#(const c)) }) {}
  }
}
`;
  const derived = deriveOxc(source);
  expect(
    derived.failures.map((failure) => [
      failure.kind,
      source.slice(0, failure.start).split("\n").length,
      failure.argument,
    ]),
  ).toEqual([
    ["DuplicateCapture", twiceInOnePattern, "a"],
    ["DuplicateCapture", twiceInOneCondition, "b"],
  ]);
});

it("keeps the walk that a class in between implements", () => {
  const rule = instantiate(
    `import { type Node, type Program, type Visit, Tsa, runtime } from "@misskey-dev/tsa-runtime";
export abstract class Counted extends Tsa {
  count = 0;

  walk<Root extends Node>(root: Root, visit: Visit): Root {
    this.count += 1;
    return this[runtime].walk(root, visit);
  }

  rewrite(ast: Program) {
    return this.walk(ast, () => undefined);
  }
}
`,
    "Counted",
  ) as Rewriting & { readonly count: number };
  expect(printed((ast) => rule.rewrite(ast), "x;\n")).toBe("x;");
  expect(rule.count).toBe(1);
});

it("replaces the members that an earlier connection implemented", () => {
  const Earlier = instantiate(
    `import { Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {}
`,
    "Rules",
  ).constructor as new () => object;
  const Later = class extends Earlier {};
  tsaOxc.oxc({ preserveParens: false })(Later);
  const earlier = Earlier.prototype as Readonly<Record<symbol, unknown>>;
  const later = Later.prototype as Readonly<Record<symbol, unknown>>;
  expect(later[runtime]).not.toBe(earlier[runtime]);
});
