import { expect, it } from "vitest";
import { deriveOxc } from "./derive-oxc.ts";
import { diagnose } from "../packages/translator/src/diagnostics.ts";

type Reported = readonly [code: number, message: string];

const code = {
  AtomInType: 5,
  AtomNotParsed: 11,
  CapturePlacement: 18,
  DuplicateCapture: 23,
  ElementCount: 7,
  ExtentMismatch: 10,
  HoleOutsideBody: 2,
  HoleTypeForm: 12,
  NameCollision: 30,
  PatternHoleInQuote: 8,
  QuoteHoleInPattern: 9,
  QuoteInsideBody: 3,
  QuoteOutsideExpression: 4,
  QuoteOutsideMember: 26,
  RestPosition: 16,
  SlotMismatch: 14,
  SpreadOutsideList: 15,
  Syntax: 1,
  TypedHoleMismatch: 13,
  UninferredGoal: 40,
  UnknownGoal: 6,
  UnsupportedGoal: 24,
  ValueHoleInDeclare: 33,
  ValueHoleInPattern: 35,
};

const inMethod = (body: string): string =>
  `import { Tsa } from "@misskey-dev/tsa-runtime";\nexport class Rules extends Tsa {\n\tm() {\n\t\t${body}\n\t}\n}\n`;

const reported = (source: string): readonly Reported[] =>
  diagnose(source, deriveOxc(source)).map((diagnostic) => [diagnostic.code, diagnostic.message]);

const syntax = (source: string): readonly Reported[] =>
  deriveOxc(source).diagnostics.map((diagnostic) => [code.Syntax, diagnostic.message]);

it("reports the parser's syntax errors under one code with the parser's message", () => {
  for (const source of [
    "const broken = #<Expression>{ 1 ;",
    "const P = #<Expression>",
    "const P = n #= #<Expression> // c\r\n",
    "const c = #<JSXChild[]>{ <a>x}</a> };",
    "const f = #<TSEmptyBodyFunctionExpression>{ (a): U {} };",
    "const t = #<TemplateElement>{ }\\u` };",
    "async function f() { return #<Expression>{ g(#(await)) }; }",
    "const q = #<VariableDeclarator>{ a = 1, b = };",
    "const p = #<TSTypePredicate>{ [] };",
    "const i = #<TSIntrinsicKeyword>{ string };",
  ].map((body) => inMethod(body))) {
    expect([source, syntax(source).length > 0]).toEqual([source, true]);
    expect([source, reported(source)]).toEqual([source, syntax(source)]);
  }
});

it("reads a hole after a minus in a type as the number that the minus negates", () => {
  for (const source of ["if (s #= #<TSType>{ -#(void) }) {}", "const q = #<TSType>{ -#(n) };"].map(
    (body) => inMethod(body),
  )) {
    expect([source, reported(source)]).toEqual([source, []]);
  }
});

it("reads a hole alone as the whole node of a goal that one form of type stands for", () => {
  for (const source of [
    "if (this #= #<TSTypePredicate>{ #(const a) }) return a;",
    "if (this #= #<TSIntrinsicKeyword>{ #(const a) }) return a;",
    "return #<TSTypePredicate>{ #(this) };",
  ].map((body) => inMethod(body))) {
    expect([source, reported(source)]).toEqual([source, []]);
  }
});

it("reads a hole alone as the whole node of a goal whose code begins with a keyword or a mark", () => {
  for (const source of [
    "if (this #= #<CatchClause>{ #(const a) }) return a;",
    "if (this #= #<TSTypeAnnotation>{ #<TSTypeAnnotation>(const a) }) return a;",
    "if (this #= #<FunctionBody>{ #(const a) }) return a;",
    "return #<CatchClause>{ #(this) };",
  ].map((body) => inMethod(body))) {
    expect([source, reported(source)]).toEqual([source, []]);
  }
});

const tsaErrors: readonly (readonly [string, readonly Reported[]])[] = [
  [
    inMethod("const e = #(x);"),
    [[code.HoleOutsideBody, "'#(x)' can only be used inside '#<T>{...}'."]],
  ],
  [
    inMethod("const a = #<Expression>{ f(#( #(x) )) };"),
    [[code.HoleOutsideBody, "'#(x)' can only be used inside '#<T>{...}'."]],
  ],
  [
    inMethod("const t = x #= #<Expression>(y);"),
    [[code.HoleOutsideBody, "'#<Expression>(y)' can only be used inside '#<T>{...}'."]],
  ],
  [
    inMethod("const g = #<Statement>{ #<Expression>{ 1 }; };"),
    [[code.QuoteInsideBody, "'#<T>{...}' cannot be used directly inside another '#<T>{...}'."]],
  ],
  [
    inMethod("const t: #<Expression>{ 1 } = 1;"),
    [[code.QuoteOutsideExpression, "'#<T>{...}' can only be used as an expression."]],
  ],
  [
    inMethod("x #= #<Expression>{ 1 } = 1;"),
    [[code.QuoteOutsideExpression, "'#<T>{...}' can only be used as an expression."]],
  ],
  [
    inMethod("const a = #<Expression>{ f(#<Array<#(x)>>(y)) };"),
    [[code.AtomInType, "'#(x)' cannot be used between '#<' and '>'."]],
  ],
  [
    inMethod("const a = #<Array<#(x)>>{ 1 };"),
    [
      [code.AtomInType, "'#(x)' cannot be used between '#<' and '>'."],
      [code.UnknownGoal, "Cannot find node type 'Array<#(x)>'."],
    ],
  ],
  [
    inMethod("if (x #= #<Expresion>{ f(#(const y)) }) {}"),
    [[code.UnknownGoal, "Cannot find node type 'Expresion'."]],
  ],
  [
    inMethod("const c = #<Statement>{ a; b; };"),
    [[code.ElementCount, "Expected exactly one 'Statement'. Use 'Statement[]' for a list."]],
  ],
  [
    inMethod("const q = #<Expression>{ #(const v) };"),
    [[code.PatternHoleInQuote, "'#(const v)' can only be used in '#= #<T>{...}'."]],
  ],
  [
    inMethod("const w = #<Expression>{ #(void) };"),
    [[code.PatternHoleInQuote, "'#(void)' can only be used in '#= #<T>{...}'."]],
  ],
  [
    inMethod("const r = #<Expression[]>{ #(...) };"),
    [[code.PatternHoleInQuote, "'#(...)' can only be used in '#= #<T>{...}'."]],
  ],
  [
    inMethod("a #= #<Expression>{ f(#(...xs)) };"),
    [[code.QuoteHoleInPattern, "'#(...xs)' cannot be used in '#= #<T>{...}'."]],
  ],
  [
    inMethod("const a = #<Expression>{ f(#<Array<Expression>>(x)) };"),
    [
      [
        code.HoleTypeForm,
        "'Array<Expression>' is not a node type or a list of one, such as 'Expression' or 'Expression[]'.",
      ],
    ],
  ],
  [
    inMethod("if (x #= #<Expression>{ f(#<Foo>(const y)) }) {}"),
    [[code.UnknownGoal, "Cannot find node type 'Foo'."]],
  ],
  [
    inMethod("if (x #= #<Expression>{ f(#<BinaryOperator>(const y)) }) {}"),
    [[code.UnknownGoal, "Cannot find node type 'BinaryOperator'."]],
  ],
  [
    inMethod("const r = #<Expression>{ f(#<BindingIdentifier>(x)) };"),
    [[code.TypedHoleMismatch, "'#<BindingIdentifier>(x)' cannot appear here."]],
  ],
  [
    inMethod("if (x #= #<Expression>{ () => #<BlockStatement>(const b) }) {}"),
    [[code.TypedHoleMismatch, "'#<BlockStatement>(const b)' cannot appear here."]],
  ],
  [
    inMethod("const s = #<Statement>{ const { #(a) = 1 } = x; };"),
    [[code.SlotMismatch, "'#(a)' does not correspond to a single node."]],
  ],
  [
    inMethod("const r = #<Expression>{ #(...xs) };"),
    [
      [
        code.SpreadOutsideList,
        "'#(...xs)' can only be used in a list, such as call arguments or array elements.",
      ],
    ],
  ],
  [
    inMethod(`const r = #<Expression>{ \`a\${#(...xs)}b\` };`),
    [
      [
        code.SpreadOutsideList,
        "'#(...xs)' can only be used in a list, such as call arguments or array elements.",
      ],
    ],
  ],
  [
    inMethod(`n #= #<Expression>{ \`a\${#(...)}\` };`),
    [
      [
        code.SpreadOutsideList,
        "'#(...)' can only be used in a list, such as call arguments or array elements.",
      ],
    ],
  ],
  [
    inMethod("if (x #= #<Expression>{ f(#(...), a) }) {}"),
    [[code.RestPosition, "'#(...)' must be the last element of its list."]],
  ],
  [
    inMethod("const t = x #= #<Expression>{ f(#(const y)) };"),
    [
      [
        code.CapturePlacement,
        "'#= #<T>{...}' that binds names can only be used in an 'if' condition, alone or joined with '&&'.",
      ],
    ],
  ],
  [
    inMethod("if (x #= #<Expression>{ f(#(const y)) } && z #= #<Expression>{ g(#(const y)) }) {}"),
    [[code.DuplicateCapture, "Cannot redeclare block-scoped variable 'y'."]],
  ],
  [
    inMethod("if (n #= #<Expression>{ f(#(x)) }) {}"),
    [[code.ValueHoleInPattern, "'#(x)' cannot be compared with a value here."]],
  ],
  [
    inMethod("const n = #<Node>{ a };"),
    [[code.UnsupportedGoal, "'Node' is not supported in '#<T>{...}'."]],
  ],
  [
    inMethod("const n = #<Node[]>{ a };"),
    [[code.UnsupportedGoal, "'Node[]' is not supported in '#<T>{...}'."]],
  ],
  [
    inMethod("const n = #<\\u004Eode>{ a };"),
    [[code.UnsupportedGoal, "'\\u004Eode' is not supported in '#<T>{...}'."]],
  ],
  [
    inMethod("const q = #{ a };"),
    [
      [
        code.UninferredGoal,
        "Cannot infer the node type of '#{...}'. Write it, as in '#<Expression>{...}'.",
      ],
    ],
  ],
  [
    inMethod("const q = #{ #(x) };"),
    [
      [
        code.UninferredGoal,
        "Cannot infer the node type of '#{...}'. Write it, as in '#<Expression>{...}'.",
      ],
    ],
  ],
  [
    inMethod("if (this #= #{ a }) return;"),
    [
      [
        code.UninferredGoal,
        "Cannot infer the node type of '#{...}'. Write it, as in '#<Expression>{...}'.",
      ],
    ],
  ],
  [
    inMethod("const n = #<Node>{ a > b + };"),
    [[code.UnsupportedGoal, "'Node' is not supported in '#<T>{...}'."]],
  ],
  [
    inMethod("const c = #<JSXChild>{ <a /> };"),
    [[code.ElementCount, "Expected exactly one 'JSXChild'. Use 'JSXChild[]' for a list."]],
  ],
  [
    inMethod("const t = #<TemplateElement>{ };"),
    [
      [
        code.ElementCount,
        "Expected exactly one 'TemplateElement'. Use 'TemplateElement[]' for a list.",
      ],
    ],
  ],
  [
    inMethod("function g() { return #<Expression>{ f(#(await)) }; }"),
    [[code.ExtentMismatch, "Cannot determine where '#' ends."]],
  ],
  [
    "export const q = #<Expression>{ 1 };\n",
    [
      [
        code.QuoteOutsideMember,
        "'#<T>{...}' can only be used in the body or initializer of a class member.",
      ],
    ],
  ],
  [
    'import { Tsa } from "@misskey-dev/tsa-runtime";\nconst statementTypes = 1;\nexport class A extends Tsa {\n\tm(nodes: unknown) {\n\t\tif (nodes #= #<Statement[]>{ #<Statement>(...const others) }) return others;\n\t}\n}\n',
    [
      [
        code.NameCollision,
        "The emitted code needs the name 'statementTypes', which this file already declares.",
      ],
    ],
  ],
  [
    'import { Tsa, declare } from "@misskey-dev/tsa-runtime";\n@declare(#{ import x from #(m); })\nexport class A extends Tsa {}\n',
    [[code.ValueHoleInDeclare, "'#(...)' in '@declare(...)' can only stand for a module name."]],
  ],
];

it("reports each tsa error with its code and message", () => {
  for (const [source, expected] of tsaErrors) {
    expect([source, reported(source)]).toEqual([source, expected]);
  }
});

const tsaErrorsBeforeSyntaxErrors: readonly (readonly [string, readonly Reported[]])[] = [
  [
    inMethod("const a = #<Expression>{ #(x)#(y) };"),
    [[code.AtomNotParsed, "'#(y)' was not parsed."]],
  ],
  [
    inMethod("const q = #<Foo>{ a };\na?.b = 1;"),
    [[code.UnknownGoal, "Cannot find node type 'Foo'."]],
  ],
];

it("reports tsa errors that come with syntax errors after them", () => {
  for (const [source, expected] of tsaErrorsBeforeSyntaxErrors) {
    expect(syntax(source).length).toBeGreaterThan(0);
    expect([source, reported(source)]).toEqual([source, [...syntax(source), ...expected]]);
  }
});
