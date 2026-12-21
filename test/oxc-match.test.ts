import { expect, it } from "vitest";
import { expression, functionBodyStatement, instantiate, shape, statements } from "./derive-oxc.ts";
import { oxc, parse } from "../packages/oxc/src/oxc.ts";
import type { Node } from "../packages/translator/src/parser.ts";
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

it("binds and compares the number value of a numeric literal", () => {
  const numbers = rules(`import { type Node, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  level(node: Node) {
    if (node #= #<Expression>{ ({ level: #<NumericLiteral>(const n) }) }) return n;
    return undefined;
  }

  key(node: Node) {
    if (node #= #<Expression>{ ({ #<NumericLiteral>(const k): 1 }) }) return k;
    return undefined;
  }

  same(node: Node, value: number) {
    return node #= #<Expression>{ [#<NumericLiteral>(value)] };
  }

  values(node: Node) {
    if (node #= #<Expression>{ [#<NumericLiteral[]>(...const ns)] }) return ns;
    return undefined;
  }
}
`);
  const hexadecimal = 16;
  const separated = 1000;
  const fraction = 1.5;
  const exponent = 2000;
  expect(numbers.level!(expression("({ level: 0x10 })"))).toBe(hexadecimal);
  expect(numbers.level!(expression("({ level: 1_000 })"))).toBe(separated);
  expect(numbers.level!(expression('({ level: "1" })'))).toBeUndefined();
  expect(numbers.level!(expression("({ level: 1n })"))).toBeUndefined();
  expect(numbers.level!(expression("({ level: -1 })"))).toBeUndefined();
  expect(numbers.key!(expression("({ 1.5: 1 })"))).toBe(fraction);
  expect(numbers.key!(expression('({ "1": 1 })'))).toBeUndefined();
  expect(numbers.same!(expression("[1.0]"), 1)).toBe(true);
  expect(numbers.same!(expression("[2]"), 1)).toBe(false);
  expect(numbers.values!(expression("[1, 2e3]"))).toEqual([1, exponent]);
  expect(numbers.values!(expression("[1, a]"))).toBeUndefined();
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

it("compares a template literal with cooked text and expressions of the same shapes", () => {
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
  expect(templates.compare!(expression(`\`a\${x}b\``), templates.parts!(template))).toBe(true);
  expect(templates.compare!(expression(`\`a\${y}b\``), templates.parts!(template))).toBe(false);
  expect(templates.compare!(expression("`\\x41`"), ["A"])).toBe(true);
  expect(templates.compare!(expression("`B`"), ["A"])).toBe(false);
  expect(templates.compare!(expression(`\`A\${x}\``), ["A"])).toBe(false);
  expect(templates.compare!(expression('"A"'), ["A"])).toBe(false);
});

it("compares a node with the node that a hole holds by their shapes", () => {
  const nodes = rules(`import { type Expression, type Node, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  argument(node: Node, value: Expression) {
    return node #= #<Expression>{ f(#(value)) };
  }

  whole(node: Node, value: Expression) {
    return node #= #{ #<Expression>(value) };
  }

  twice(node: Node) {
    if (node #= #<Expression>{ #(const left) + #(left) }) return true;
    return false;
  }
}
`);
  expect(nodes.argument!(expression("f(a.b + 1)"), expression("a.b + 1"))).toBe(true);
  expect(nodes.argument!(expression("f(a.b + 2)"), expression("a.b + 1"))).toBe(false);
  expect(nodes.argument!(expression("f(a.c + 1)"), expression("a.b + 1"))).toBe(false);
  expect(nodes.argument!(expression("f('a')"), expression('"a"'))).toBe(true);
  expect(nodes.whole!(expression("x?.y"), expression("x?.y"))).toBe(true);
  expect(nodes.whole!(expression("x?.y"), expression("x.y"))).toBe(false);
  expect(nodes.twice!(expression("a.b + a.b"))).toBe(true);
  expect(nodes.twice!(expression("a.b + a.c"))).toBe(false);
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

it("matches and builds holes for the declarators of a const declaration", () => {
  const declarations =
    rules(`import { type Node, type VariableDeclarator, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  declarators(node: Node) {
    if (node #= #<Statement>{ const #(...const ds); }) return ds;
    return undefined;
  }

  rest(node: Node) {
    if (node #= #<Statement>{ const #(void) = #(void), #(...const ds); }) return ds;
    return undefined;
  }

  declare(ds: readonly VariableDeclarator[]) {
    return #<Statement>{ const #(...ds); };
  }
}
`);
  const [constant] = statements("const a = 1, b: B = 2;");
  const declarators = constant!.declarations as readonly Node[];
  expect(shape(declarations.declarators!(constant))).toEqual(shape(declarators));
  expect(shape(declarations.rest!(constant))).toEqual(shape(declarators.slice(1)));
  expect(declarations.declarators!(statements("let a = 1;")[0])).toBeUndefined();
  expect(shape(declarations.declare!(declarators))).toEqual(shape(constant));
});

it("matches and builds holes for the cases of a switch", () => {
  const switches =
    rules(`import { type Node, type SwitchCase, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  cases(node: Node) {
    if (node #= #<Statement>{ switch (#(void)) { #(...const cs) } }) return cs;
    return undefined;
  }

  first(node: Node) {
    if (node #= #<Statement>{ switch (#(void)) { #<SwitchCase>(const c) #(...) } }) return c;
    return undefined;
  }

  select(cs: readonly SwitchCase[]) {
    return #<Statement>{ switch (x) { #(...cs) } };
  }
}
`);
  const [selection] = statements("switch (x) { case 1: a(); break; default: b(); }");
  const clauses = selection!.cases as readonly Node[];
  expect(shape(switches.cases!(selection))).toEqual(shape(clauses));
  expect(shape(switches.first!(selection))).toEqual(shape(clauses[0]));
  expect(switches.cases!(statements("switch (x) {}")[0])).toEqual([]);
  expect(switches.cases!(statements("if (x) {}")[0])).toBeUndefined();
  expect(shape(switches.select!(clauses))).toEqual(shape(selection));
});

it("matches a type annotation after a typed hole for a binding name", () => {
  const annotations = rules(`import { type Node, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  annotated(node: Node) {
    if (node #= #<Statement>{ const #<BindingIdentifier>(const n): #<TSType>(const t) = #(void); }) return [n, t];
    return undefined;
  }
}
`);
  const [declaration] = statements("const a: number = 1;");
  const [name, annotation] = annotations.annotated!(declaration) as readonly [unknown, Node];
  expect([name, annotation.type]).toEqual(["a", "TSNumberKeyword"]);
  expect(annotations.annotated!(statements("const a = 1;")[0])).toBeUndefined();
});

it("matches and builds holes for the blocks of a try statement and the body of a do-while loop", () => {
  const blocks =
    rules(`import { type BlockStatement, type Node, type Statement, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  caught(node: Node) {
    if (node #= #<Statement>{ try #(const b) catch (#(void)) #(const h) }) return [b, h];
    return undefined;
  }

  finalized(node: Node) {
    if (node #= #<Statement>{ try #(const b) finally #(const f) }) return [b, f];
    return undefined;
  }

  repeated(node: Node) {
    if (node #= #<Statement>{ do #(const b) while (#(void)); }) return b;
    return undefined;
  }

  attempt(b: BlockStatement, h: BlockStatement) {
    return #<Statement>{ try #(b) catch (e) #(h) };
  }

  repeat(b: Statement) {
    return #<Statement>{ do #(b) while (x); };
  }
}
`);
  const [attempt] = statements("try { a(); } catch (e) { b(); }");
  const tried = attempt!.block as Node;
  const handled = (attempt!.handler as Node).body as Node;
  expect(shape(blocks.caught!(attempt))).toEqual(shape([tried, handled]));
  expect(blocks.finalized!(attempt)).toBeUndefined();
  const [finalized] = statements("try { a(); } finally { c(); }");
  expect(shape(blocks.finalized!(finalized))).toEqual(
    shape([finalized!.block, finalized!.finalizer]),
  );
  expect(shape(blocks.attempt!(tried, handled))).toEqual(shape(attempt));
  const [braced, bare] = statements("do { a(); } while (x); do a(); while (x);");
  expect(shape(blocks.repeated!(braced))).toEqual(shape(braced!.body));
  expect(shape(blocks.repeated!(bare))).toEqual(shape(bare!.body));
  expect(shape(blocks.repeat!(braced!.body))).toEqual(shape(braced));
});

it("matches and builds a hole for the body of a function", () => {
  const bodies =
    rules(`import { type FunctionBody, type Node, type Statement, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  declared(node: Node) {
    if (node #= #<Statement>{ function #(void)(#(...)) #(const b) }) return b;
    return undefined;
  }

  expressed(node: Node) {
    if (node #= #<Expression>{ function (#(...)) #(const b) }) return b;
    return undefined;
  }

  arrow(node: Node) {
    if (node #= #<Expression>{ (#(...)) => #(const b) }) return b;
    return undefined;
  }

  overloaded(nodes: readonly Statement[]) {
    if (nodes #= #<Statement[]>{
      function f(): void
      #(...const rest)
    }) return rest;
    return undefined;
  }

  declare(b: FunctionBody) {
    return #<Statement>{ function f(a) #(b) };
  }
}
`);
  const [declaration] = statements("function f(a) { return a; }");
  expect(shape(bodies.declared!(declaration))).toEqual(shape(declaration!.body));
  const anonymous = expression("(function (a) { return a; })");
  expect(shape(bodies.expressed!(anonymous))).toEqual(shape(anonymous.body));
  const concise = expression("(a) => a");
  const block = expression("(a) => { return a; }");
  expect(shape(bodies.arrow!(concise))).toEqual(shape(concise.body));
  expect(shape(bodies.arrow!(block))).toEqual(shape(block.body));
  const overloads = statements("function f(): void\nfunction f() {}");
  expect(shape(bodies.overloaded!(overloads))).toEqual(shape(overloads.slice(1)));
  expect(shape(bodies.declare!(declaration!.body as Node))).toEqual(shape(declaration));
});

it("matches and builds holes for the decorators of classes, members, and parameters", () => {
  const decorated =
    rules(`import { type Decorator, type Node, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  declared(node: Node) {
    if (node #= #<Statement>{ #(...const ds) class #(void) { #(...) } }) return ds;
    return undefined;
  }

  exported(node: Node) {
    if (node #= #<Statement>{ export #(...const ds) class #(void) { #(...) } }) return ds;
    if (node #= #<Statement>{ export default #(...const ds) class { #(...) } }) return ds;
    return undefined;
  }

  expressed(node: Node) {
    if (node #= #<Expression>{ #(...const ds) class { #(...) } }) return ds;
    return undefined;
  }

  member(node: Node) {
    if (node #= #<ClassElement>{ #(...const ds) #<IdentifierName>(void)(#(...)) {} }) return ds;
    return undefined;
  }

  parameter(node: Node) {
    if (node #= #<FormalParameter>{ #(...const ds) #<BindingIdentifier>(void) }) return ds;
    return undefined;
  }

  optional(node: Node) {
    if (node #= #<FormalParameter>{ #(...const ds) #<BindingIdentifier>(void)? }) return ds;
    return undefined;
  }

  build(ds: readonly Decorator[]) {
    return #<Statement>{ #(...ds) class A {} };
  }
}
`);
  const [declaration, plain, named, unnamed, held] = statements(
    "@a @b() class A {} class B { m(@c q, r, @h s?) {} @d n() {} } export @e class C {} export default @f class {} x = @g class {};",
  );
  const { body } = plain!.body as { readonly body: readonly Node[] };
  const parameters = (body[0]!.value as { readonly params: readonly Node[] }).params;
  const decorators = declaration!.decorators as readonly Node[];
  expect(shape(decorated.declared!(declaration))).toEqual(shape(decorators));
  expect(decorated.declared!(plain)).toEqual([]);
  expect(shape(decorated.exported!(named))).toEqual(shape((named!.declaration as Node).decorators));
  expect(shape(decorated.exported!(unnamed))).toEqual(
    shape((unnamed!.declaration as Node).decorators),
  );
  const assigned = (held!.expression as Node).right as Node;
  expect(shape(decorated.expressed!(assigned))).toEqual(shape(assigned.decorators));
  expect(decorated.member!(body[0])).toEqual([]);
  expect(shape(decorated.member!(body[1]))).toEqual(shape(body[1]!.decorators));
  expect(shape(decorated.parameter!(parameters[0]))).toEqual(shape(parameters[0]!.decorators));
  expect(decorated.parameter!(parameters[1])).toEqual([]);
  expect(shape(decorated.optional!(parameters[2]))).toEqual(shape(parameters[2]!.decorators));
  expect(decorated.optional!(parameters[1])).toBeUndefined();
  expect(shape(decorated.build!(decorators))).toEqual(shape(statements("@a @b() class A {}")[0]));
});

it("reads the fields of captured nodes", () => {
  const read = rules(`import { type Node, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  loop(node: Node) {
    if (node #= #<Statement>{ #<ForStatement>(const y) } && y.body #= #<Statement>{ { #(...const s) } }) return s;
    return undefined;
  }

  generator(node: Node) {
    if (node #= #<Expression>{ #<FunctionExpression>(const f) }) return f.generator;
    return undefined;
  }

  property(node: Node) {
    if (node #= #<Expression>{ #<StaticMemberExpression>(const m) }) return m.property.name;
    return undefined;
  }
}
`);
  const [block, single] = statements("for (;;) { a; b; } for (;;) a;");
  const [generated, plain] = expression("[function* () {}, function () {}]")
    .elements as readonly Node[];
  expect(shape(read.loop!(block))).toEqual(shape(statements("a; b;")));
  expect(read.loop!(single)).toBeUndefined();
  expect(read.generator!(generated)).toBe(true);
  expect(read.generator!(plain)).toBe(false);
  expect(read.property!(expression("a.b"))).toBe("b");
});

it("matches a hole alone against the whole node of a goal whose code begins with a keyword", () => {
  const read = rules(`import { type Node, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  handled(node: Node) {
    if (node #= #<Statement>{ #<TryStatement>(const statement) } && statement.handler #= #<CatchClause>{ #(const clause) }) return clause.body;
    return undefined;
  }
}
`);
  const [bound, unbound, finalized] = statements(
    "try { a; } catch (e) { b; } try { a; } catch { c; } try { a; } finally { d; }",
  );
  const [caught, ignored] = statements("{ b; } { c; }");
  expect(shape(read.handled!(bound))).toEqual(shape(caught));
  expect(shape(read.handled!(unbound))).toEqual(shape(ignored));
  expect(read.handled!(finalized)).toBeUndefined();
});

it("binds the node to an untyped hole that is the whole pattern of a name or a string literal", () => {
  const read = rules(`import { type Node, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  annotation(node: Node) {
    if (node #= #<Statement>{ let #(const id) = 1; } && id #= #<BindingIdentifier>{ #(const binding) }) return binding.typeAnnotation;
    return undefined;
  }

  text(node: Node) {
    if (node #= #<StringLiteral>{ #(const literal) }) return literal.value;
    return undefined;
  }
}
`);
  const [annotated, plain, destructured] = statements("let a: T = 1; let b = 1; let [c] = 1;");
  expect(read.annotation!(annotated)).toMatchObject({
    type: "TSTypeAnnotation",
    typeAnnotation: { type: "TSTypeReference" },
  });
  expect(read.annotation!(plain)).toBeNull();
  expect(read.annotation!(destructured)).toBeUndefined();
  expect(read.text!(expression(`"x"`))).toBe("x");
  expect(read.text!(expression("1"))).toBeUndefined();
});

it("infers the node type of a quote from the type of the hole that is all its code", () => {
  const read = rules(`import { type Node, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  handled(node: Node) {
    if (node #= #{ #<TryStatement>(const statement) } && statement.handler #= #{ #<CatchClause>(const clause) }) return clause.body;
    return undefined;
  }

  named(name: string) {
    return #{ #<IdentifierName>(name) };
  }
}
`);
  const [bound, finalized] = statements("try { a; } catch (e) { b; } try { a; } finally { d; }");
  const [caught] = statements("{ b; }");
  expect(shape(read.handled!(bound))).toEqual(shape(caught));
  expect(read.handled!(finalized)).toBeUndefined();
  expect(read.handled!(caught)).toBeUndefined();
  expect(read.named!("a")).toMatchObject({ name: "a", type: "Identifier" });
});
