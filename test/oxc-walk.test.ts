import type * as Cases from "./cases/transform.tsa";
import { InvalidReplacement, dispose, type oxc, parse, walk } from "../packages/oxc/src/oxc.ts";
import { expect, it } from "vitest";
import { instantiate, printed } from "./derive-oxc.ts";
import type { Connected } from "@misskey-dev/tsa-runtime";
import source from "./cases/transform.tsa?raw";

const rules = instantiate(source, "Rules") as InstanceType<
  Connected<typeof Cases.Rules, typeof oxc>
>;

it("replaces matched nodes", () => {
  expect(printed((ast) => rules.removeUnref(ast), "f(unref(i18n).ts.a, unref(other));")).toBe(
    "f(i18n.ts.a, unref(other));",
  );
});

it("keeps the source when no rule applies", () => {
  expect(printed((ast) => rules.removeUnref(ast), "f(unref(other));")).toBe("f(unref(other));");
});

it("does not apply the rule again inside its result", () => {
  expect(printed((ast) => rules.wrap(ast), "x + g(x);")).toBe("f(x) + g(f(x));");
});

it("continues inside a result only where the rule applies the transformation", () => {
  expect(printed((ast) => rules.inline(ast), "i18n.ts.a.replace(i18n.ts.b, i18n.ts.a);")).toBe(
    '"A".replace("B", "A");',
  );
});

it("does not look inside a node the rule returns as it is", () => {
  expect(printed((ast) => rules.keep(ast), "x + function () { return x; };")).toBe(
    "y + function() {\n\treturn x;\n};",
  );
});

it("matches a pattern's type only where the node stands in a position of that type", () => {
  expect(
    printed(
      (ast) => rules.wrap(ast),
      "g((x) => x); x = x; a.x; ({ x: x, [x]: 0 }); export { x };\n",
    ),
  ).toBe("g((x) => f(x));\nx = f(x);\na.x;\n({\n\tx: f(x),\n\t[f(x)]: 0\n});\nexport { x };");
});

it("finds the position of a node the rule reaches from the node it is given", () => {
  expect(printed((ast) => rules.sides(ast), "x = 1; a = x;")).toBe("x = 1;\nz;");
});

it("matches a hole alone only where the node stands in a position of the pattern's type", () => {
  expect(printed((ast) => rules.whole(ast), "x = x; export { x };\n")).toBe(
    "x = f(x);\nexport { x };",
  );
});

it("removes and inserts list items", () => {
  expect(printed((ast) => rules.splice(ast), "a(); debugger; twice(); b();")).toBe(
    "a();\nonce();\nonce();\nb();",
  );
});

it("limits a transformation to the nodes it is applied to", () => {
  expect(
    printed((ast) => rules.scoped(ast), "x; function inside() { x; } function outside() { x; }"),
  ).toBe("x;\nfunction inside() {\n\ty;\n}\nfunction outside() {\n\tx;\n}");
});

it("keeps the nodes it does not change", () => {
  const { program } = parse("g(1); h(x);");
  try {
    const after = walk(program, (node) => {
      if (node.type === "Identifier" && node.name === "x") {
        return { ...node, name: "y" };
      }
      return undefined;
    });
    expect([after.body[0] === program.body[0], after.body[1] === program.body[1]]).toEqual([
      true,
      false,
    ]);
  } finally {
    dispose(program);
  }
});

it("refuses a value that is not a node", () => {
  const { program } = parse("x;");
  try {
    expect(() =>
      walk(program, (node) => {
        if (node.type === "Identifier") {
          return true as never;
        }
        return undefined;
      }),
    ).toThrow(InvalidReplacement);
    expect(() =>
      walk(program, (node) => {
        if (node.type === "ExpressionStatement") {
          return [1] as never;
        }
        return undefined;
      }),
    ).toThrow(InvalidReplacement);
  } finally {
    dispose(program);
  }
});

it("refuses a list in place of the root", () => {
  const { program } = parse("x;");
  try {
    expect(() =>
      walk(program, (node) => {
        if (node.type === "Program") {
          return [];
        }
        return undefined;
      }),
    ).toThrow(InvalidReplacement);
  } finally {
    dispose(program);
  }
});
