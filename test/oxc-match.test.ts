import { expect, it } from "vitest";
import { expression, functionBodyStatement, instantiate, shape, statements } from "./derive-oxc.ts";
import { oxc, parse } from "../packages/oxc/src/oxc.ts";
import { parseAst } from "rolldown/parseAst";

type Rules = Readonly<Record<string, (...values: readonly unknown[]) => unknown>>;

const rules = (source: string): Rules => instantiate(source, "Rules") as Rules;

const sample = rules(`import { type Expression, type Node, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  includes(node: Node) {
    if (node #= #<Expression>{ #(const a).indexOf(#(const b)) !== -1 }) {
      return #<Expression>{ #(a).includes(#(b)) };
    }
    return undefined;
  }

  others(node: Node) {
    if (node #= #<Expression>{ f(#<Argument>(void), #(...const rest)) }) return rest;
    return undefined;
  }

  shadowed(node: Node) {
    if (node #= #<Expression>{ g(#(const a)) }) {
      const a = 1;
      return a;
    }
    return undefined;
  }

  sides(node: Node) {
    if (node #= #<Expression>{ #(const a) + 1 }) return a;
    else if (node #= #<Expression>{ #(const b) - 1 }) return b;
    return undefined;
  }
}
`);

const literals = rules(`import { type Node, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  isRegExp(node: Node) {
    return node #= #<Expression>{ /a/g };
  }

  isRaw(node: Node) {
    return node #= #<Expression>{ String.raw\`\\x41\` };
  }

  isTemplate(node: Node) {
    return node #= #<Expression>{ \`\\x41\${a}\` };
  }

  isTemplateType(node: Node) {
    return node #= #<TSType>{ \`\\x41\${string}\` };
  }

  isNull(node: Node) {
    return node #= #<Expression>{ null };
  }

  isFalse(node: Node) {
    return node #= #<Expression>{ false };
  }

  isBig(node: Node) {
    return node #= #<Expression>{ 0x1fn };
  }
}
`);

const typed = rules(`import { type Node, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  thisParameter(node: Node) {
    if (node #= #<Statement>{ function f(#<TSThisParameter>(const t), #(...)) {} }) return t;
    return undefined;
  }

  firstParameter(node: Node) {
    if (node #= #<Statement>{ function f(#<BindingIdentifier>(const p), #(...)) {} }) return p;
    return undefined;
  }

  elements(node: Node) {
    if (node #= #<Expression>{ [#<ArrayExpressionElement>(...const xs)] }) return xs;
    return undefined;
  }

  present(node: Node) {
    return node #= #<Expression>{ [#<Expression>(void), #<Expression>(...)] };
  }

  key(node: Node) {
    if (node #= #<Expression>{ ({ #<IdentifierName>(const k): 1 }) }) return k;
    return undefined;
  }

  method(node: Node) {
    if (node #= #<Statement>{ class A { #<MethodDefinition>(const m) } }) return m;
    return undefined;
  }

  inner(node: Node) {
    if (node #= #<Statement>{ namespace A.#<IdentifierName>(const n) {} }) return n;
    return undefined;
  }
}
`);

it("rewrites through captures", () => {
  expect(shape(sample.includes!(expression("xs.indexOf(y) !== -1")))).toEqual(
    shape(expression("xs.includes(y)")),
  );
  expect(shape(sample.includes!(expression("(a + b).indexOf(f(c)) !== -1")))).toEqual(
    shape(expression("(a + b).includes(f(c))")),
  );
  expect(sample.includes!(expression("xs.indexOf(y) === -1"))).toBeUndefined();
  expect(sample.includes!(expression("xs.indexOf(y, 1) !== -1"))).toBeUndefined();
  expect(sample.shadowed!(expression("g(x)"))).toBe(1);
  expect(sample.shadowed!(expression("h(x)"))).toBeUndefined();
});

it("captures the rest of a list", () => {
  expect(shape(sample.others!(expression("f(a, b, c)")))).toEqual(
    shape([expression("b"), expression("c")]),
  );
  expect(sample.others!(expression("f(a)"))).toEqual([]);
  expect(sample.others!(expression("f()"))).toBeUndefined();
  expect(sample.others!(expression("g(a)"))).toBeUndefined();
});

it("matches literals by their value", () => {
  expect(literals.isRegExp!({ ...expression("/a/g"), value: /a/g })).toBe(true);
  expect(literals.isRegExp!(expression("/a/g"))).toBe(true);
  expect(literals.isRegExp!({ ...expression("/a/"), value: /a/ })).toBe(false);
  expect(literals.isRaw!(expression("String.raw`\\x41`"))).toBe(true);
  expect(literals.isRaw!(expression("String.raw`A`"))).toBe(false);
  expect(literals.isTemplate!(expression(`\`A\${a}\``))).toBe(true);
  expect(literals.isTemplate!(expression(`\`B\${a}\``))).toBe(false);
  expect(literals.isTemplateType!(statements(`type T = \`A\${string}\`;`)[0]!.typeAnnotation)).toBe(
    true,
  );
  expect(literals.isNull!(expression("null"))).toBe(true);
  expect(literals.isNull!(expression("/a/g"))).toBe(false);
  expect(literals.isFalse!(expression("false"))).toBe(true);
  expect(literals.isFalse!(expression("null"))).toBe(false);
  expect(literals.isFalse!(expression("0"))).toBe(false);
  expect(literals.isFalse!(expression('""'))).toBe(false);
  expect(literals.isFalse!(expression("0n"))).toBe(false);
  expect(literals.isBig!(expression("31n"))).toBe(true);
  expect(literals.isBig!(expression("32n"))).toBe(false);
});

it("evaluates a pattern's holes once each, in order, only as far as the pattern has matched", () => {
  const holes = instantiate(
    `import { type Node, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  ordered(node: Node, log: string[], a: string, b: string) {
    return node #= #<Expression>{ g(#<IdentifierReference>(log.push("a"), a), #<IdentifierReference>(log.push("b"), b)) };
  }

  shorthand(node: Node, log: string[], name: string) {
    return node #= #<Statement>{ import { #<IdentifierName>(log.push("name"), name) } from "m"; };
  }
}
`,
    "Rules",
  ) as {
    readonly ordered: (node: unknown, log: string[], a: string, b: string) => unknown;
    readonly shorthand: (node: unknown, log: string[], name: string) => unknown;
  };
  const ordered = (source: string) => {
    const log: string[] = [];
    return [holes.ordered(expression(source), log, "x", "y"), log];
  };
  expect(ordered("g(x, y)")).toEqual([true, ["a", "b"]]);
  expect(ordered("g(z, y)")).toEqual([false, ["a"]]);
  expect(ordered("h(x, y)")).toEqual([false, []]);
  const log: string[] = [];
  expect(holes.shorthand(statements('import { p } from "m";')[0], log, "p")).toBe(true);
  expect(log).toEqual(["name"]);
});

it("matches a hole written with a type only against nodes of that type at its position", () => {
  const [withThis, withoutThis] = statements("function f(this: A, b) {} function f(a, b) {}");
  expect(shape(typed.thisParameter!(withThis))).toEqual(
    shape((withThis as unknown as { params: unknown[] }).params[0]),
  );
  expect(typed.thisParameter!(withoutThis)).toBeUndefined();
  expect(typed.firstParameter!(withoutThis)).toBe("a");
  expect(typed.firstParameter!(withThis)).toBeUndefined();
  expect(shape(typed.elements!(expression("[a, , ...b]")))).toEqual(
    shape([
      expression("a"),
      null,
      (expression("[...b]") as unknown as { elements: unknown[] }).elements[0],
    ]),
  );
  expect(typed.present!(expression("[a, b]"))).toBe(true);
  expect(typed.present!(expression("[, b]"))).toBe(false);
  expect(typed.present!(expression("[a, ...b]"))).toBe(false);
  expect(typed.key!(expression("({ a: 1 })"))).toBe("a");
  expect(typed.key!(expression('({ "a": 1 })'))).toBeUndefined();
  expect(typed.method!(statements("class A { a() {} }")[0])).toMatchObject({
    type: "MethodDefinition",
  });
  expect(typed.method!(statements("class A { a = 1; }")[0])).toBeUndefined();
  expect(typed.inner!(statements("namespace A.B {}")[0])).toBe("B");
});

it("binds the string value of a name or string literal", () => {
  const contents = rules(`import { type Node, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  specifier(node: Node) {
    if (node #= #<Statement>{ import { #<IdentifierName>(const a) } from #<StringLiteral>(let s); }) return [a, s];
    return undefined;
  }

  annotated(node: Node) {
    if (node #= #<Statement>{ let #<BindingIdentifier>(const v): T = 1; }) return v;
    return undefined;
  }

  parameter(node: Node) {
    return node #= #<Statement>{ function f(#<BindingIdentifier>(void)) {} };
  }

  label(node: Node) {
    if (node #= #<LabelIdentifier>{ #<LabelIdentifier>(const l) }) return l;
    return undefined;
  }
}
`);
  expect(contents.specifier!(statements('import { a } from "m";')[0])).toEqual(["a", "m"]);
  expect(contents.specifier!(statements('import { a as b } from "m";')[0])).toBeUndefined();
  expect(contents.annotated!(statements("let v: T = 1;")[0])).toBe("v");
  expect(contents.annotated!(statements("let v: U = 1;")[0])).toBeUndefined();
  expect(contents.annotated!(statements("let v = 1;")[0])).toBeUndefined();
  const [plain, withThis, withType] = statements(
    "function f(a) {} function f(this) {} function f(a: T) {}",
  );
  expect(contents.parameter!(plain)).toBe(true);
  expect(contents.parameter!(withThis)).toBe(false);
  expect(contents.parameter!(withType)).toBe(false);
  const [labeled] = statements("a: break a;");
  expect(contents.label!((labeled as unknown as { body: { label: unknown } }).body.label)).toBe(
    "a",
  );
});

it("compares the string value of a name or string literal", () => {
  const contents = rules(`import { type Node, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  key(node: Node, name: string) {
    return node #= #<Expression>{ ({ #<IdentifierName>(name): 1 }) };
  }

  source(node: Node, path: string) {
    return node #= #<Statement>{ import a from #<StringLiteral>(path); };
  }

  annotated(node: Node, name: string) {
    return node #= #<Statement>{ let #<BindingIdentifier>(name): T = 1; };
  }
}
`);
  expect(contents.key!(expression("({ a: 1 })"), "a")).toBe(true);
  expect(contents.key!(expression("({ a: 1 })"), "b")).toBe(false);
  expect(contents.key!(expression('({ "a": 1 })'), "a")).toBe(false);
  expect(contents.key!(expression("({ a: 1 })"), "a-b")).toBe(false);
  expect(contents.source!(statements('import a from "m";')[0], "m")).toBe(true);
  expect(contents.source!(statements('import a from "n";')[0], "m")).toBe(false);
  expect(contents.annotated!(statements("let v: T = 1;")[0], "v")).toBe(true);
  expect(contents.annotated!(statements("let w: T = 1;")[0], "v")).toBe(false);
  expect(contents.annotated!(statements("let v = 1;")[0], "v")).toBe(false);
});

it("binds the cooked text and the expressions of a template literal", () => {
  const templates = rules(`import { type Node, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  parts(node: Node) {
    if (node #= #<Expression>{ #<TemplateLiteral>(const parts) }) return parts;
    return undefined;
  }

  quasi(node: Node) {
    if (node #= #<TemplateLiteral>{ #<TemplateLiteral>(const parts) }) return parts;
    return undefined;
  }
}
`);
  expect(shape(templates.parts!(expression(`\`a\${x}b\${y.z}c\``)))).toEqual(
    shape(["a", [expression("x"), "b"], [expression("y.z"), "c"]]),
  );
  expect(templates.parts!(expression("`\\x41`"))).toEqual(["A"]);
  expect(templates.parts!(expression('"a"'))).toBeUndefined();
  const quasi = (text: string): unknown =>
    (expression(text) as unknown as { readonly quasi: unknown }).quasi;
  expect(shape(templates.quasi!(quasi(`String.raw\`\\x41\${x}\``)))).toEqual(
    shape(["A", [expression("x"), ""]]),
  );
  expect(templates.quasi!(quasi("String.raw`\\xZZ`"))).toBeUndefined();
});

it("compares a template literal with cooked text and the same expressions", () => {
  const templates =
    rules(`import { type Expression, type Node, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  parts(node: Node) {
    if (node #= #<Expression>{ #<TemplateLiteral>(const parts) }) return parts;
    return undefined;
  }

  compare(node: Node, parts: readonly [string, ...(readonly [Expression, string])[]]) {
    return node #= #<Expression>{ #<TemplateLiteral>(parts) };
  }
}
`);
  const template = expression(`\`a\${x}b\``);
  expect(templates.compare!(template, templates.parts!(template))).toBe(true);
  expect(templates.compare!(expression(`\`a\${x}b\``), templates.parts!(template))).toBe(false);
  expect(templates.compare!(expression("`\\x41`"), ["A"])).toBe(true);
  expect(templates.compare!(expression("`B`"), ["A"])).toBe(false);
  expect(templates.compare!(expression(`\`A\${x}\``), ["A"])).toBe(false);
  expect(templates.compare!(expression('"A"'), ["A"])).toBe(false);
});

it("binds the string value of each element a list hole of a name or string literal matches", () => {
  const contents = rules(`import { type Node, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  argumentNames(node: Node) {
    if (node #= #<Expression>{ f(a, #<IdentifierReference[]>(...const xs)) }) return xs;
    return undefined;
  }

  parameterNames(node: Node) {
    if (node #= #<Statement>{ function f(#<BindingIdentifier>(...let ps)) {} }) return ps;
    return undefined;
  }

  strings(node: Node) {
    return node #= #<Expression>{ [#<StringLiteral[]>(...)] };
  }

  imported(node: Node) {
    if (node #= #<Statement>{ import { #<IdentifierName[]>(...const names) } from "m"; }) return names;
    return undefined;
  }
}
`);
  expect(contents.argumentNames!(expression("f(a, b, c)"))).toEqual(["b", "c"]);
  expect(contents.argumentNames!(expression("f(a)"))).toEqual([]);
  expect(contents.argumentNames!(expression("f(b, c)"))).toBeUndefined();
  expect(contents.argumentNames!(expression("f(a, b, this)"))).toBeUndefined();
  expect(contents.argumentNames!(expression("f(a, ...b)"))).toBeUndefined();
  expect(contents.argumentNames!(expression("f(a, b.c)"))).toBeUndefined();
  const [plain, withThis, withType] = statements(
    "function f(a, b) {} function f(this, b) {} function f(a, b: T) {}",
  );
  expect(contents.parameterNames!(plain)).toEqual(["a", "b"]);
  expect(contents.parameterNames!(withThis)).toBeUndefined();
  expect(contents.parameterNames!(withType)).toBeUndefined();
  expect(contents.strings!(expression('["a", "b"]'))).toBe(true);
  expect(contents.strings!(expression('["a", b]'))).toBe(false);
  expect(contents.imported!(statements('import { a, b } from "m";')[0])).toEqual(["a", "b"]);
  expect(contents.imported!(statements('import { a, b as c } from "m";')[0])).toBeUndefined();
  expect(contents.imported!(statements('import { a, "b" as b } from "m";')[0])).toBeUndefined();
});

it("matches a hole written without a type only where the field has a value", () => {
  const untyped = rules(`import { type Node, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  returns(node: Node) {
    return node #= #<Statement>{ return #(void); };
  }

  first(node: Node) {
    return node #= #<Expression>{ [#(void), b] };
  }

  returned(node: Node) {
    if (node #= #<Statement>{ return #(const a); }) return a;
    return undefined;
  }

  local(node: Node) {
    if (node #= #<Statement>{ export { #<IdentifierName>(const a) as b } from #(void); }) return a;
    return undefined;
  }

  elements(node: Node) {
    if (node #= #<Expression>{ [#(...const xs)] }) return xs;
    return undefined;
  }
}
`);
  expect(untyped.returns!(functionBodyStatement("return 1;"))).toBe(true);
  expect(untyped.returns!(functionBodyStatement("return;"))).toBe(false);
  expect(untyped.first!(expression("[a, b]"))).toBe(true);
  expect(untyped.first!(expression("[, b]"))).toBe(false);
  expect(untyped.returned!(functionBodyStatement("return;"))).toBeUndefined();
  expect(untyped.local!(statements("export { a as b } from 'm';")[0])).toBe("a");
  expect(untyped.local!(statements("export { a as b };")[0])).toBeUndefined();
  expect(shape(untyped.elements!(expression("[a, , b]")))).toEqual(
    shape([expression("a"), null, expression("b")]),
  );
});

it("binds the captures of each branch of an else-if chain", () => {
  expect(shape(sample.sides!(expression("x + 1")))).toEqual(shape(expression("x")));
  expect(shape(sample.sides!(expression("y - 1")))).toEqual(shape(expression("y")));
  expect(sample.sides!(expression("z * 1"))).toBeUndefined();
});

it("lets a pattern's holes await in the method around them", async () => {
  const holes = instantiate(
    `import { type Node, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  async awaited(node: Node, f: () => Promise<string>) {
    return node #= #<Expression>{ g(#<IdentifierReference>(await f())) };
  }
}
`,
    "Rules",
  ) as { readonly awaited: (node: unknown, f: () => Promise<string>) => Promise<unknown> };
  const resolveA = (): Promise<string> => Promise.resolve("a");
  expect(await holes.awaited(expression("g(a)"), resolveA)).toBe(true);
  expect(await holes.awaited(expression("g(b)"), resolveA)).toBe(false);
});

it("lets a pattern's holes yield in the generator around them", () => {
  const holes = instantiate(
    `import { type Node, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  *yielded(node: Node): Generator<string, boolean, string> {
    return node #= #<Expression>{ g(#<IdentifierReference>(yield "name")) };
  }
}
`,
    "Rules",
  ) as { readonly yielded: (node: unknown) => Generator<string, boolean, string> };
  const answered = (name: string): unknown => {
    const generator = holes.yielded(expression("g(a)"));
    expect(generator.next().value).toBe("name");
    return generator.next(name).value;
  };
  expect(answered("a")).toBe(true);
  expect(answered("b")).toBe(false);
});

it("matches in an arrow whose body is an expression", () => {
  const filtered = rules(`import { type Node, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  calls(nodes: readonly Node[]) {
    return nodes.filter((node) => node #= #<Expression>{ f(#(...)) });
  }
}
`);
  const nodes = [expression("f(1)"), expression("g(1)"), expression("f()")];
  expect(filtered.calls!(nodes)).toEqual([nodes[0], nodes[2]]);
});

const grouping = `import { type Node, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  grouped(node: Node) {
    if (node #= #<Expression>{ (#(const a) + #(const b)) * c }) return [a, b];
    return undefined;
  }

  operand(node: Node) {
    if (node #= #<Expression>{ #(const left) * c }) return left;
    return undefined;
  }

  element(node: Node) {
    if (node #= #<TSType>{ (#(const t))[] }) return t;
    return undefined;
  }

  enclosed(node: Node) {
    return node #= #<ParenthesizedExpression>{ (a) };
  }

  product() {
    return #<Expression>{ (a + b) * c };
  }

  list() {
    return #<TSType>{ (A | B)[] };
  }
}
`;

const preserving = rules(grouping);

const omitting = instantiate(grouping, "Rules", oxc({ preserveParens: false })) as Rules;

interface Reader {
  readonly expression: (text: string) => unknown;
  readonly type: (text: string) => unknown;
}

const reader = (read: (text: string) => readonly object[]): Reader => ({
  expression: (text) => Reflect.get(read(text)[0]!, "expression"),
  type: (text) => Reflect.get(read(`type T = ${text};`)[0]!, "typeAnnotation"),
});

const keeping = reader((text) => parse(text).program.body);

const dropping = reader((text) => parse(text, { preserveParens: false }).program.body);

const rolldown = reader((text) => parseAst(text, { astType: "ts", lang: "ts" }).body);

it("matches the parentheses of a pattern as nodes in a tree that keeps them", () => {
  const read = keeping;
  expect(shape(preserving.grouped!(read.expression("(x + y) * c")))).toEqual(
    shape([read.expression("x"), read.expression("y")]),
  );
  expect(preserving.grouped!(read.expression("((x) + (y)) * (c)"))).toBeUndefined();
  expect(preserving.grouped!(read.expression("x + y * c"))).toBeUndefined();
  expect(shape(preserving.operand!(read.expression("(x + y) * c")))).toEqual(
    shape(read.expression("(x + y)")),
  );
  expect(shape(preserving.element!(read.type("(U | V)[]")))).toEqual(shape(read.type("U | V")));
  expect(preserving.enclosed!(read.expression("(a)"))).toBe(true);
});

it.each([
  ["tsa-oxc", dropping],
  ["rolldown", rolldown],
])(
  "matches the parentheses of a pattern as grouping in a tree that %s reads without them",
  (_reader, read) => {
    expect(shape(omitting.grouped!(read.expression("(x + y) * c")))).toEqual(
      shape([read.expression("x"), read.expression("y")]),
    );
    expect(shape(omitting.grouped!(read.expression("((x) + (y)) * (c)")))).toEqual(
      shape([read.expression("x"), read.expression("y")]),
    );
    expect(omitting.grouped!(read.expression("x + y * c"))).toBeUndefined();
    expect(shape(omitting.operand!(read.expression("(x + y) * c")))).toEqual(
      shape(read.expression("x + y")),
    );
    expect(shape(omitting.element!(read.type("(U | V)[]")))).toEqual(shape(read.type("U | V")));
    expect(omitting.enclosed!(read.expression("(a)"))).toBe(false);
  },
);

it("builds the parentheses of a pattern as the connection reads them", () => {
  expect(shape(preserving.product!())).toEqual(shape(keeping.expression("(a + b) * c")));
  expect(shape(preserving.list!())).toEqual(shape(keeping.type("(A | B)[]")));
  expect(shape(omitting.product!())).toEqual(shape(dropping.expression("(a + b) * c")));
  expect(shape(omitting.list!())).toEqual(shape(dropping.type("(A | B)[]")));
});

it("matches in the initializer of a property", () => {
  const initialized = instantiate(
    `import { type Node, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  sample: Node = #<Expression>{ f() };
  matched = this.sample #= #<Expression>{ f() };
  unmatched = this.sample #= #<Expression>{ g() };
}
`,
    "Rules",
  ) as { readonly matched: unknown; readonly unmatched: unknown };
  expect([initialized.matched, initialized.unmatched]).toEqual([true, false]);
});
