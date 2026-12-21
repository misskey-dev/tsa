import { type Arms, finder } from "../packages/vscode/src/find.ts";
import { type SearchLang, searchCode } from "@misskey-dev/tsa-translator";
import { expect, it } from "vitest";
import { translations } from "../packages/vscode/src/translations.ts";

const imported = async ([lang, code]: readonly [SearchLang, string]): Promise<
  readonly [SearchLang, Arms]
> => {
  const { default: factory }: { readonly default: Arms } = await import(
    `data:text/javascript,${encodeURIComponent(code)}`
  );
  return [lang, factory];
};

const find = async (pattern: string, replacement: string | undefined) => {
  const { codes } = translations(pattern, replacement ?? null, new Set(["ts", "tsx"]));
  return finder(new Map(await Promise.all([...codes].map(imported))));
};

const found = async (pattern: string, replacement: string | undefined, text: string) =>
  (await find(pattern, replacement))(text, "a.ts").hits.map(
    ({ end, replacement: replaced, start }) => ({
      end,
      replacement: replaced,
      start,
      text: text.slice(start, end),
    }),
  );

it("finds the field at every position that reads it as one node", async () => {
  expect(await found("x", undefined, "x + 1;\nf(x);\nexport { x };\n")).toEqual([
    { end: 1, replacement: undefined, start: 0, text: "x" },
    { end: 10, replacement: undefined, start: 9, text: "x" },
    { end: 23, replacement: undefined, start: 22, text: "x" },
  ]);
});

it("replaces the outermost hits", async () => {
  expect(await found("foo(#(const a))", "bar(#(a))", "foo(foo(1));\n")).toEqual([
    { end: 11, replacement: "bar(foo(1))", start: 0, text: "foo(foo(1))" },
  ]);
});

it("finds statements when the field ends with a semicolon", async () => {
  expect(await found("foo(#(const a));", "bar(#(a));", "foo(1);\nx = foo(2);\n")).toEqual([
    { end: 7, replacement: "bar(1);", start: 0, text: "foo(1);" },
  ]);
});

it("keeps a hit without a replacement where the replacement does not fit", async () => {
  expect(await found("x", "1 + 1", "let x = x;\n")).toEqual([
    { end: 5, replacement: undefined, start: 4, text: "x" },
    { end: 9, replacement: "1 + 1", start: 8, text: "x" },
  ]);
});

it("replaces a hit with the array that the replacement builds", async () => {
  expect(await found("[#(const a)]", "[#(a), b]", "f([1]);\n")).toEqual([
    { end: 5, replacement: "[1, b]", start: 2, text: "[1]" },
  ]);
  expect(await found("[#(const a)]", "[]", "f([1]);\n")).toEqual([
    { end: 5, replacement: "[]", start: 2, text: "[1]" },
  ]);
});

it("counts offsets in UTF-16 code units", async () => {
  expect(await found("é", "ü", 'const é = "😀" + é;\n')).toEqual([
    { end: 7, replacement: "ü", start: 6, text: "é" },
    { end: 18, replacement: "ü", start: 17, text: "é" },
  ]);
});

it("finds a node whose two parts have the same shape through a capture and a hole holding it", async () => {
  expect(await found("#(const a) + #(a)", undefined, "x.y + x.y;\nx.y + x.z;\n")).toEqual([
    { end: 9, replacement: undefined, start: 0, text: "x.y + x.y" },
  ]);
});

it("reports a field that no node type reads", () => {
  expect(searchCode("a }").failures).toEqual([
    { argument: "a }", end: 3, field: "pattern", kind: "Unreadable", start: 0 },
  ]);
  expect(searchCode("x", "a }").failures).toEqual([
    { argument: "a }", end: 3, field: "replacement", kind: "Unreadable", start: 0 },
  ]);
});

it("reports a failure of a field once", () => {
  expect(searchCode("#(const a) + #<Expression[]>(a)").failures).toEqual([
    {
      argument: "#<Expression[]>(a)",
      end: 31,
      field: "pattern",
      kind: "TypedHoleMismatch",
      start: 13,
    },
  ]);
});

it("reports the parse error of a file instead of its hits", async () => {
  expect((await find("x", undefined))("const = ;\n", "a.ts")).toEqual({
    error: expect.any(String),
    hits: [],
  });
});

it("reads each file the way oxc reads a file of its extension", async () => {
  const search = await find("f(#(const a))", "g(#(a))");
  expect(search("f(<a />);\n", "a.tsx")).toEqual({
    error: undefined,
    hits: [{ end: 8, replacement: "g(<a />)", start: 0 }],
  });
  expect(search("f(<a />);\n", "a.ts")).toEqual({ error: expect.any(String), hits: [] });
  expect(search("f(<T>x);\n", "a.ts").hits).toEqual([{ end: 7, replacement: "g(<T>x)", start: 0 }]);
});

it("finds code in the scripts of a Vue file at its place in the file", async () => {
  const text = '<template><div /></template>\n<script setup lang="ts">\nf(<T>x);\n</script>\n';
  const call = "f(<T>x)";
  const start = text.indexOf(call);
  expect((await find("f(#(const a))", "g(#(a))"))(text, "a.vue")).toEqual({
    error: undefined,
    hits: [{ end: start + call.length, replacement: "g(<T>x)", start }],
  });
});

it("reads the field the way the file is read", async () => {
  const element = await find("f(<a />);", undefined);
  expect(element("f(<a />);\n", "a.tsx").hits).toEqual([
    { end: 9, replacement: undefined, start: 0 },
  ]);
  expect(element('<script lang="tsx">\nf(<a />);\n</script>\n', "a.vue").hits).toEqual([
    { end: 29, replacement: undefined, start: 20 },
  ]);
  expect(element("f(<a />);\n", "a.ts")).toEqual({ error: undefined, hits: [] });
  const assertion = await find("<T>x", undefined);
  expect(assertion("f(<T>x);\n", "a.ts").hits).toEqual([
    { end: 6, replacement: undefined, start: 2 },
  ]);
  expect(assertion("f(<T>x</T>);\n", "a.tsx")).toEqual({ error: undefined, hits: [] });
});

it("reports the failures of each reading that the files need", () => {
  const translated = (pattern: string, needed: readonly SearchLang[]) => {
    const { codes, failures } = translations(pattern, null, new Set(needed));
    return {
      failures: failures.map(({ end, field, start }) => ({ end, field, start })),
      langs: [...codes.keys()],
    };
  };
  expect(translated("f(<a />);", [])).toEqual({ failures: [], langs: [] });
  expect(translated("f(<a />);", ["tsx"])).toEqual({ failures: [], langs: ["tsx"] });
  expect(translated("f(<a />);", ["ts"])).toEqual({
    failures: [{ end: 9, field: "pattern", start: 0 }],
    langs: [],
  });
  expect(translated("f(<a />);", ["ts", "tsx"])).toEqual({
    failures: [{ end: 9, field: "pattern", start: 0 }],
    langs: ["tsx"],
  });
  expect(translated("<T>x", ["ts", "tsx"])).toEqual({
    failures: [{ end: 4, field: "pattern", start: 0 }],
    langs: ["ts"],
  });
});

it("reports a failure that every reading has once", () => {
  expect(translations("a }", null, new Set(["ts", "tsx"])).failures).toEqual([
    { end: 3, field: "pattern", message: expect.any(String), start: 0 },
  ]);
});
