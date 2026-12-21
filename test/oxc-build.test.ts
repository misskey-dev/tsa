import { UnprintableNode, print } from "../packages/oxc/src/oxc.ts";
import { expect, it } from "vitest";
import { expression, functionBodyStatement, instantiate, shape, statements } from "./derive-oxc.ts";
import { InvalidTerminal } from "@misskey-dev/tsa-runtime";

type Rules = Readonly<Record<string, (...values: readonly unknown[]) => unknown>>;

const sample = instantiate(
  `import { type Expression, type Node, type Statement, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  declare(name: string, values: readonly Expression[], last: Expression) {
    return #<Statement[]>{
      const #<BindingIdentifier>(name) = [#(...values), #(last)];
      use(#<IdentifierReference>(name), #<StringLiteral>(name));
    };
  }

  importing(names: readonly string[], from: string) {
    return #<Statement>{ import { #(...names.map((name) => #<ImportSpecifier>{ #<IdentifierName>(name) })) } from #<StringLiteral>(from); };
  }

  returning(value: Expression | null) {
    return #<Statement>{ return #(value); };
  }

  huge() {
    return #<Expression>{ [1e400, 1e-400] };
  }

  big() {
    return #<Expression>{ 0x1fn };
  }
}
`,
  "Rules",
) as Rules;

it("fills names, strings and lists", () => {
  expect(shape(sample.declare!("v", [expression("1"), expression("2")], expression("3")))).toEqual(
    shape(statements('const v = [1, 2, 3];\nuse(v, "v");')),
  );
  expect(shape(sample.declare!("v", [], expression("3")))).toEqual(
    shape(statements('const v = [3];\nuse(v, "v");')),
  );
});

it("fills both names of a shorthand specifier", () => {
  expect(shape(sample.importing!(["a", "b"], "./m.js"))).toEqual(
    shape(statements('import { a, b } from "./m.js";')[0]),
  );
});

it("evaluates a hole that fills both names of a shorthand once", () => {
  const counted = instantiate(
    `import { Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  shorthand(next: () => string) {
    return #<Statement[]>{
      import { #<IdentifierName>(next()) } from "m";
      const { #<BindingIdentifier>(next()) = 1 } = o;
      export { #<IdentifierReference>(next()) };
    };
  }
}
`,
    "Rules",
  ) as { readonly shorthand: (next: () => string) => unknown };
  const names = ["a", "b", "c"];
  const next = (): string => names.shift()!;
  expect(shape(counted.shorthand(next))).toEqual(
    shape(statements('import { a } from "m";\nconst { b = 1 } = o;\nexport { c };')),
  );
});

it("builds a node from each string a list hole of a name or string literal holds", () => {
  const built = instantiate(
    `import { Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  call(names: readonly string[]) {
    return #<Expression>{ f(#<IdentifierReference[]>(...names), b) };
  }

  importing(names: readonly string[]) {
    return #<Statement>{ import { #<IdentifierName>(...names) } from "m"; };
  }

  strings(values: readonly string[]) {
    return #<Expression>{ [#<StringLiteral[]>(...values)] };
  }
}
`,
    "Rules",
  ) as Rules;
  expect(shape(built.call!(["a", "c"]))).toEqual(shape(expression("f(a, c, b)")));
  expect(shape(built.call!([]))).toEqual(shape(expression("f(b)")));
  expect(shape(built.importing!(["a", "b"]))).toEqual(
    shape(statements('import { a, b } from "m";')[0]),
  );
  expect(shape(built.strings!(["a", "b"]))).toEqual(shape(expression('["a", "b"]')));
});

it("builds a template literal from cooked text and expressions", () => {
  const built = instantiate(
    `import { type Expression, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  template(parts: readonly [string, ...(readonly [Expression, string])[]]) {
    return #<Expression>{ f(#<TemplateLiteral>(parts)) };
  }
}
`,
    "Rules",
  ) as Rules;
  expect(shape(built.template!(["a", [expression("x"), "b"]]))).toEqual(
    shape(expression(`f(\`a\${x}b\`)`)),
  );
  expect(shape(built.template!(["a"]))).toEqual(shape(expression("f(`a`)")));
  expect(print(built.template!([`\`\${\\\r`, [expression("x"), "$"]]))).toBe(
    `f(\`\\\`\\\${\\\\\\r\${x}$\`)`,
  );
});

it("keeps the type annotation after a name a hole fills", () => {
  const annotated = instantiate(
    `import { Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  declare(name: string) {
    return #<Statement>{ let #<BindingIdentifier>(name): T = 1; };
  }
}
`,
    "Rules",
  ) as { readonly declare: (name: string) => unknown };
  expect(shape(annotated.declare("v"))).toEqual(shape(statements("let v: T = 1;")[0]));
});

it("fills a nullable field with null", () => {
  expect(shape(sample.returning!(null))).toEqual(shape(functionBodyStatement("return;")));
  expect(shape(sample.returning!(expression("x")))).toEqual(
    shape(functionBodyStatement("return x;")),
  );
});

it("keeps numbers that overflow to infinity", () => {
  expect(shape(sample.huge!())).toEqual(shape(expression("[1e400, 1e-400]")));
});

it("gives a bigint literal its value as a bigint", () => {
  expect(sample.big!()).toEqual({ bigint: "31", raw: "0x1fn", type: "Literal", value: 31n });
  expect(expression("0x1fn")).toMatchObject({ value: 31n });
});

it("builds a const assertion", () => {
  const asserted = instantiate(
    `import { type Expression, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  freeze(value: Expression) {
    return #<Expression>{ #(value) as const };
  }
}
`,
    "Rules",
  ) as { readonly freeze: (value: unknown) => unknown };
  expect(shape(asserted.freeze(expression("[]")))).toEqual(shape(expression("[] as const")));
});

it("builds a union written with a leading bar", () => {
  const united = instantiate(
    `import { Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  members(values: readonly string[]) {
    return #<TSType>{ { a: | #(...values.map((value) => #<TSType>{ #<StringLiteral>(value) })) } };
  }
}
`,
    "Rules",
  ) as { readonly members: (values: readonly string[]) => unknown };
  const [alias] = statements('type T = { a: | "x" | "y" };');
  expect(shape(united.members(["x", "y"]))).toEqual(shape(alias!.typeAnnotation));
  expect(print(united.members(["x"]))).toContain('a: "x"');
});

it("gives every name a label stands for its symbol", () => {
  const labelled = instantiate(
    `import { Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  temporary(tmp: symbol) {
    return #<Statement[]>{ const #(tmp: void) = 1; use(#(tmp: void)); };
  }
}
`,
    "Rules",
  ) as Rules;
  const tmp = Symbol("tmp");
  const [declaration, call] = labelled.temporary!(tmp) as readonly [
    { readonly declarations: readonly [{ readonly id: { readonly name: unknown } }] },
    { readonly expression: { readonly arguments: readonly [{ readonly name: unknown }] } },
  ];
  expect(declaration.declarations[0].id.name).toBe(tmp);
  expect(call.expression.arguments[0].name).toBe(tmp);
});

it("prints each symbol as a temporary name the printed tree does not use", () => {
  const labelled = instantiate(
    `import { Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  chain(first: symbol, second: symbol) {
    return #<Statement[]>{ const #(first: void) = _a; const #(second: void) = #(first: void); };
  }
}
`,
    "Rules",
  ) as Rules;
  expect(print(labelled.chain!(Symbol("x"), Symbol("x")))).toBe("const _b = _a;\nconst _c = _b;");
});

it("captures a name only where a quote could build it from a string", () => {
  const rules = instantiate(
    `import { Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  labelled(tmp: symbol) {
    return #<Expression>{ #(tmp: void) };
  }
  name(node: unknown) {
    if (node #= #<Expression>{ #<IdentifierReference>(const name) }) return name;
    return undefined;
  }
}
`,
    "Rules",
  ) as Rules;
  expect(rules.name!(rules.labelled!(Symbol("tmp")))).toBeUndefined();
  expect(rules.name!(expression("a"))).toBe("a");
});

it("matches the identifiers whose name is the symbol a label holds", () => {
  const rules = instantiate(
    `import { Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  labelled(tmp: symbol) {
    return #<Expression>{ #(tmp: void) + 1 };
  }
  plain(node: unknown, tmp: symbol) {
    return node #= #<Expression>{ #(tmp: void) + 1 };
  }
  typed(node: unknown, tmp: symbol) {
    return node #= #<Expression>{ #<IdentifierReference>(tmp: void) + 1 };
  }
}
`,
    "Rules",
  ) as Rules;
  const tmp = Symbol("tmp");
  const other = Symbol("tmp");
  for (const check of ["plain", "typed"]) {
    expect(rules[check]!(rules.labelled!(tmp), tmp)).toBe(true);
    expect(rules[check]!(rules.labelled!(tmp), other)).toBe(false);
    expect(rules[check]!(expression("tmp + 1"), tmp)).toBe(false);
  }
});

const failure = (run: () => unknown): readonly [unknown, string] | undefined => {
  try {
    run();
  } catch (error) {
    return [(error as Error).constructor, (error as Error).message];
  }
  return undefined;
};

it("rejects names that are not identifiers", () => {
  const built = instantiate(
    `import { Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  call(name: string) {
    return #<Expression>{ f(#<IdentifierReference>(name)) };
  }

  strings(values: readonly string[]) {
    return #<Expression>{ [#<StringLiteral[]>(...values)] };
  }
}
`,
    "Rules",
  ) as Rules;
  expect(failure(() => built.call!("this"))).toEqual([
    InvalidTerminal,
    "'this' is not a valid IdentifierReference.",
  ]);
  expect(failure(() => built.strings!([1]))).toEqual([
    InvalidTerminal,
    "'1' is not a valid StringLiteral.",
  ]);
  expect(failure(() => sample.declare!("Note-Like", [], expression("1")))).toEqual([
    InvalidTerminal,
    "'Note-Like' is not a valid BindingIdentifier.",
  ]);
  expect(failure(() => sample.declare!("default", [], expression("1")))).toEqual([
    InvalidTerminal,
    "'default' is not a valid BindingIdentifier.",
  ]);
  expect(failure(() => sample.declare!("eval", [], expression("1")))).toEqual([
    InvalidTerminal,
    "'eval' is not a valid BindingIdentifier.",
  ]);
  expect(failure(() => sample.importing!(["default"], "./m.js"))).toEqual([
    InvalidTerminal,
    "'default' is not a valid BindingIdentifier.",
  ]);
  expect(failure(() => sample.importing!([Symbol("a")], "./m.js"))).toEqual([
    InvalidTerminal,
    "'Symbol(a)' is not a valid IdentifierName.",
  ]);
  expect(failure(() => sample.declare!(Object.create(null), [], expression("1")))).toEqual([
    InvalidTerminal,
    "'[object Object]' is not a valid BindingIdentifier.",
  ]);
  expect(
    failure(() =>
      sample.declare!(
        {
          toString() {
            throw new RangeError();
          },
        },
        [],
        expression("1"),
      ),
    ),
  ).toEqual([InvalidTerminal, "'[object Object]' is not a valid BindingIdentifier."]);
  expect(failure(() => sample.declare!(() => "a", [], expression("1")))).toEqual([
    InvalidTerminal,
    "'[object Function]' is not a valid BindingIdentifier.",
  ]);
  const revoked = Proxy.revocable({}, {});
  revoked.revoke();
  expect(failure(() => sample.declare!(revoked.proxy, [], expression("1")))).toEqual([
    InvalidTerminal,
    "'[object Object]' is not a valid BindingIdentifier.",
  ]);
  expect(failure(() => built.call!(Symbol("v")))).toBeUndefined();
});

it("refuses to print names that are not identifiers", () => {
  expect(() => print({ ...expression("a"), name: "Note-Like" })).toThrow(UnprintableNode);
  expect(() => print({ ...expression("a"), name: "default" })).toThrow(UnprintableNode);
});

it("fills numbers", () => {
  const numbers = instantiate(
    `import { Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  level(value: number) {
    return #<Expression>{ ({ level: #<NumericLiteral>(value) }) };
  }

  values(values: readonly number[]) {
    return #<Expression>{ [#<NumericLiteral[]>(...values)] };
  }
}
`,
    "Rules",
  ) as Rules;
  const level = 16;
  const fraction = 1.5;
  const large = 1e21;
  expect(shape(numbers.level!(level))).toEqual(shape(expression("({ level: 16 })")));
  expect(shape(numbers.values!([0, fraction, large]))).toEqual(shape(expression("[0, 1.5, 1e21]")));
  expect(failure(() => numbers.level!(-1))).toEqual([
    InvalidTerminal,
    "'-1' is not a valid NumericLiteral.",
  ]);
  expect(failure(() => numbers.level!(-0))).toEqual([
    InvalidTerminal,
    "'0' is not a valid NumericLiteral.",
  ]);
  expect(failure(() => numbers.level!(Number.NaN))).toEqual([
    InvalidTerminal,
    "'NaN' is not a valid NumericLiteral.",
  ]);
  expect(failure(() => numbers.level!(Number.POSITIVE_INFINITY))).toEqual([
    InvalidTerminal,
    "'Infinity' is not a valid NumericLiteral.",
  ]);
  expect(failure(() => numbers.values!(["1"]))).toEqual([
    InvalidTerminal,
    "'1' is not a valid NumericLiteral.",
  ]);
});
