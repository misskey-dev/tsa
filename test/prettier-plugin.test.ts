import * as plugin from "@misskey-dev/tsa-prettier-plugin";
import { expect, it } from "vitest";
import edges from "./fixtures/format/edges.tsa?raw";
import { format } from "prettier";
import generator from "./cases/misskey-js-generator.tsa?raw";
import goals from "./fixtures/goals/goals.tsa?raw";
import { join } from "node:path";
import { once } from "node:events";
import { parse } from "@misskey-dev/tsa-translator/parser";
import { spawn } from "node:child_process";
import { text } from "node:stream/consumers";
import transform from "./cases/transform.tsa?raw";

const options = { parser: "tsa", plugins: [plugin] };

const positions = new Set(["start", "end", "range", "raw", "atom"]);

const isIdentifierName = (value: unknown): value is string =>
  typeof value === "string" && /^[$A-Z_a-z][\w$]*$/.test(value);

const canonical = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    return value
      .filter((item: { readonly type?: unknown } | null) => item?.type !== "EmptyStatement")
      .map((item) => canonical(item));
  }
  if (typeof value === "bigint") {
    return `${value}n`;
  }
  if (typeof value !== "object" || value === null) {
    return value;
  }
  const node = value as Readonly<Record<string, unknown>>;
  if (node.type === "ParenthesizedExpression") {
    return canonical(node.expression);
  }
  if (node.type === "TSParenthesizedType") {
    return canonical(node.typeAnnotation);
  }
  const result = Object.fromEntries(
    Object.entries(node)
      .filter(([key]) => !positions.has(key))
      .map(([key, child]) => [key, canonical(child)]),
  );
  const key = node.key as Readonly<Record<string, unknown>> | undefined;
  if (node.computed === false && key?.type === "Literal" && isIdentifierName(key.value)) {
    result.key = {
      decorators: [],
      name: key.value,
      optional: false,
      type: "Identifier",
      typeAnnotation: null,
    };
  }
  return result;
};

const tree = (source: string): unknown => {
  const parsed = parse(source);
  return canonical({
    comments: parsed.comments.map((comment) =>
      source.slice(comment.start, comment.end).replaceAll(/\n[\t ]*/g, "\n"),
    ),
    constructs: parsed.constructs,
    diagnostics: parsed.diagnostics.map((diagnostic) => diagnostic.message),
    errors: parsed.errors.map((error) => error.kind),
    holes: parsed.holes,
    program: parsed.program,
  });
};

it.each([
  ["misskey-js-generator.tsa", generator],
  ["transform.tsa", transform],
  ["goals.tsa", goals],
  ["edges.tsa", edges],
])("keeps the tree of %s and formats it once for all", async (_, source) => {
  const formatted = await format(source, options);
  expect(tree(formatted)).toEqual(tree(source));
  expect(await format(formatted, options)).toBe(formatted);
});

it.each([
  [
    "prints a match on a match without the parentheses the operator does not need",
    "x = (a #= #<Expression>{ a }) #= #<Expression>{ b };\n",
    "x = a #= #<Expression>{ a } #= #<Expression>{ b };\n",
  ],
  [
    "keeps the parentheses a match needs",
    "x = !(n #= #<Expression>{ a }) || c < (a #= #<Expression>{ a });\n",
    "x = !(n #= #<Expression>{ a }) || c < (a #= #<Expression>{ a });\n",
  ],
  [
    "starts a new line after a hole that stands for statements",
    "x = #<Statement[]>{ #(...xs)\n a; };\n",
    "x = #<Statement[]>{\n  #(...xs)\n  a;\n};\n",
  ],
  [
    "keeps a hole that ends the statements on the same line",
    "x = #<Statement[]>{ a; #(...xs) };\n",
    "x = #<Statement[]>{ a; #(...xs) };\n",
  ],
  [
    "prints no semicolon after a hole that stands for members",
    "type T = { #(...xs)\n b: B };\n",
    "type T = {\n  #(...xs)\n  b: B;\n};\n",
  ],
  [
    "keeps the bar before a hole that stands for the members of a union",
    "type T = | #(...xs);\n",
    "type T = | #(...xs);\n",
  ],
  [
    "keeps a comment in an empty body inside the braces",
    "x = #<Statement[]>{ // only\n};\n",
    "x = #<Statement[]>{\n  // only\n};\n",
  ],
  [
    "drops empty statements between statements",
    "x = #<Statement[]>{ a;; b; };\n",
    "x = #<Statement[]>{ a; b; };\n",
  ],
  [
    "keeps the only empty statement",
    "x = #<EmptyStatement>{ ; };\n",
    "x = #<EmptyStatement>{ ; };\n",
  ],
  [
    "keeps a body broken when it starts on a new line",
    "x = #<Statement[]>{\n  a;\n};\n",
    "x = #<Statement[]>{\n  a;\n};\n",
  ],
  [
    "keeps a body after the arrow",
    "export const call = (callee: Expression) => #<Expression>{\n  #(callee)()\n};\n",
    "export const call = (callee: Expression) => #<Expression>{\n  #(callee)()\n};\n",
  ],
  [
    "keeps a line that fits in 100 columns",
    "const value = call(firstArgument, secondArgument, thirdArgument, fourthArgument, fifth);\n",
    "const value = call(firstArgument, secondArgument, thirdArgument, fourthArgument, fifth);\n",
  ],
  [
    "hugs the only argument when it is an arrow function that returns a body",
    "f((name) => #<Statement>{\n  export type #<BindingIdentifier>(name) = A;\n});\n",
    "f((name) => #<Statement>{\n  export type #<BindingIdentifier>(name) = A;\n});\n",
  ],
  [
    "keeps the label of a hole",
    "x = #<Expression>{ #(l:e) + #(l :  void) };\n",
    "x = #<Expression>{ #(l: e) + #(l: void) };\n",
  ],
  [
    "formats a quote without a type in a decorator of a member",
    "class Rule extends Tsa {\n  @declare(#{ let   y: string })\n  method( ) {}\n}\n",
    "class Rule extends Tsa {\n  @declare(#{ let y: string; })\n  method() {}\n}\n",
  ],
  [
    "formats a quote without a type in a decorator of a class",
    '@declare(#{\n  declare module #("x") { export const a: number }\n})\nclass Rule extends Tsa {}\n',
    '@declare(#{\n  declare module #("x") {\n    export const a: number;\n  }\n})\nclass Rule extends Tsa {}\n',
  ],
])("%s", async (_, source, expected) => {
  expect(await format(source, options)).toBe(expected);
});

const withoutSandbox =
  'data:text/javascript,Object.defineProperty(process,"platform",{value:"openbsd"})';

const formatInBox = async (
  source: string,
  args: readonly string[] = [],
  flags: readonly string[] = [],
) => {
  const child = spawn(
    process.execPath,
    [
      ...flags,
      join(import.meta.dirname, "..", "packages", "prettier-plugin", "bin", "sandbox.ts"),
      ...args,
    ],
    { stdio: ["pipe", "pipe", "ignore"], timeout: 60000 },
  );
  child.stdin.end(source);
  const [output, [status]] = await Promise.all([text(child.stdout), once(child, "exit")]);
  return { output, status };
};

it("formats a .tsa file in the sandbox", { timeout: 60000 }, async () => {
  expect(await formatInBox("x = #<Statement[]>{ a;; b; };\n")).toEqual({
    output: "x = #<Statement[]>{ a; b; };\n",
    status: 0,
  });
});

it("returns a source that does not parse as it is", { timeout: 60000 }, async () => {
  expect(await formatInBox("const = ;\n")).toEqual({ output: "const = ;\n", status: 0 });
});

it("formats with the Prettier options given as its argument", { timeout: 60000 }, async () => {
  expect(
    await formatInBox("x = #<Statement[]>{ if (a) { b; } };\n", [
      JSON.stringify({ semi: false, useTabs: true }),
    ]),
  ).toEqual({ output: "x = #<Statement[]>{\n\tif (a) {\n\t\tb\n\t}\n}\n", status: 0 });
});

it("formats a .tsa file where no sandbox is available", { timeout: 60000 }, async () => {
  expect(
    await formatInBox("x = #<Statement[]>{ a;; b; };\n", [], ["--import", withoutSandbox]),
  ).toEqual({ output: "x = #<Statement[]>{ a; b; };\n", status: 0 });
});
