import type * as Cases from "./cases/oxc.tsa";
import { type Program, edits, parse, print, walk } from "../packages/oxc/src/oxc.ts";
import { expect, it } from "vitest";
import { instantiate } from "./derive-oxc.ts";
import { parseAst } from "rolldown/parseAst";
import source from "./cases/oxc.tsa?raw";

const rule = instantiate(source, "Oxc") as Cases.Oxc;

const preferIncludes = (program: Program): Program => walk(program, (node) => rule.replace(node));

it("computes the edits that turn the source into the rewritten tree", () => {
  const text = "// names\nif (names.indexOf(name) !== -1) {\n    greet( name );\n}\n";
  const { program } = parse(text);
  expect(edits(text, program, preferIncludes(program), parse)).toEqual([
    { end: 26, start: 19, text: "includes" },
    { end: 39, start: 32, text: "" },
  ]);
});

it("computes no edits for a tree the rule leaves alone", () => {
  const text = "greet(name);\n";
  const { program } = parse(text);
  expect(edits(text, program, preferIncludes(program), parse)).toEqual([]);
});

it("removes a statement and leaves the rest of its line as written", () => {
  const text = "a();\n  debugger;\nb();\n";
  const { program } = parse(text);
  const result = walk(program, (node) => {
    if (node.type === "DebuggerStatement") {
      return [];
    }
    return undefined;
  });
  expect(edits(text, program, result, parse)).toEqual([{ end: 16, start: 7, text: "" }]);
});

it("reads the edited code back with the reader that read the source", () => {
  const read = (text: string) => ({
    diagnostics: [],
    program: parseAst(text, { astType: "ts", lang: "js" }),
  });
  const text = "x = a<b>(c, d);\nif (names.indexOf(name) !== -1) greet(name);\n";
  const program = read(text).program as Program;
  expect(edits(text, program, preferIncludes(program), read)).toEqual([
    { end: 33, start: 26, text: "includes" },
    { end: 46, start: 39, text: "" },
  ]);
});

it("keeps the comments and line breaks of a node it has to print again", () => {
  const text = "const o = { x, /* keep */ y: f(/* inner */ a,\n  b) };\n";
  const { program } = parse(text);
  const result = walk(program, (node) => {
    if (node.type === "Identifier" && node.name === "x") {
      return { ...node, name: "z" };
    }
    return undefined;
  });
  expect(edits(text, program, result, parse)).toEqual([{ end: 13, start: 12, text: "z" }]);
});

it("keeps the comments inside a statement whose own fields change", () => {
  const text = "function f(/* p */ a, b) {\n  // body\n  return a;\n}\n";
  const { program } = parse(text);
  const result = walk(program, (node) => {
    if (node.type === "FunctionDeclaration") {
      return { ...node, async: true };
    }
    return undefined;
  });
  expect(edits(text, program, result, parse)).toEqual([{ end: 0, start: 0, text: "async " }]);
});

it("adds and removes the items of a list and keeps the comments of the rest", () => {
  const twice = (text: string): readonly unknown[] => {
    const { program } = parse(text);
    const result = walk(program, (node) => {
      if (node.type === "CallExpression") {
        const [first] = node.arguments;
        return { ...node, arguments: [first!, first!] };
      }
      return undefined;
    });
    return edits(text, program, result, parse);
  };
  expect(twice("f(/* a */ first);\n")).toEqual([{ end: 15, start: 15, text: ", first" }]);
  const text = "f(/* a */ first, /* b */ second);\n";
  const { program } = parse(text);
  const result = walk(program, (node) => {
    if (node.type === "CallExpression") {
      return { ...node, arguments: node.arguments.slice(0, 1) };
    }
    return undefined;
  });
  expect(edits(text, program, result, parse)).toEqual([{ end: 31, start: 15, text: "" }]);
});

it("replaces the head of an optional chain with a node that is no chain element", () => {
  const text = "x = a?.b.c;\ny = a?.b.c.d;\nz = a?.b.c?.();\n";
  const { program } = parse(text);
  const [assignment] = parse('x = "hash";').program.body;
  if (
    assignment?.type !== "ExpressionStatement" ||
    assignment.expression.type !== "AssignmentExpression"
  ) {
    throw new Error("assignment");
  }
  const hash = assignment.expression.right;
  const result = walk(program, (node) => {
    if (
      node.type === "MemberExpression" &&
      node.object.type === "MemberExpression" &&
      node.object.object.type === "Identifier" &&
      node.object.object.name === "a"
    ) {
      return hash;
    }
    return undefined;
  });
  expect(edits(text, program, result, parse)).toEqual([
    { end: 10, start: 4, text: '"hash"' },
    { end: 22, start: 16, text: '"hash"' },
    { end: 36, start: 30, text: '"hash"' },
  ]);
  expect(print(result)).toBe('x = "hash";\ny = "hash".d;\nz = "hash"?.();');
});

it("prints a tree as code", () => {
  const { program } = parse("if (names.indexOf(name) !== -1) greet(name);");
  expect(print(preferIncludes(program))).toBe("if (names.includes(name)) greet(name);");
});
