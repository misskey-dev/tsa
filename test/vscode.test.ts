import {
  WheelClassifier,
  animated,
  startAnimation,
  wheelScroll,
  wheelUnits,
} from "../packages/vscode/src/scrolling.ts";
import {
  appendedPattern,
  fileTypePattern,
  folderSearchPath,
  nativePath,
  uriLabel,
} from "../packages/vscode/src/patterns.ts";
import {
  collapsedByDefault,
  descendantKeys,
  filePaths,
  findNode,
  resultOutline,
  resultRows,
} from "../packages/vscode/src/rows.ts";
import {
  completionText,
  countText,
  format,
  noResultsText,
  nothingFound,
  resultsLabel,
} from "../packages/vscode/src/summary.ts";
import {
  conditionArguments,
  exceptionArguments,
  includeArguments,
  sourceArguments,
} from "../packages/vscode/src/ripgrep.ts";
import entries, { notices } from "../packages/vscode/rolldown.config.ts";
import { evaluateVariable, resolveVariables } from "../packages/vscode/src/variables.ts";
import {
  exclusions,
  readsExcludeExceptions,
  siblingName,
} from "../packages/vscode/src/excludes.ts";
import { expect, it } from "vitest";
import { fileIcon, iconTheme } from "../packages/vscode/src/file-icons.ts";
import { hunks, within } from "../packages/vscode/src/hunks.ts";
import { includedPath, searchQuery } from "../packages/vscode/src/scope.ts";
import { leadingContext, lineStarts, preview } from "../packages/vscode/src/preview.ts";
import { otherFilesKey, placement } from "../packages/vscode/src/outline.ts";
import { posix, win32 } from "node:path";
import { queryCommand, sameMatches, searchResults } from "../packages/vscode/src/results.ts";
import {
  scrollPositionAt,
  scrollPositionCentered,
  scrollPositionPaged,
  slider,
} from "../packages/vscode/src/scrollbar.ts";
import { stickyOffset, stickyRows, treeShape } from "../packages/vscode/src/sticky.ts";
import type { FileReport } from "../packages/vscode/src/worker.ts";
import { InputHistory } from "../packages/vscode/src/history.ts";
import { WorkspaceFiles } from "../packages/vscode/src/files.ts";
import { compareFileExtensions } from "../packages/vscode/src/compare.ts";
import { fileURLToPath } from "node:url";
import { filesText } from "../packages/vscode/src/copy.ts";
import { globMatcher } from "../packages/vscode/src/glob.ts";
import { isBuiltin } from "node:module";
import { noticeText } from "../scripts/sandbox/notices.ts";
import { readFile } from "node:fs/promises";
import { rolldown } from "rolldown";
import { searchResultText } from "../packages/vscode/src/search-result.ts";
import { sections } from "../packages/vscode/src/sections.ts";
import { wasmModule } from "../scripts/tsa-wasm.ts";

const source = "a ( 1 );\n// keep\nb ( 2 );\nc;\nd ( 3 );\n";
const formatted = "a(1);\n// keep\nb(2);\nc;\nd(3);\n";

it("finds the lines that formatting changes", () => {
  expect(hunks(source, formatted)).toEqual([
    { end: 9, start: 0, text: "a(1);\n" },
    { end: 26, start: 17, text: "b(2);\n" },
    { end: 38, start: 29, text: "d(3);\n" },
  ]);
});

it("keeps only the changes that touch the selection", () => {
  const inside = source.indexOf("( 2");
  expect(within(hunks(source, formatted), inside, inside + "( 2".length)).toEqual([
    { end: 26, start: 17, text: "b(2);\n" },
  ]);
  const line = source.indexOf("c;");
  expect(within(hunks(source, formatted), line, line + "c;\n".length)).toEqual([]);
});

it("finds lines that formatting adds or removes", () => {
  expect(hunks("a;\n\n\nb;\n", "a;\n\nb;\n")).toEqual([{ end: 5, start: 4, text: "" }]);
  expect(hunks("a;\nb;", "a;\nb;\n")).toEqual([{ end: 5, start: 3, text: "b;\n" }]);
});

it("shows the line of a hit across line breaks of every kind", () => {
  const text = "a;\r\nfoo(1);\rbar(\n  2);\nlast";
  const starts = lineStarts(text);
  expect(starts).toEqual([
    0,
    text.indexOf("foo"),
    text.indexOf("bar"),
    text.indexOf("  2"),
    text.indexOf("last"),
  ]);
  expect(preview(text, starts, { end: 10, replacement: "f(1)", start: 4 })).toEqual({
    after: ";",
    before: "",
    character: 0,
    end: 10,
    endCharacter: 6,
    endLine: 1,
    line: 1,
    lines: ["foo(1);"],
    match: "foo(1)",
    replacement: "f(1)",
    start: 4,
  });
  expect(preview(text, starts, { end: 22, replacement: undefined, start: 12 })).toEqual({
    after: "",
    before: "",
    character: 0,
    end: 22,
    endCharacter: 5,
    endLine: 3,
    line: 2,
    lines: ["bar(", "  2);"],
    match: "bar(",
    replacement: undefined,
    start: 12,
  });
  expect(preview(text, starts, { end: 26, replacement: undefined, start: 25 })).toEqual({
    after: "t",
    before: "la",
    character: 2,
    end: 26,
    endCharacter: 3,
    endLine: 4,
    line: 4,
    lines: ["last"],
    match: "s",
    replacement: undefined,
    start: 25,
  });
});

it("shortens the text before a hit from a word boundary", () => {
  expect(leadingContext("    parts.push(")).toBe("parts.push(");
  expect(leadingContext("const value = someLongFunctionName(argumentOne, ")).toBe(
    "…(argumentOne, ",
  );
  expect(leadingContext("\t\treturn this.verbatim.concat(items).filter((item) => ")).toBe(
    "…(items).filter((item) => ",
  );
  expect(leadingContext("abcdefghijklmnopqrstuvwxyz0123456789")).toBe(
    "…klmnopqrstuvwxyz0123456789",
  );
});

const compiled = new WebAssembly.Module(
  await readFile(fileURLToPath(import.meta.resolve("@misskey-dev/tsa-translator/wasm"))),
);

it("binds the exports of the wasm when the module loads it", async () => {
  const names = WebAssembly.Module.exports(compiled).map(({ name }) => name);
  const bound: Readonly<Record<string, unknown>> & {
    readonly load: (module: WebAssembly.Module) => void;
  } = await import(`data:text/javascript,${encodeURIComponent(wasmModule(names))}`);
  expect(Object.keys(bound).toSorted()).toEqual([...names, "load"].toSorted());
  expect(bound.memory).toBeUndefined();
  bound.load(compiled);
  expect(bound.memory).toBeInstanceOf(WebAssembly.Memory);
});

const generated = () =>
  Promise.all(
    entries.map(async (entry) => {
      const build = await rolldown(entry);
      try {
        return await build.generate(entry.output);
      } finally {
        await build.close();
      }
    }),
  );

it("bundles each entry of the extension into one file", { timeout: 60000 }, async () => {
  expect(
    (await generated()).map(({ output }) => ({
      assets: output.filter((each) => each.type === "asset").map(({ fileName }) => fileName),
      imports: output
        .filter((each) => each.type === "chunk")
        .map(({ imports }) => imports.filter((id) => !isBuiltin(id))),
    })),
  ).toEqual([
    { assets: [], imports: [[]] },
    { assets: ["tsa.wasm"], imports: [[]] },
    { assets: ["tsa.wasm"], imports: [[]] },
    { assets: [], imports: [["vscode"]] },
  ]);
});

it("writes one notice for all the entries of the extension", { timeout: 60000 }, async () => {
  const written = await notices(await generated());
  expect(written.map(({ fileName }) => fileName)).toEqual([
    "THIRD-PARTY-NOTICES",
    "COPYRIGHT-library.html",
  ]);
  const text = String(written[0]!.source);
  const license = await readFile(
    fileURLToPath(import.meta.resolve("../vendor/vscode/LICENSE.txt")),
    "utf8",
  );
  expect(
    noticeText(
      [{ license: "MIT", name: "microsoft/vscode", texts: [license.trim()], version: "1.151.1" }],
      [text],
    ),
  ).toBe(text);
});

const parts = (text: string, filename: string) =>
  sections(text, filename).map(({ end, lang, options, start }) => ({
    lang,
    options,
    text: text.slice(start, end),
  }));

it("cuts the script sections out of a Vue file", () => {
  const text = [
    "<template><script-view /></template>",
    "<!-- <script>a</script> -->",
    "<script>b</script>",
    '<script setup lang="ts" generic="T extends Record<string, string>">c</script>',
    "<script>d</script>",
  ].join("\n");
  expect(parts(text, "a.vue")).toEqual([
    { lang: "ts", options: { filename: "a.vue.mjs" }, text: "b" },
    { lang: "ts", options: { filename: "a.vue.ts", sourceType: "module" }, text: "c" },
  ]);
});

it("cuts the script sections out of a Svelte file", () => {
  const text = [
    '<script context="module" lang="ts">a</script>',
    '<script lang={"ts"} accesskey=">">b</script>',
  ].join("\n");
  expect(parts(text, "a.svelte")).toEqual([
    { lang: "ts", options: { filename: "a.svelte.ts", sourceType: "module" }, text: "a" },
    { lang: "ts", options: { filename: "a.svelte.mjs" }, text: "b" },
  ]);
});

it("cuts the frontmatter and the scripts out of an Astro file", () => {
  const text = [
    "---",
    "const a = 1;",
    "---",
    '<div>{"---"}</div>',
    '<script is:inline src="x.js" />',
    '<script type="application/ld+json">{}</script>',
    '<script type="module">b</script>',
  ].join("\n");
  expect(parts(text, "a.astro")).toEqual([
    { lang: "ts", options: { filename: "a.astro.ts" }, text: "\nconst a = 1;\n" },
    { lang: "ts", options: { filename: "a.astro.ts" }, text: "" },
    { lang: "ts", options: { filename: "a.astro.ts" }, text: "b" },
  ]);
});

it("reads the field with JSX for the sections that oxc reads with JSX", () => {
  expect(
    ["a.js", "a.jsx", "a.ts", "a.mts", "a.tsx"].map((filename) =>
      sections("", filename).map(({ lang }) => lang),
    ),
  ).toEqual([["ts"], ["tsx"], ["ts"], ["ts"], ["tsx"]]);
  const text = '<script lang="jsx">a</script>\n<script setup lang="tsx">b</script>';
  expect(sections(text, "a.vue").map(({ lang }) => lang)).toEqual(["tsx", "tsx"]);
  expect(sections(text, "a.svelte").map(({ lang }) => lang)).toEqual(["tsx", "tsx"]);
});

const report = (path: string, replacements: readonly (string | undefined)[]): FileReport => ({
  hits: replacements.map((replacement, index) => ({
    after: "",
    before: "",
    character: index,
    end: index + 1,
    endCharacter: index + 1,
    endLine: 0,
    line: 0,
    lines: ["a"],
    match: "a",
    replacement,
    start: index,
  })),
  path,
  relative: path,
  root: "r",
  version: 3,
});

it("takes the messages of the latest search only", () => {
  const found = searchResults();
  expect(found.take({ id: 1, refresh: false, type: "reset" })).toBeDefined();
  expect(found.take({ ...report("a.ts", ["b"]), id: 1, type: "file" })).toBeDefined();
  expect(found.take({ error: "e", id: 0, type: "error" })).toBeUndefined();
  expect(found.paths()).toEqual(["a.ts"]);
  expect(found.take({ id: 2, refresh: false, type: "reset" })).toBeDefined();
  expect(found.take({ ...report("b.ts", ["b"]), id: 1, type: "file" })).toBeUndefined();
  expect(found.paths()).toEqual([]);
  expect(found.totals()).toEqual({ files: 0, hits: 0, replacements: 0 });
});

it("places the scrollbar slider and scrolls to where it goes", () => {
  const short = { position: 0, scrollSize: 100, trackSize: 100, viewSize: 100 };
  expect(slider(short)).toBeUndefined();
  expect(slider({ ...short, scrollSize: 10_000 })).toEqual({ position: 0, size: 20 });
  const axis = { position: 160, scrollSize: 400, trackSize: 100, viewSize: 100 };
  const placed = slider(axis);
  expect(placed).toEqual({ position: 40, size: 25 });
  if (placed === undefined) {
    return;
  }
  expect(scrollPositionAt(axis, placed, placed.position)).toBe(axis.position);
  expect(scrollPositionAt(axis, placed, -placed.size)).toBe(0);
  expect(scrollPositionAt(axis, placed, axis.trackSize)).toBe(axis.scrollSize - axis.viewSize);
  const click = { offset: 52.5 };
  expect(scrollPositionCentered(axis, placed, click.offset)).toBe(axis.position);
  const page = { above: 60, below: 260 };
  expect(scrollPositionPaged(axis, placed, placed.position - 1)).toBe(page.above);
  expect(scrollPositionPaged(axis, placed, placed.position + placed.size + 1)).toBe(page.below);
});

it("sizes and places sliders the way the workbench does", () => {
  const across = { position: 50, scrollSize: 744, trackSize: 261, viewSize: 269 };
  expect(slider(across)).toEqual({ position: 18, size: 94 });
  expect(slider({ ...across, position: 100 })).toEqual({ position: 35, size: 94 });
  const down = { position: 50, scrollSize: 5566, trackSize: 694.8, viewSize: 694.8 };
  expect(slider(down)).toEqual({ position: 6, size: 86 });
});

const stickyTree = [
  { ancestors: [], key: "a" },
  { ancestors: ["a"], key: "a1" },
  { ancestors: ["a", "a1"], key: "a1-0" },
  { ancestors: ["a", "a1"], key: "a1-1" },
  { ancestors: ["a", "a1"], key: "a1-2" },
  { ancestors: ["a"], key: "a2" },
  { ancestors: ["a", "a2"], key: "a2-0" },
  { ancestors: [], key: "b" },
  { ancestors: ["b"], key: "b1" },
  { ancestors: ["b", "b1"], key: "b1-0" },
];

const stickyShape = treeShape(stickyTree);

const stickyView = { maxCount: 7, rowHeight: 22, shape: stickyShape, viewHeight: 220 };

const keyAt = (index: number): string | undefined => stickyTree[index]?.key;

const stuck = (
  view: Partial<typeof stickyView> & { readonly scrollTop: number },
): readonly { readonly key: string | undefined; readonly position: number }[] =>
  stickyRows({ ...stickyView, ...view }).map(({ index, position }) => ({
    key: keyAt(index),
    position,
  }));

it("finds the parent and the last descendant of every row", () => {
  expect(stickyShape.ends.map(keyAt)).toEqual([
    "a2-0",
    "a1-2",
    "a1-0",
    "a1-1",
    "a1-2",
    "a2-0",
    "a2-0",
    "b1-0",
    "b1-0",
    "b1-0",
  ]);
  expect(stickyShape.parents.map(keyAt)).toEqual([
    undefined,
    "a",
    "a1",
    "a1",
    "a1",
    "a",
    "a2",
    undefined,
    "b",
    "b1",
  ]);
});

it("keeps the ancestors of the first visible row at the top", () => {
  expect(stuck({ scrollTop: 0 })).toEqual([]);
  expect(stuck({ scrollTop: 33 })).toEqual([
    { key: "a", position: 0 },
    { key: "a1", position: 22 },
  ]);
  expect(stuck({ scrollTop: 159 })).toEqual([
    { key: "b", position: 0 },
    { key: "b1", position: 22 },
  ]);
  expect(stuck({ scrollTop: 154 })).toEqual([]);
});

it("pushes a sticky row up when its last descendant leaves", () => {
  expect(stuck({ scrollTop: 70 })).toEqual([
    { key: "a", position: 0 },
    { key: "a1", position: 18 },
  ]);
});

it("limits sticky rows by count and by the height of the view", () => {
  expect(stuck({ maxCount: 1, scrollTop: 70 })).toEqual([{ key: "a", position: 0 }]);
  expect(stuck({ scrollTop: 33, viewHeight: 100 })).toEqual([{ key: "a", position: 0 }]);
  expect(stuck({ scrollTop: 33, viewHeight: 50 })).toEqual([]);
  expect(stuck({ scrollTop: 33, viewHeight: 0 })).toEqual([]);
});

it("reveals rows below the sticky rows of their ancestors", () => {
  const depth = { deep: 9, middle: 3, top: 0 };
  const offset = (at: number): number =>
    stickyOffset(at, stickyView.maxCount, stickyView.rowHeight);
  expect({
    deep: offset(depth.deep),
    middle: offset(depth.middle),
    top: offset(depth.top),
  }).toEqual({ deep: 154, middle: 66, top: 0 });
});

const wheelEvent = {
  altKey: false,
  deltaMode: 0,
  deltaX: 0,
  deltaY: 0,
  shiftKey: false,
  wheelDeltaX: undefined,
  wheelDeltaY: undefined,
};

it("reads wheel notches from the legacy deltas first", () => {
  expect(wheelUnits({ ...wheelEvent, deltaY: 100, wheelDeltaX: 0, wheelDeltaY: -120 })).toEqual({
    x: 0,
    y: -1,
  });
  expect(wheelUnits({ ...wheelEvent, deltaMode: 1, deltaY: 3 })).toEqual({ x: 0, y: -3 });
  expect(wheelUnits({ ...wheelEvent, deltaY: 80 })).toEqual({ x: 0, y: -2 });
});

const wheelOptions = { fastScrollSensitivity: 5, mac: false, mouseWheelScrollSensitivity: 1 };

const plainKeys = { altKey: false, shiftKey: false };

it("scrolls fifty pixels a notch along the predominant axis", () => {
  expect(wheelScroll({ x: 0, y: -1 }, plainKeys, wheelOptions)).toEqual({ left: 0, top: 50 });
  expect(wheelScroll({ x: 0, y: 1 }, plainKeys, wheelOptions)).toEqual({ left: 0, top: -50 });
  expect(wheelScroll({ x: -0.5, y: -1 }, plainKeys, wheelOptions)).toEqual({ left: 0, top: 50 });
  expect(wheelScroll({ x: -2, y: -1 }, plainKeys, wheelOptions)).toEqual({ left: 100, top: 0 });
});

it("applies wheel sensitivity, fast scrolling and horizontal scrolling with shift", () => {
  const alt = { altKey: true, shiftKey: false };
  const shift = { altKey: false, shiftKey: true };
  expect(wheelScroll({ x: 0, y: -1 }, alt, wheelOptions)).toEqual({ left: 0, top: 250 });
  expect(wheelScroll({ x: 0, y: -1 }, shift, wheelOptions)).toEqual({ left: 50, top: 0 });
  expect(wheelScroll({ x: 0, y: -1 }, shift, { ...wheelOptions, mac: true })).toEqual({
    left: 0,
    top: 50,
  });
  const slow = { ...wheelOptions, mouseWheelScrollSensitivity: 0.3 };
  expect(wheelScroll({ x: 0, y: -1 }, plainKeys, slow)).toEqual({ left: 0, top: 15 });
  expect(wheelScroll({ x: 0, y: -0.01 }, plainKeys, slow)).toEqual({ left: 0, top: 1 });
});

it("tells a physical wheel from a touchpad", () => {
  const wheel = new WheelClassifier();
  expect(wheel.physical()).toBe(false);
  wheel.accept({ x: 0, y: -1 });
  wheel.accept({ x: 0, y: -1 });
  expect(wheel.physical()).toBe(true);
  const touchpad = new WheelClassifier();
  touchpad.accept({ x: 0, y: -0.37 });
  touchpad.accept({ x: 0, y: -0.91 });
  expect(touchpad.physical()).toBe(false);
  const diagonal = new WheelClassifier();
  diagonal.accept({ x: -1, y: -1 });
  expect(diagonal.physical()).toBe(false);
});

it("animates smooth scrolling and skips the middle of long distances", () => {
  const near = { from: 0, now: 1000, size: 400, to: 100 };
  const animation = startAnimation(near.from, near.to, near.size, near.now);
  expect(animation).toEqual({ duration: 135, from: 0, size: 400, start: 990, to: 100 });
  const times = { end: 1125, half: 1057.5, start: 990 };
  expect({
    end: animated(animation, times.end),
    half: animated(animation, times.half),
    start: animated(animation, times.start),
  }).toEqual({
    end: { done: true, position: 100 },
    half: { done: false, position: 87 },
    start: { done: false, position: 0 },
  });
  const far = { from: 0, now: 1000, size: 400, to: 2000 };
  const ahead = startAnimation(far.from, far.to, far.size, far.now);
  const back = startAnimation(far.to, far.from, far.size, far.now);
  const steps = { early: 1012.275, late: 1079.775 };
  expect({
    back: animated(back, steps.early),
    early: animated(ahead, steps.early),
    late: animated(ahead, steps.late),
  }).toEqual({
    back: { done: false, position: 1737 },
    early: { done: false, position: 262 },
    late: { done: false, position: 1962 },
  });
});

const themeDocument = {
  file: "_default",
  fileExtensions: { "D.TS": "_declaration", ts: "_ts" },
  fileNames: { "Package.json": "_package" },
  fonts: [{ id: "glyphs", size: "150%", src: [{ format: "woff", path: "./glyphs.woff" }] }],
  iconDefinitions: {
    _declaration: { fontCharacter: "\\E002", fontColor: "#222222" },
    _default: { fontCharacter: "\\E001", fontColor: "#111111" },
    _light: { fontCharacter: "\\E003", fontColor: "#333333" },
    _package: { iconPath: "./package.svg" },
    _ts: { fontCharacter: "\\E004", fontColor: "#444444", fontSize: "120%" },
    _vue: { fontCharacter: "\\E005" },
  },
  languageIds: { vue: "_vue" },
  light: { fileExtensions: { ts: "_light" } },
};

const glyph = (code: string): string => String.fromCodePoint(Number.parseInt(code, 16));

const themeLanguages = { extensions: { ".vue": "vue" }, filenames: {} };

it("reads the fonts and the icons of an icon theme", () => {
  const theme = iconTheme(
    themeDocument,
    { highContrast: false, light: false },
    themeLanguages,
    (path) => `theme:${path}`,
  );
  expect(theme.fonts).toEqual([
    {
      family: "icon-theme-glyphs",
      sources: ["theme:./glyphs.woff"],
      style: undefined,
      weight: undefined,
    },
  ]);
  expect(theme.definitions["_default"]).toEqual({
    character: glyph("E001"),
    color: "#111111",
    family: "icon-theme-glyphs",
    image: undefined,
    size: "150%",
  });
  expect(theme.definitions["_ts"]?.size).toBe("120%");
  expect(theme.definitions["_package"]?.image).toBe("theme:./package.svg");
  expect(fileIcon(JSON.parse(JSON.stringify(theme)), "constructor")?.character).toBe(glyph("E001"));
});

it("picks the icon of a file by its name, then its extension, then its language", () => {
  const icon = (name: string, light: boolean) =>
    fileIcon(
      iconTheme(themeDocument, { highContrast: false, light }, themeLanguages, (path) => path),
      name,
    )?.character;
  expect(icon("package.json", false)).toBeUndefined();
  expect(
    fileIcon(
      iconTheme(
        themeDocument,
        { highContrast: false, light: false },
        themeLanguages,
        (path) => path,
      ),
      "PACKAGE.JSON",
    )?.image,
  ).toBe("./package.svg");
  expect(icon("index.d.ts", false)).toBe(glyph("E002"));
  expect(icon("Index.TS", false)).toBe(glyph("E004"));
  expect(icon("index.ts", true)).toBe(glyph("E003"));
  expect(icon("App.vue", false)).toBe(glyph("E005"));
  expect(icon("notes.txt", false)).toBe(glyph("E001"));
});

it("picks the icon of an open document by the language of the document the way VS Code does", () => {
  const theme = iconTheme(
    themeDocument,
    { highContrast: false, light: false },
    themeLanguages,
    (path) => path,
  );
  expect(fileIcon(theme, "Untitled-1", "vue")?.character).toBe(glyph("E005"));
  expect(fileIcon(theme, "Untitled-1.ts", "vue")?.character).toBe(glyph("E004"));
  expect(fileIcon(theme, "App.vue", "plaintext")?.character).toBe(glyph("E001"));
});

it("counts the results shown while the same search runs again", () => {
  const found = searchResults();
  found.take({ id: 1, refresh: false, type: "reset" });
  found.take({ ...report("a.ts", ["b"]), id: 1, type: "file" });
  found.take({ ...report("b.ts", ["b", "b"]), id: 1, type: "file" });
  found.take({ canceled: false, id: 1, limitHit: false, type: "done" });
  found.take({ id: 2, refresh: true, type: "reset" });
  expect(found.totals()).toEqual({ files: 2, hits: 3, replacements: 3 });
  found.take({ ...report("b.ts", ["b"]), id: 2, type: "file" });
  expect(found.totals()).toEqual({ files: 2, hits: 2, replacements: 2 });
  found.take({ canceled: false, id: 2, limitHit: false, type: "done" });
  expect(found.paths()).toEqual(["b.ts"]);
  expect(found.totals()).toEqual({ files: 1, hits: 1, replacements: 1 });
});

it("picks the hits that have a replacement", () => {
  const found = searchResults();
  found.take({ id: 1, refresh: false, type: "reset" });
  const file = report("a.ts", ["x", undefined, "z"]);
  found.take({ ...file, id: 1, type: "file" });
  expect(found.changes(["a.ts", "b.ts"], undefined)).toEqual([
    {
      hits: [
        { end: 1, replacement: "x", start: 0 },
        { end: 3, replacement: "z", start: 2 },
      ],
      path: "a.ts",
      version: 3,
    },
  ]);
  expect(found.changes(["a.ts"], file.hits.at(-1))).toEqual([
    { hits: [{ end: 3, replacement: "z", start: 2 }], path: "a.ts", version: 3 },
  ]);
  expect(found.changes(["a.ts"], file.hits[1])).toEqual([{ hits: [], path: "a.ts", version: 3 }]);
});

it("leaves dismissed hits out of the replacements and the totals", () => {
  const found = searchResults();
  found.take({ id: 1, refresh: false, type: "reset" });
  const first = report("a.ts", ["x", "y", "z"]);
  found.take({ ...first, id: 1, type: "file" });
  found.take({ ...report("b.ts", [undefined]), id: 1, type: "file" });
  expect(found.totals()).toEqual({ files: 2, hits: 4, replacements: 3 });
  expect(found.dismiss("a.ts", first.hits[1])).toEqual([first.hits[0], first.hits.at(-1)]);
  expect(found.changes(["a.ts"], undefined)).toEqual([
    {
      hits: [
        { end: 1, replacement: "x", start: 0 },
        { end: 3, replacement: "z", start: 2 },
      ],
      path: "a.ts",
      version: 3,
    },
  ]);
  expect(found.changes(["a.ts"], first.hits.at(-1))).toEqual([
    { hits: [{ end: 3, replacement: "z", start: 2 }], path: "a.ts", version: 3 },
  ]);
  expect(found.totals()).toEqual({ files: 2, hits: 3, replacements: 2 });
  expect(found.dismiss("b.ts", undefined)).toEqual([]);
  expect(found.paths()).toEqual(["a.ts"]);
  found.dismiss("a.ts", first.hits[0]);
  expect(found.dismiss("a.ts", first.hits.at(-1))).toEqual([]);
  expect(found.paths()).toEqual([]);
  expect(found.totals()).toEqual({ files: 0, hits: 0, replacements: 0 });
});

it("keeps dismissed hits out while the same search runs again", () => {
  const found = searchResults();
  let id = 0;
  const search = (refresh: boolean) => {
    id += 1;
    found.take({ id, refresh, type: "reset" });
    return file(id);
  };
  const file = (searched: number) => ({
    ...report("a.ts", []),
    hits: [
      {
        after: ");",
        before: "  f(",
        character: 4,
        end: 5,
        endCharacter: 5,
        endLine: 0,
        line: 0,
        lines: ["  f(a);"],
        match: "a",
        replacement: undefined,
        start: 4,
      },
      {
        after: ");",
        before: "  f(",
        character: 4,
        end: 13,
        endCharacter: 5,
        endLine: 1,
        line: 1,
        lines: ["  f(a);"],
        match: "a",
        replacement: undefined,
        start: 12,
      },
      {
        after: ");",
        before: "  g(",
        character: 4,
        end: 21,
        endCharacter: 5,
        endLine: 2,
        line: 2,
        lines: ["  g(a);"],
        match: "a",
        replacement: undefined,
        start: 20,
      },
    ],
    id: searched,
    type: "file" as const,
  });
  const first = search(false);
  found.take(first);
  found.dismiss("a.ts", first.hits[0]);
  const again = search(true);
  expect(found.take(again)).toEqual({ ...again, hits: again.hits.slice(1) });
  found.dismiss("a.ts", undefined);
  expect(found.take(search(true))).toBeUndefined();
  expect(found.paths()).toEqual([]);
  const fresh = search(false);
  expect(found.take(fresh)).toEqual(fresh);
});

it("labels the results the way the Search view of VS Code does", () => {
  const strings = {
    resultFile: "{0} result in {1} file",
    results: "Search",
    resultsAria: " - Search: {0}",
    resultsEmpty: "Empty Search",
    resultsFile: "{0} results in {1} file",
    resultsFiles: "{0} results in {1} files",
  };
  const none = { files: 0, hits: 0, replacements: 0 };
  expect(resultsLabel(strings, none, undefined)).toBe("Search");
  expect(resultsLabel(strings, none, "")).toBe("Empty Search");
  expect(resultsLabel(strings, none, "#(a)")).toBe("0 results in 0 files - Search: #(a)");
  expect(resultsLabel(strings, { files: 2, hits: 3, replacements: 0 }, "#(a)")).toBe(
    "3 results in 2 files - Search: #(a)",
  );
});

it("words the totals as the Search view of VS Code does", () => {
  const strings = {
    resultFile: "{0} result in {1} file",
    resultsFile: "{0} results in {1} file",
    resultsFiles: "{0} results in {1} files",
  };
  const done = { blank: false, failed: false, finished: true };
  const none = { files: 0, hits: 0, replacements: 0 };
  expect(countText(strings, { files: 1, hits: 1, replacements: 0 })).toBe("1 result in 1 file");
  expect(countText(strings, { files: 1, hits: 3, replacements: 0 })).toBe("3 results in 1 file");
  expect(countText(strings, { files: 2, hits: 3, replacements: 0 })).toBe("3 results in 2 files");
  expect(countText(strings, none)).toBe("0 results in 0 files");
  expect(nothingFound(none, done)).toBe(true);
  expect(nothingFound(none, { ...done, finished: false })).toBe(false);
  expect(nothingFound(none, { ...done, blank: true })).toBe(false);
  expect(nothingFound(none, { ...done, failed: true })).toBe(false);
  expect(nothingFound({ files: 1, hits: 1, replacements: 0 }, done)).toBe(false);
  expect(format("{1} of {0}, {2}", 0, 1)).toBe("1 of 0, {2}");
});

it("words the empty results by the files to include and to exclude", () => {
  const strings = {
    noResults: "none",
    noResultsExcluding: "none excluding {0}",
    noResultsIn: "none in {0}",
    noResultsInExcluding: "none in {0} excluding {1}",
    noResultsOpen: "none open",
    noResultsOpenExcluding: "none open excluding {0}",
    noResultsOpenIn: "none open in {0}",
    noResultsOpenInExcluding: "none open in {0} excluding {1}",
  };
  const words = (include: string, exclude: string, onlyOpenEditors: boolean): string =>
    noResultsText(strings, { exclude, include, onlyOpenEditors });
  expect(words("", "", false)).toBe("none");
  expect(words("a", "", false)).toBe("none in a");
  expect(words("", "b", false)).toBe("none excluding b");
  expect(words("a", "b", false)).toBe("none in a excluding b");
  expect(words("", "", true)).toBe("none open");
  expect(words("a", "", true)).toBe("none open in a");
  expect(words("", "b", true)).toBe("none open excluding b");
  expect(words("a", "b", true)).toBe("none open in a excluding b");
});

it("announces the end of a search the way the Search view of VS Code does", () => {
  const strings = {
    canceled: "canceled - ",
    noResults: "none",
    noResultsExcluding: "none excluding {0}",
    noResultsIn: "none in {0}",
    noResultsInExcluding: "none in {0} excluding {1}",
    noResultsOpen: "none open",
    noResultsOpenExcluding: "none open excluding {0}",
    noResultsOpenIn: "none open in {0}",
    noResultsOpenInExcluding: "none open in {0} excluding {1}",
    searchReturned: "Search returned {0} results in {1} files",
  };
  const done = { blank: false, failed: false, finished: true };
  const none = { files: 0, hits: 0, replacements: 0 };
  const filters = { canceled: false, exclude: "", include: "a", onlyOpenEditors: false };
  const some = { files: 1, hits: 1, replacements: 0 };
  expect(completionText(strings, some, done, filters)).toBe("Search returned 1 results in 1 files");
  expect(completionText(strings, some, done, { ...filters, canceled: true })).toBe(
    "Search returned 1 results in 1 files",
  );
  expect(completionText(strings, none, done, filters)).toBe("none in a");
  expect(completionText(strings, none, done, { ...filters, canceled: true })).toBe("canceled - ");
  expect(completionText(strings, none, { ...done, failed: true }, filters)).toBeUndefined();
  expect(completionText(strings, none, { ...done, blank: true }, filters)).toBeUndefined();
});

it("tells a search that finds the same matches as the previous query", () => {
  const query = { generation: 0, pattern: "a", replacement: null };
  expect(sameMatches(undefined, query)).toBe(false);
  expect(sameMatches(query, { ...query })).toBe(true);
  expect(sameMatches(query, { ...query, replacement: "b" })).toBe(true);
  expect(sameMatches(query, { ...query, pattern: "b" })).toBe(false);
  expect(sameMatches(query, { ...query, generation: 1 })).toBe(false);
});

it("sends an empty replacement as no replacement", () => {
  const generation = 2;
  const limit = 3;
  expect(queryCommand("a", "", generation, limit)).toEqual({
    generation,
    limit,
    pattern: "a",
    replacement: null,
    type: "query",
  });
  expect(queryCommand("a", "b", generation, limit)).toEqual({
    generation,
    limit,
    pattern: "a",
    replacement: "b",
    type: "query",
  });
});

const opened = (workspace: WorkspaceFiles<string>, folder: string, name: string, text: string) =>
  workspace.open({
    filename: `file:///${name}`,
    folder,
    location: name,
    path: `file:///${name}`,
    relative: name,
    root: folder,
    text,
  });

it("numbers each text of a file anew", () => {
  const workspace = new WorkspaceFiles<string>();
  expect(opened(workspace, "f", "a.ts", "a").version).toBe(1);
  expect(workspace.update("file:///a.ts", "a")).toBeUndefined();
  expect(workspace.update("file:///b.ts", "b")).toBeUndefined();
  expect(workspace.update("file:///a.ts", "b")).toEqual({
    filename: "file:///a.ts",
    folder: "f",
    location: "a.ts",
    path: "file:///a.ts",
    relative: "a.ts",
    root: "f",
    text: "b",
    version: 2,
  });
  expect(workspace.files()).toEqual({
    closed: [],
    complete: true,
    opened: [
      {
        filename: "file:///a.ts",
        path: "file:///a.ts",
        relative: "a.ts",
        root: "f",
        text: "b",
        version: 2,
      },
    ],
    type: "files",
  });
});

it("closes the files of the folder that stops", () => {
  const workspace = new WorkspaceFiles<string>();
  opened(workspace, "f", "a.ts", "a");
  opened(workspace, "g", "b.ts", "b");
  opened(workspace, "f", "c.ts", "c");
  expect(workspace.closeFolder("f")).toEqual(["file:///a.ts", "file:///c.ts"]);
  expect(workspace.files().opened.map(({ path }) => path)).toEqual(["file:///b.ts"]);
  expect(workspace.delete("file:///b.ts")).toBe(true);
  expect(workspace.delete("file:///b.ts")).toBe(false);
});

it("closes the files under a path that disappears", () => {
  const workspace = new WorkspaceFiles<string>();
  for (const name of ["a/b.ts", "a/c/d.ts", "ab.ts", "e.ts"]) {
    opened(workspace, "f", name, "");
  }
  expect(workspace.closeTree("file:///a")).toEqual(["file:///a/b.ts", "file:///a/c/d.ts"]);
  expect(workspace.closeTree("file:///e.ts")).toEqual(["file:///e.ts"]);
  expect(workspace.entries().map(({ path }) => path)).toEqual(["file:///ab.ts"]);
});

it("replaces the files only in the version that the view saw", () => {
  const workspace = new WorkspaceFiles<string>();
  opened(workspace, "f", "a.ts", "a");
  opened(workspace, "f", "b.ts", "b");
  workspace.update("file:///b.ts", "c");
  const hits = [{ end: 1, replacement: "x", start: 0 }];
  expect(
    workspace
      .targets([
        { hits, path: "file:///a.ts", version: 1 },
        { hits, path: "file:///b.ts", version: 2 },
        { hits, path: "file:///c.ts", version: 1 },
      ])
      .map(({ file }) => file.path),
  ).toEqual(["file:///a.ts"]);
});

it("merges the exclude settings the way the search of VS Code does", () => {
  expect(
    exclusions(
      [
        { "**/a": true, "**/b": true, "**/c": { when: "$(basename).ts" }, "**/d": false },
        { "!**/a/k": true, "**/b": false, "**/e": true },
      ],
      false,
    ),
  ).toEqual({
    conditions: [{ pattern: "**/c", when: "$(basename).ts" }],
    exceptions: [],
    patterns: ["**/a", "!**/a/k", "**/e"],
  });
  expect(exclusions([{ "**/b": false }, {}], false)).toEqual({
    conditions: [],
    exceptions: [],
    patterns: [],
  });
});

it("reads the exceptions of the exclude settings the way the search of VS Code does", () => {
  expect(
    exclusions(
      [
        {
          " ! **/f// ": true,
          "!**/a/k": true,
          "!**/g": false,
          "!**/h": { when: "$(basename).ts" },
          "!/i": true,
          "**/a": true,
        },
      ],
      true,
    ),
  ).toEqual({ conditions: [], exceptions: ["**/f", "**/a/k"], patterns: ["**/a"] });
});

it("reads the exclude exceptions from VS Code 1.145 on", () => {
  expect(readsExcludeExceptions("1.144.2")).toBe(false);
  expect(readsExcludeExceptions("1.99.0")).toBe(false);
  expect(readsExcludeExceptions("1.145.0")).toBe(true);
  expect(readsExcludeExceptions("1.152.0-insider")).toBe(true);
  expect(readsExcludeExceptions("2.0.0")).toBe(true);
});

const listing = {
  followSymlinks: true,
  ignoreGlobCase: false,
  threads: 0,
  useGlobalIgnoreFiles: false,
  useIgnoreFiles: true,
  useParentIgnoreFiles: false,
};

const listed = [
  "--files",
  "--hidden",
  "--no-require-git",
  "--no-config",
  "--null",
  "--path-separator",
  "/",
];

it("lists the source files with the settings the way the Search view of VS Code does", () => {
  expect(sourceArguments("**/*.{js,ts}", ["**/node_modules", "build", "/out"], listing)).toEqual([
    ...listed,
    "--no-ignore-parent",
    "--follow",
    "--no-ignore-global",
    "--glob",
    "**/*.{js,ts}",
    "--glob",
    "!**/node_modules",
    "--glob",
    "!/build",
    "--glob",
    "!/out",
  ]);
  expect(
    sourceArguments("**/*.ts", ["**/node_modules"], {
      followSymlinks: false,
      ignoreGlobCase: true,
      threads: 4,
      useGlobalIgnoreFiles: true,
      useIgnoreFiles: false,
      useParentIgnoreFiles: true,
    }),
  ).toEqual([
    ...listed,
    "--ignore-file-case-insensitive",
    "--no-ignore",
    "--threads",
    "4",
    "--glob",
    "**/*.ts",
    "--iglob",
    "!**/node_modules",
  ]);
  expect(sourceArguments("**/*.ts", [], { ...listing, useParentIgnoreFiles: true })).toEqual([
    ...listed,
    "--follow",
    "--no-ignore-global",
    "--glob",
    "**/*.ts",
  ]);
});

it("lists the files that a condition names past the same excludes", () => {
  expect(conditionArguments("src/*.js", ["**/node_modules"], listing)).toEqual([
    ...listed,
    "--no-ignore-parent",
    "--follow",
    "--no-ignore-global",
    "--glob",
    "/src/*.js",
    "--glob",
    "!**/node_modules",
  ]);
});

it("lists the exceptions of the excludes the way the Search view of VS Code does", () => {
  expect(exceptionArguments(["**/node_modules/k"], listing)).toEqual([
    ...listed,
    "--no-ignore",
    "--follow",
    "--no-ignore-global",
    "--glob",
    "**/node_modules/k",
    "--glob",
    "**/node_modules/k/**",
    "--glob",
    "!**/.git",
    "--glob",
    "!**/.svn",
    "--glob",
    "!**/.hg",
    "--glob",
    "!**/.jj",
  ]);
  expect(
    exceptionArguments(["src/{a,b}/k.ts", ".GIT/x"], { ...listing, ignoreGlobCase: true }).filter(
      (argument) => argument !== "--iglob",
    ),
  ).toEqual([
    ...listed,
    "--ignore-file-case-insensitive",
    "--no-ignore",
    "--follow",
    "--no-ignore-global",
    "!*",
    "/src/",
    "/src/a/",
    "/src/b/",
    "/.GIT/",
    "/src/a/k.ts",
    "/src/a/k.ts/**",
    "/src/b/k.ts",
    "/src/b/k.ts/**",
    "/.GIT/x",
    "/.GIT/x/**",
    "!**/.svn",
    "!**/.hg",
    "!**/.jj",
  ]);
});

it("spreads the brace groups of the exceptions the way the Search view of VS Code does", () => {
  const globs = (exception: string): readonly string[] =>
    exceptionArguments([`**/${exception}`], listing).filter(
      (argument, index, all) =>
        all[index - 1] === "--glob" && !argument.startsWith("!") && !argument.endsWith("/**"),
    );
  expect(globs("{a,b}{c,}")).toEqual(["**/ac", "**/bc"]);
  expect(globs("{a,,b}")).toEqual(["**/a", "**/", "**/b"]);
  expect(globs("{a,{b}}")).toEqual(["**/{a,{b}}"]);
  expect(globs(String.raw`a\{b\}`)).toEqual(["**/a{b}"]);
  expect(globs(String.raw`a\*{[b,c],d}`)).toEqual([String.raw`**/a\*[b,c]`, String.raw`**/a\*d`]);
  expect(globs("{}e")).toEqual(["**/e"]);
  expect(globs("f{g")).toEqual(["**/f{g"]);
});

it("names the sibling that a condition asks for", () => {
  expect(siblingName("$(basename).ts", "a.b.js")).toBe("a.b.ts");
  expect(siblingName("$(basename).ts", ".eslintrc")).toBe(".eslintrc.ts");
  expect(siblingName("$(basename).$(basename)", "a.js")).toBe("a.$(basename)");
  expect(siblingName("index.ts", "a.js")).toBe("index.ts");
});

it("orders the files by their extension, then by their name", () => {
  expect(["b.ts", "a.js", "a.ts", "c", "a.d.ts"].toSorted(compareFileExtensions)).toEqual([
    "c",
    "a.js",
    "a.ts",
    "a.d.ts",
    "b.ts",
  ]);
});

const outlineRoots = [
  { base: "", description: "", folder: "r1", index: 0, key: "r1", name: "one" },
  { base: "", description: "", folder: "r2", index: 1, key: "r2", name: "two" },
];

const otherRoot = (index: number) => ({
  base: "",
  description: "",
  folder: otherFilesKey,
  index,
  key: otherFilesKey,
  name: "Other files",
});

const description = (_folder: string, relative: string): string =>
  relative.slice(0, Math.max(relative.lastIndexOf("/"), 0));

const outlineOptions = (mode: "list" | "tree") =>
  ({ description, ignoreCase: false, mode, sortOrder: "default" }) as const;

const rooted = (root: string, relative: string, hits = 1): FileReport => ({
  ...report(
    `file:///${root}/${relative}`,
    Array.from({ length: hits }, () => undefined),
  ),
  relative,
  root,
});

const shapes = (rows: readonly { readonly kind: string; readonly level: number }[]) =>
  rows.map(({ kind, level }) => ({ kind, level }));

it("lists the files under their folders, the shallower first", () => {
  const hitsOfB = 2;
  const rows = resultRows({
    expanded: () => true,
    options: outlineOptions("list"),
    reports: [rooted("r1", "a/b.ts", hitsOfB), rooted("r1", "c.ts")],
    roots: outlineRoots,
  });
  expect(shapes(rows)).toEqual([
    { kind: "file", level: 1 },
    { kind: "hit", level: 2 },
    { kind: "file", level: 1 },
    { kind: "hit", level: 2 },
    { kind: "hit", level: 2 },
  ]);
  expect(rows.map(({ node }) => node).filter((node) => node?.kind === "file")).toMatchObject([
    { description: "", name: "c.ts" },
    { description: "a", name: "b.ts" },
  ]);
});

it("groups the files by the workspace folders and compresses the single folders", () => {
  const input = {
    options: outlineOptions("tree"),
    reports: [rooted("r2", "c.ts"), rooted("r1", "src/lib/b.ts"), rooted("r1", "src/lib/a.ts")],
    roots: outlineRoots,
  };
  const rows = resultRows({ ...input, expanded: () => true });
  expect(shapes(rows)).toEqual([
    { kind: "root", level: 1 },
    { kind: "folder", level: 2 },
    { kind: "file", level: 3 },
    { kind: "hit", level: 4 },
    { kind: "file", level: 3 },
    { kind: "hit", level: 4 },
    { kind: "root", level: 1 },
    { kind: "file", level: 2 },
    { kind: "hit", level: 3 },
  ]);
  const [, folder] = rows;
  expect(folder?.node?.kind === "folder" && folder.node.names).toEqual(["src", "lib"]);
  expect(folder?.ancestors).toEqual(["root:r1"]);
  const nodes = resultOutline(input);
  expect(nodes.slice(0, 1).flatMap(filePaths)).toEqual([
    "file:///r1/src/lib/a.ts",
    "file:///r1/src/lib/b.ts",
  ]);
  expect(nodes.slice(0, 1).flatMap(descendantKeys)).toEqual([
    "root:r1",
    "folder:r1/src/lib",
    "file:file:///r1/src/lib/a.ts",
    "file:file:///r1/src/lib/b.ts",
  ]);
  expect(
    findNode(nodes, "file:file:///r1/src/lib/b.ts")?.ancestors.map(({ kind }) => kind),
  ).toEqual(["root", "folder"]);
});

it("shows the results of a single workspace folder without the folder", () => {
  const rows = resultRows({
    expanded: () => false,
    options: outlineOptions("tree"),
    reports: [rooted("r2", "c.ts")],
    roots: outlineRoots,
  });
  expect(shapes(rows)).toEqual([{ kind: "file", level: 1 }]);
});

it("lists the open files outside the workspace folders the way the Search view of VS Code does", () => {
  const outside = (path: string): FileReport => ({
    ...report(`file://${path}`, [undefined]),
    relative: path,
    root: otherFilesKey,
  });
  const input = {
    options: outlineOptions("tree"),
    reports: [outside("/o/x/b.ts"), rooted("r1", "src/a.ts"), outside("/o/a.ts")],
    roots: [...outlineRoots, otherRoot(outlineRoots.length)],
  };
  const nodes = resultOutline(input);
  expect(nodes.map(({ key, kind }) => [kind, key])).toEqual([
    ["root", "r1"],
    ["root", otherFilesKey],
  ]);
  expect(
    nodes[1]?.kind === "root" &&
      nodes[1].children.map((node) => node.kind === "file" && [node.name, node.description]),
  ).toEqual([
    ["a.ts", "/o"],
    ["b.ts", "/o/x"],
  ]);
  expect(
    resultOutline({ ...input, reports: [outside("/o/a.ts")] }).map(
      (node) => node.kind === "file" && [node.name, node.description],
    ),
  ).toEqual([["a.ts", "/o"]]);
});

it("groups the files by the folders to search, in their order, the way the Search view of VS Code does", () => {
  const outside = (path: string): FileReport => ({
    ...report(`file://${path}`, [undefined]),
    relative: path,
    root: otherFilesKey,
  });
  const queried = [
    { base: "", description: "", folder: "r2", index: 0, key: "r2", name: "two" },
    { base: "src", description: "one", folder: "r1", index: 1, key: "r1/src", name: "src" },
    {
      base: "/o/x",
      description: "/o",
      folder: otherFilesKey,
      index: 2,
      key: `${otherFilesKey}//o/x`,
      name: "x",
    },
  ];
  const roots = [...queried, otherRoot(queried.length)];
  const nodes = resultOutline({
    options: outlineOptions("tree"),
    reports: [
      rooted("r1", "src/lib/a.ts"),
      rooted("r1", "src/z.ts"),
      rooted("r1", "lib/b.ts"),
      rooted("r2", "c.ts"),
      outside("/o/x/y/d.ts"),
      outside("/o/e.ts"),
    ],
    roots,
  });
  const shown = (node: (typeof nodes)[number]): unknown => {
    if (node.kind === "file") {
      return [node.name, node.description];
    }
    if (node.kind === "folder") {
      return [node.relative, node.children.map(shown)];
    }
    return [node.key, node.children.map(shown)];
  };
  expect(nodes.map(shown)).toEqual([
    ["r2", [["c.ts", ""]]],
    [
      "r1/src",
      [
        ["lib", [["a.ts", ""]]],
        ["z.ts", "src"],
      ],
    ],
    [`${otherFilesKey}//o/x`, [["y", [["d.ts", ""]]]]],
    [
      otherFilesKey,
      [
        ["e.ts", "/o"],
        ["b.ts", "lib"],
      ],
    ],
  ]);
  expect(placement(roots, true)("r1", "SRC/a.ts")).toEqual({ relative: "a.ts", root: roots[1] });
  expect(placement(roots, false)("r1", "SRC/a.ts")).toEqual({
    relative: "SRC/a.ts",
    root: roots[3],
  });
});

it("matches the globs the way VS Code does", () => {
  const matches = (pattern: string, path: string, ignoreCase = false): boolean =>
    globMatcher(pattern, ignoreCase)(path);
  expect(matches("**/src/**", "/w/src/a.ts")).toBe(true);
  expect(matches("**/src", "/w/src")).toBe(true);
  expect(matches("**/src/**", "/w/srcs/a.ts")).toBe(false);
  expect(matches("src/**", "src")).toBe(true);
  expect(matches("src/**", "src/a/b.ts")).toBe(true);
  expect(matches("src/**", "/w/src/a.ts")).toBe(false);
  expect(matches("**/*.ts", "/w/a.ts")).toBe(true);
  expect(matches("*.ts", "a/b.ts")).toBe(false);
  expect(matches("a**b.ts", "axb.ts")).toBe(true);
  expect(matches("a**b.ts", "a/x/b.ts")).toBe(false);
  expect(matches("a/**/b.ts", "a/b.ts")).toBe(true);
  expect(matches("a/**/b.ts", "a/x/y/b.ts")).toBe(true);
  expect(matches("?.ts", "a.ts")).toBe(true);
  expect(matches("?.ts", "/.ts")).toBe(false);
  expect(matches("[ab].ts", "b.ts")).toBe(true);
  expect(matches("[!ab].ts", "b.ts")).toBe(false);
  expect(matches("[!ab].ts", "c.ts")).toBe(true);
  expect(matches("[[]a[]].ts", "[a].ts")).toBe(true);
  expect(matches("{a,b/c}.ts", "b/c.ts")).toBe(true);
  expect(matches("**/{src,lib}/**", "/w/lib/a.ts")).toBe(true);
  expect(matches("**/SRC/**", "/w/src/a.ts")).toBe(false);
  expect(matches("**/SRC/**", "/w/src/a.ts", true)).toBe(true);
  expect(matches("**/src/", "/w/src")).toBe(true);
  expect(matches("**/s*c/", "/w/src")).toBe(true);
  expect(matches("**", "/anything/at/all")).toBe(true);
  expect(matches(" **/a.ts ", "/w/a.ts")).toBe(true);
  expect(matches("**/a.ts", "C:\\w\\a.ts")).toBe(true);
  expect(matches("[z-a]", "a")).toBe(false);
});

it("decides the open editors to search the way the Search view of VS Code does", () => {
  const options = {
    home: "/h",
    roots: [
      { name: "plugin", path: "/a/plugin" },
      { name: "mapper", path: "/a/mapper" },
    ],
    single: false,
  };
  const settings = exclusions(
    [{ "!**/gen/keep": true, "**/*.d.ts": { when: "$(basename).ts" }, "**/gen": true }],
    true,
  );
  const included = (
    include: string,
    exclude: string,
    path: string,
    useExcludes = true,
  ): boolean => {
    const query = searchQuery(include, exclude, options);
    if ("missing" in query) {
      throw new Error(query.missing);
    }
    let held: typeof settings | undefined = undefined;
    if (useExcludes) {
      held = settings;
    }
    return includedPath(query, { exclusions: () => held, ignoreCase: false })(path);
  };
  expect(included("plugin/src", "", "/a/plugin/src/print.ts")).toBe(true);
  expect(included("plugin/src", "", "/a/mapper/src/x.ts")).toBe(false);
  expect(included("**/src", "", "/a/plugin/src/print.ts")).toBe(true);
  expect(included("", "", "/o/x.ts")).toBe(true);
  expect(included("./plugin", "", "/o/x.ts")).toBe(false);
  expect(included("./plugin", "", "/a/plugin/src/print.ts")).toBe(true);
  expect(included("./plugin/src", "", "/a/plugin/lib/x.ts")).toBe(false);
  expect(included("", "a", "/a/plugin/src/print.ts")).toBe(false);
  expect(included("", "", "/a/plugin/gen/x.ts")).toBe(false);
  expect(included("", "", "/a/plugin/gen/x.ts", false)).toBe(true);
  expect(included("", "", "/a/plugin/gen/keep/x.ts")).toBe(true);
  expect(included("", "", "/a/plugin/.git/gen/keep/x.ts")).toBe(false);
  expect(included("", "", "/a/plugin/src/a.d.ts")).toBe(true);
  expect(included("", "./plugin", "/a/plugin/src/print.ts")).toBe(true);
  expect(included("", "./plugin/src", "/a/plugin/src/print.ts")).toBe(false);
});

it("collapses the results by default the way the Search view of VS Code does", () => {
  const limit = 10;
  expect(collapsedByDefault("file", limit + 1, "auto")).toBe(true);
  expect(collapsedByDefault("file", limit, "auto")).toBe(false);
  expect(collapsedByDefault("folder", 1, "alwaysCollapse")).toBe(true);
  expect(collapsedByDefault("hit", 0, "alwaysCollapse")).toBe(false);
  expect(collapsedByDefault("file", limit + 1, "alwaysExpand")).toBe(false);
});

const singleRoot = { home: "/h", roots: [{ name: "w", path: "/w" }], single: true };

const twoRoots = {
  home: "/h",
  roots: [
    { name: "one", path: "/a/one" },
    { name: "two", path: "/a/two" },
  ],
  single: false,
};

const folderQueries = (include: string, exclude: string, options: typeof singleRoot) => {
  const query = searchQuery(include, exclude, options);
  if ("missing" in query) {
    return query;
  }
  return query.folders.map(({ includes, root }) => ({ includes, root }));
};

it("reads the files to include the way the Search view of VS Code does", () => {
  expect(searchQuery("src, *.ts", "", singleRoot)).toEqual({
    excludes: [],
    folders: [{ excludes: [], includes: undefined, root: "/w" }],
    includes: ["**/src/**", "**/src", "**/*.ts/**", "**/*.ts"],
    searchPaths: false,
  });
  expect(searchQuery("./lib", "", singleRoot)).toEqual({
    excludes: [],
    folders: [{ excludes: [], includes: ["lib", "lib/**"], root: "/w" }],
    includes: [],
    searchPaths: true,
  });
  const home = { ...singleRoot, roots: [{ name: "h", path: "/h" }] };
  expect(folderQueries("~/x", "", home)).toEqual([{ includes: undefined, root: "/h/x" }]);
  expect(folderQueries("~, /h/a/../x/", "", home)).toEqual([
    { includes: undefined, root: "/h" },
    { includes: undefined, root: "/h/x" },
  ]);
  expect(folderQueries("../o", "", home)).toEqual([{ includes: undefined, root: "/o" }]);
  expect(folderQueries("./two/src", "", twoRoots)).toEqual([
    { includes: ["src", "src/**"], root: "/a/two" },
  ]);
  expect(folderQueries("./two, ./one", "", twoRoots)).toEqual([
    { includes: undefined, root: "/a/two" },
    { includes: undefined, root: "/a/one" },
  ]);
  expect(searchQuery("./three", "", twoRoots)).toEqual({ missing: "three" });
  const named = {
    ...twoRoots,
    roots: [
      { name: "a-b.c", path: "/a/a-b.c" },
      { name: "a", path: "/a/a" },
    ],
  };
  expect(folderQueries("./a-b.c/src, ./a", "", named)).toEqual([
    { includes: ["src", "src/**"], root: "/a/a-b.c" },
    { includes: undefined, root: "/a/a" },
  ]);
  expect(searchQuery("./a-bxc", "", named)).toEqual({ missing: "a-bxc" });
});

it("reads the files to exclude the way the Search view of VS Code does", () => {
  expect(searchQuery("", "./one", twoRoots)).toEqual({
    excludes: [],
    folders: [{ excludes: [], includes: undefined, root: "/a/two" }],
    includes: [],
    searchPaths: false,
  });
  expect(searchQuery("", "out", singleRoot)).toEqual({
    excludes: ["**/out/**", "**/out"],
    folders: [{ excludes: [], includes: undefined, root: "/w" }],
    includes: [],
    searchPaths: false,
  });
});

it("lists the files to include past the files to exclude", () => {
  expect(includeArguments(["lib", "lib/**", "**/x/**"], ["**/node_modules"], listing)).toEqual([
    ...listed,
    "--no-ignore",
    "--follow",
    "--no-ignore-global",
    "--glob",
    "!*",
    "--glob",
    "/lib",
    "--glob",
    "/lib",
    "--glob",
    "/lib/**",
    "--glob",
    "**/x/**",
    "--glob",
    "!**/node_modules",
  ]);
});

it("names the folders and the file types the way the Search view of VS Code does", () => {
  expect(folderSearchPath({ relative: "src/a", root: "w", unique: true }, false, "/w/src/a")).toBe(
    "./src/a",
  );
  expect(folderSearchPath({ relative: "", root: "w", unique: true }, false, "/w")).toBeUndefined();
  expect(folderSearchPath({ relative: "src", root: "w", unique: true }, true, "/w/src")).toBe(
    "./w/src",
  );
  expect(folderSearchPath({ relative: "", root: "w", unique: true }, true, "/w")).toBe("./w");
  expect(folderSearchPath({ relative: "src", root: "w", unique: false }, true, "/w/src")).toBe(
    "/w/src",
  );
  expect(folderSearchPath({ relative: "a[1]", root: "w", unique: true }, false, "/w/a[1]")).toBe(
    "./a[[]1[]]",
  );
  expect(fileTypePattern("a.d.ts")).toBe("*.d.ts");
  expect(fileTypePattern("Makefile")).toBe("Makefile");
  expect(appendedPattern("", "*.ts")).toBe("*.ts");
  expect(appendedPattern("*.js", "*.ts")).toBe("*.js, *.ts");
  expect(appendedPattern("*.ts, *.js", "*.ts")).toBe("*.ts, *.js");
});

it("copies the results the way the Search view of VS Code does", () => {
  const files = [
    {
      hits: [
        { character: 2, line: 0, lines: ["a(b)"] },
        { character: 0, line: 9, lines: ["x", "y"] },
      ],
      label: "/w/a.ts",
    },
    { hits: [], label: "/w/b.ts" },
    { hits: [{ character: 0, line: 0, lines: ["c"] }], label: "/w/c.ts" },
  ];
  expect(filesText(files, "\n")).toBe(
    "/w/a.ts\n  1,3: a(b)\n  10,1: x\n  11:   y\n\n/w/c.ts\n  1,1: c",
  );
  expect(filesText(files.slice(-1), "\r\n")).toBe("/w/c.ts\r\n  1,1: c");
});

it("writes the results the way the search editor of VS Code does", () => {
  const first = "a;\nb(1);\nc(\n  2);\n";
  const second = Array.from({ length: 12 }, (_line, index) => `l${index + 1}`).join("\r\n");
  const span = (text: string, part: string): { end: number; start: number } => ({
    end: text.indexOf(part) + part.length,
    start: text.indexOf(part),
  });
  const text = searchResultText(
    {
      exclude: "",
      include: "src",
      onlyOpenEditors: true,
      pattern: "a\\b\nc",
      useExcludes: false,
    },
    [
      {
        hits: [span(first, "c(\n  2)"), span(first, "b(1)"), span(first, "c(")],
        label: "x.ts",
        text: first,
      },
      { hits: [], label: "empty.ts", text: "" },
      { hits: [span(second, "l12"), span(second, "l9")], label: "w • y.ts", text: second },
    ],
    (count, files) => `${count} in ${files}`,
  );
  expect(text).toBe(
    [
      "# Query: a\\\\b\\nc",
      "# Flags: OpenEditors IgnoreExcludeSettings",
      "# Including: src",
      "",
      "5 in 2",
      "",
      "x.ts:",
      " 2: b(1);",
      " 3: c(",
      " 4:   2);",
      "",
      "w • y.ts:",
      "  9: l9",
      " 12: l12",
      "",
    ].join("\n"),
  );
  expect(
    searchResultText(
      { exclude: "", include: "", onlyOpenEditors: false, pattern: "a", useExcludes: true },
      [],
      () => "none",
    ),
  ).toBe("# Query: a\n\nnone\n");
});

it("walks the history of an input the way VS Code does", () => {
  const history = new InputHistory(["a", "b"]);
  expect(history.previous("")).toBe("b");
  expect(history.previous("b")).toBe("a");
  expect(history.previous("a")).toBe("a");
  expect(history.next("a")).toBe("b");
  expect(history.next("b")).toBe("");
  expect(history.previous("c")).toBe("b");
  expect(history.entries()).toEqual(["a", "b", "c"]);
  history.add("a");
  expect(history.entries()).toEqual(["b", "c", "a"]);
  const limit = 100;
  const extra = 20;
  const long = new InputHistory(
    Array.from({ length: limit + extra }, (_entry, index) => String(index)),
  );
  expect(long.entries()).toHaveLength(limit);
  expect(long.entries()[0]).toBe(String(extra));
});

type VariableContext = Parameters<typeof evaluateVariable>[1];

const variableMessages: VariableContext["messages"] = {
  columnNumber: "columnNumber {0}",
  config: "config {0}",
  configMissing: "configMissing {0} {1}",
  configStructured: "configStructured {0} {1}",
  editor: "editor {0}",
  environment: "environment {0}",
  extension: "extension {0}",
  extensionMissing: "extensionMissing {0} {1}",
  fileFolder: "fileFolder {0} {1}",
  folder: "folder {0}",
  folderMissing: "folderMissing {0} {1}",
  folders: "folders {0}",
  lineNumber: "lineNumber {0}",
  selectedText: "selectedText {0}",
  userHome: "userHome {0}",
};

const settingValues: Readonly<Record<string, unknown>> = {
  "a.list": ["x", "y"],
  "a.null": null,
  "a.reference": `\${workspaceFolder}/y`,
  "a.self": `<\${config:a.self}>`,
  "editor.tabSize": 2,
  "files.exclude": { x: true },
};

const variableContext: VariableContext = {
  appRoot: "/app/root",
  columnNumber: "5",
  cwd: "/cwd",
  environment: { EMPTY: "", HOME: "/home/u" },
  execPath: "/app/Code",
  extensionFolder: (id) => new Map([["ms.x", "/ext/x"]]).get(id),
  file: "/work/app/src/main.ts",
  fileFolder: "/work/app",
  folder: "/work/app",
  folderCount: 1,
  folderNamed: (name) => new Map([["app", "/work/app"]]).get(name),
  lineNumber: "3",
  messages: variableMessages,
  paths: posix,
  selectedText: "push",
  setting: (key) => settingValues[key],
  userHome: "/home/u",
  windows: false,
};

const resolved = (text: string, context: VariableContext = variableContext): string =>
  resolveVariables(text, (variable) => evaluateVariable(variable, context));

it("resolves variables the way the Find in Files arguments of VS Code do", () => {
  expect(resolved(`\${workspaceFolder}/x`)).toBe("/work/app/x");
  expect(resolved(`\${workspaceFolderBasename} \${workspaceFolder:app}`)).toBe("app /work/app");
  expect(resolved(`\${file} \${relativeFile} \${relativeFileDirname}`)).toBe(
    "/work/app/src/main.ts src/main.ts src",
  );
  expect(
    resolved(
      `\${fileBasename} \${fileBasenameNoExtension} \${fileExtname} \${fileDirname} \${fileDirnameBasename}`,
    ),
  ).toBe("main.ts main .ts /work/app/src src");
  expect(resolved(`\${fileWorkspaceFolder} \${fileWorkspaceFolderBasename}`)).toBe("/work/app app");
  expect(resolved(`[\${env:HOME}][\${env:MISSING}][\${env:EMPTY}]`)).toBe("[/home/u][][]");
  expect(resolved(`\${config:editor.tabSize} \${config:a.list}`)).toBe("2 x,y");
  expect(resolved(`\${config:a.reference}`)).toBe("/work/app/y");
  expect(resolved(`\${config:a.self}`)).toBe(`<\${config:a.self}>`);
  expect(resolved(`\${selectedText} \${lineNumber}:\${columnNumber}`)).toBe("push 3:5");
  expect(resolved(`\${extensionInstallFolder:ms.x} \${execPath} \${execInstallFolder}`)).toBe(
    "/ext/x /app/Code /app/root",
  );
  expect(resolved(`\${userHome} \${cwd}`)).toBe("/home/u /work/app");
  expect(resolved(`\${pathSeparator}\${/}\${pathListSeparator}\${:}`)).toBe("//::");
  expect(resolved(`\${command:foo} \${input:bar} \${unknown} \${taskVar:x} \${file`)).toBe(
    `\${command:foo} \${input:bar} \${unknown} \${taskVar:x} \${file`,
  );
  expect(resolved(`\${cwd}`, { ...variableContext, folder: undefined, folderCount: 0 })).toBe(
    "/cwd",
  );
  expect(
    resolved(`\${relativeFile}`, { ...variableContext, folder: undefined, folderCount: 0 }),
  ).toBe("/work/app/src/main.ts");
});

it("fails on the variables that the Find in Files arguments of VS Code cannot resolve", () => {
  const none = { ...variableContext, folder: undefined, folderCount: 0 };
  expect(() => resolved(`\${file}`, { ...variableContext, file: undefined })).toThrow(
    `editor \${file}`,
  );
  expect(() =>
    resolved(`\${fileWorkspaceFolder}`, { ...variableContext, fileFolder: undefined }),
  ).toThrow(`fileFolder \${fileWorkspaceFolder} main.ts`);
  expect(() => resolved(`\${workspaceFolder:nope}`)).toThrow("folderMissing workspaceFolder nope");
  expect(() => resolved(`\${workspaceFolder}`, none)).toThrow("folder workspaceFolder");
  expect(() => resolved(`\${relativeFile:nope}`)).toThrow("folderMissing relativeFile nope");
  expect(() => resolved(`\${workspaceFolder}`, { ...none, folderCount: 2 })).toThrow(
    "folders workspaceFolder",
  );
  expect(resolved(`\${cwd}`, { ...none, folderCount: 2 })).toBe("/cwd");
  expect(() => resolved(`\${env}`)).toThrow(`environment \${env}`);
  expect(() => resolved(`\${env:}`)).toThrow(`environment \${env:}`);
  expect(() => resolved(`\${config}`)).toThrow(`config \${config}`);
  expect(() => resolved(`\${config:missing}`)).toThrow(`configMissing \${config:missing} missing`);
  expect(() => resolved(`\${config:a.null}`)).toThrow(`configMissing \${config:a.null} a.null`);
  expect(() => resolved(`\${config:files.exclude}`)).toThrow(
    `configStructured \${config:files.exclude} files.exclude`,
  );
  expect(() => resolved(`\${extensionInstallFolder}`)).toThrow(
    `extension \${extensionInstallFolder}`,
  );
  expect(() => resolved(`\${extensionInstallFolder:none}`)).toThrow(
    `extensionMissing \${extensionInstallFolder:none} none`,
  );
  expect(() => resolved(`\${selectedText}`, { ...variableContext, selectedText: "" })).toThrow(
    `selectedText \${selectedText}`,
  );
  expect(() => resolved(`\${lineNumber}`, { ...variableContext, lineNumber: undefined })).toThrow(
    `lineNumber \${lineNumber}`,
  );
  expect(() =>
    resolved(`\${columnNumber}`, { ...variableContext, columnNumber: undefined }),
  ).toThrow(`columnNumber \${columnNumber}`);
  expect(() => resolved(`\${userHome}`, { ...variableContext, userHome: undefined })).toThrow(
    `userHome \${userHome}`,
  );
});

it("resolves Windows paths and environment names the way VS Code does", () => {
  const windows: VariableContext = {
    ...variableContext,
    environment: { path: "C:\\bin" },
    file: "c:\\work\\app\\src\\main.ts",
    fileFolder: "c:\\work\\app",
    folder: "c:\\work\\app",
    paths: win32,
    windows: true,
  };
  expect(resolved(`\${file}|\${workspaceFolder}|\${fileWorkspaceFolder}`, windows)).toBe(
    "C:\\work\\app\\src\\main.ts|C:\\work\\app|C:\\work\\app",
  );
  expect(resolved(`\${relativeFile}|\${relativeFileDirname}|\${/}|\${:}`, windows)).toBe(
    "src\\main.ts|src|\\|;",
  );
  expect(resolved(`\${env:PATH}`, windows)).toBe("C:\\bin");
});

it("labels the paths the way the label service of VS Code does", () => {
  const mac = { home: "/Users/u/", ignoreCase: true, separator: "/" };
  const linux = { home: "/home/u/", ignoreCase: false, separator: "/" };
  const windows = { home: undefined, ignoreCase: true, separator: "\\" };
  expect(nativePath("/Users/u/ws", "src/a.ts", "/")).toBe("/Users/u/ws/src/a.ts");
  expect(nativePath("/Users/u/ws", "", "/")).toBe("/Users/u/ws");
  expect(nativePath("c:\\ws", "src/a.ts", "\\")).toBe("c:\\ws\\src\\a.ts");
  expect(nativePath("c:\\", "a.ts", "\\")).toBe("c:\\a.ts");
  expect(uriLabel("/Users/u/ws/a.ts", mac)).toBe("~/ws/a.ts");
  expect(uriLabel("/users/U/ws", mac)).toBe("~/ws");
  expect(uriLabel("/Users/u", mac)).toBe("/Users/u");
  expect(uriLabel("/Users/uu/ws", mac)).toBe("/Users/uu/ws");
  expect(uriLabel("/home/u/ws", linux)).toBe("~/ws");
  expect(uriLabel("/home/U/ws", linux)).toBe("/home/U/ws");
  expect(uriLabel("c:\\ws\\a.ts", windows)).toBe("C:\\ws\\a.ts");
  expect(uriLabel("\\\\server\\share\\a.ts", windows)).toBe("\\\\server\\share\\a.ts");
});
