import * as connection from "../packages/typescript/src/runtime.ts";
import * as tsaOxc from "../packages/oxc/src/oxc.ts";
import {
  InvalidReplacement,
  UnrepresentableNode,
  predicates,
  typescript,
  walk,
} from "../packages/typescript/src/runtime.ts";
import {
  type Item,
  expand,
  fieldsAt,
  isItem,
  kindFields,
  read,
} from "../packages/typescript/src/shape.ts";
import {
  type Position,
  childPosition,
  popFrame,
  pushFrame,
  unplaced,
} from "../packages/typescript/src/position.ts";
import {
  accessorName,
  builderName,
  fieldSlot,
  kindTag,
  ownKinds,
  positional,
} from "../packages/runtime/src/runtime.ts";
import { describe, expect, it } from "vitest";
import { instantiate } from "./derive-oxc.ts";
import { isNode } from "../packages/typescript/src/common.ts";
import { parseAst } from "rolldown/parseAst";
import source from "./cases/transform.tsa?raw";
import ts from "typescript";

type Typed = Readonly<Record<string, unknown>> & { readonly type: string };

const operations = connection as unknown as Readonly<Record<string, (value: unknown) => unknown>>;

const scripts: readonly string[] = [
  `"use strict"; 'use client'; x; "not directive";`,
  `#!/usr/bin/env node\nx;`,
  `const a = 1, b: string = "x"; let c; var d = [1, , 2, ...e];`,
  `let { c, d: [e, , f = 1, ...g], ...h } = i; [j, k = 2] = l; ({ m, n: o = 3, ...p } = q);`,
  `function f<T extends U = V>(this: W, a: T, b = 2, c?: number, { d }: X = {}, ...e: number[]): asserts a is T { return; }`,
  `async function* g() { yield 1; yield* h(); await i; for await (const j of k) {} }`,
  `declare function h(a: string): void; export function i() {} export default function () {}`,
  `const f = async (a, { b }) => a + b; const g = (): void => {}; const h = <T,>(x: T) => x;`,
  `a?.b?.[c]?.(d)!.e; a?.b!.c; (a?.b).c; f?.(); new A<B>(c); new D;`,
  `a = b; a += 1; a ||= b; a ??= c; a **= 2; a >>>= 1; [a, b] = c; ({ a } = b);`,
  `a + b * c - d / e % f ** g; a << b >> c >>> d; a & b | c ^ d; a == b != c === d !== e; a < b > c <= d >= e; a in b; a instanceof c; #x in y;`,
  `(a && b || c) ?? d; !a; -a; +a; ~a; typeof a; void a; delete a.b; ++a; a--;`,
  `a ? b : c; (a, b, c); (a); a, b;`,
  `(a) = 1; ((a.b)) += 1; (a as any) = 1; (a!)++; --(a); for ((a) of b); for ((a) in b); [(a), (b) = 1, ...(c)] = d; ({ e: (f), g: (h) = 1, ...(i) } = j); x = { a: (b) }; x = [(a), ...(b)];`,
  `\`a\${b}c\${d}e\`; tag\`x\${y}z\`; tag<T>\`q\`; \`plain\`; String.raw\`\\u{110000}\${1}\`;`,
  `x = { a, b: 1, [c]: 2, "d": 3, 4: 5, ...e, f() {}, get g() { return 1; }, set g(v) {}, async *h() {}, [i]() {} };`,
  `class A<T> extends B<T> implements C, D<E> { constructor(private readonly x: number, @d y?: string) { super(); } get y(): number { return 1; } set y(v) {} static { } #p = 1; m?(): void; declare o: string; accessor q = 1; [k]() {} static async *r() {} override s() {} protected t = 2; }`,
  `abstract class E { abstract n(): void; abstract accessor o: string; abstract p: number; private constructor(); }`,
  `@dec class F { @dec() m() {} @a.b p; }`,
  `const G = class H {}; const I = class {};`,
  `if (a) b; else if (c) { d; } else e; while (a) {} do b; while (c); for (;;) {} for (let i = 0; i < 1; i++) {} for (const k in o) {} for (x of y) {} for (var v of w) {}`,
  `switch (a) { case 1: b; break; default: c; } label: for (;;) { continue label; break label; } try { a; } catch (e) { b; } finally { c; } try {} catch {} try {} catch ({ e }) {} try {} catch (e: unknown) {} throw a; debugger; with (a) {} ;`,
  `import a from "a"; import * as b from "b"; import { c, d as e, "f" as g, type h } from "c"; import i, { j } from "d"; import type { k } from "e"; import "f"; import l, * as m from "g"; import n from "h" with { type: "json" };`,
  `export { a, b as c, d as "e" }; export * from "f"; export * as g from "h"; export { i } from "j"; export type { k } from "l"; export const m = 1; export class N {} export default 1; export type O = 1; export interface P {} export enum Q {} export namespace R {} export declare const S: number;`,
  `export = a; export as namespace B; import c = require("d"); import e = f.g; export import h = i;`,
  `import("a"); import("b", { with: { c: "d" } }); import.meta.url; new.target; import.defer("x");`,
  `enum A { B, C = 1, "D" = 2 } const enum E { F } declare enum G {}`,
  `type A = string | (number & boolean); type B<T> = T extends U ? V : W; type C = (D); type E = keyof F; type G = readonly H[]; type I = unique symbol; type J = K[L]; type M = [N, O?, ...P[]]; type Q = [r: S, t?: U, ...v: W[]];`,
  `type A = any | unknown | never | void | undefined | null | object | symbol | bigint | intrinsic | this | 1 | -1 | "a" | true | 1n | \`x\`;`,
  `type A = B.C.D<E>; type F = typeof g; type H = typeof i.j<K>; type L = import("m"); type N = import("o").P<Q>; type R = typeof import("s", { with: { t: "u" } }).V<W>;`,
  `type A = { b: c; readonly d?: e; [f: string]: g; (h: i): j; new (k: l): m; n(): o; get p(): q; set p(v: r); readonly [s: number]: t };`,
  `interface A<T> extends B, C<D> { e: f; } declare interface G {}`,
  `type A = (b: C, ...d: E[]) => F; type G = new (h: I) => J; type K = abstract new () => L; type M = <N>(o: N) => N;`,
  `type A = { [K in B]: C }; type D = { readonly [K in E as F]?: G }; type H = { -readonly [K in I]-?: J }; type L = { +readonly [K in M]+?: N }; type O = { [K in P] };`,
  `type A = \`b\${C}d\${E}\`; type F = G extends infer H extends I ? H : never; function f(x: unknown): x is string { return true; } function g(this: A): asserts this {}`,
  `a as B; a satisfies C; <D>a; a!; f<T>; a as const;`,
  `namespace A { export const b = 1; } namespace C.D.E {} module F {} declare module "g" { export const h: number; } declare module "i"; declare global { interface J {} }`,
  `let a!: number; let b: string | undefined; function f(a?: string, b: number = 1) {} class K { constructor(public a = 1, readonly b?: string) {} }`,
  `0x10; 1_000; 1e3; .5; 0b11; 0o7; 10n; 0x1_0n; "a\\x41"; 'b'; /a\\/b/gu; /(?<x>y)/d; true; false; null;`,
  `type A<in B, out C, const D> = 1; function f<const T>() {} class E<in out F> {}`,
  `using a = b; await using c = d;`,
  `x = function* () {}; x = async function name() {}; x = async () => {}; x = async x => x;`,
];

const elements: readonly string[] = [
  `<a b="c" {...d}>{e}text<f.g /><h:i j="k" /></a>;`,
  `<></>; <K<L> m={1} />; <this.x />; <a>{/* c */}</a>; <a>{...b}</a>; <a b />; <a b={<c />} />;`,
  `const x = <div className="y">{items.map((item) => <span key={item}>{item}</span>)}</div>;`,
];

const ignored: ReadonlySet<string> = new Set(["end", "loc", "range", "raw", "start", "type"]);

const isTyped = (value: unknown): value is Typed =>
  typeof value === "object" &&
  value !== null &&
  !Array.isArray(value) &&
  typeof (value as { readonly type?: unknown }).type === "string";

const plain = (value: unknown): string =>
  JSON.stringify(value, (_key, item: unknown) => {
    if (typeof item === "bigint") {
      return `${item}n`;
    }
    if (item instanceof RegExp) {
      return String(item);
    }
    if (typeof item === "object" && item !== null && !Array.isArray(item)) {
      return Object.fromEntries(
        Object.entries(item).toSorted(([left], [right]) => left.localeCompare(right)),
      );
    }
    return item;
  });

const differences = (expected: Typed, actual: ts.Node): readonly string[] => {
  const found: string[] = [];
  const compare = (
    reference: unknown,
    item: unknown,
    position: Position | undefined,
    path: string,
    parent: Item | undefined,
  ): void => {
    if (!isTyped(reference)) {
      const value = item ?? null;
      if (plain(reference) !== plain(value)) {
        found.push(`${path}: ${plain(reference)} ${plain(value)}`);
      }
      return;
    }
    if (!isItem(item)) {
      found.push(`${path}: ${reference.type} ${String(item)}`);
      return;
    }
    const at = position ?? unplaced(item);
    if (!at.kinds.some((kind) => kindTag(kind) === reference.type)) {
      found.push(`${path}: ${reference.type} ${at.kinds.join(",")}`);
      return;
    }
    pushFrame({ node: item, parent, position: at });
    try {
      const fields = fieldsAt(item, at.kinds);
      for (const key of Object.keys(reference)) {
        if (!ignored.has(key) && !(reference.type === "Program" && key === "sourceType")) {
          const here = `${path}.${key}`;
          const value = operations[accessorName(reference.type, key)]?.(item);
          const field = fields.find((each) => each.tag === reference.type && each.field === key);
          const place = (child: unknown): Position | undefined => {
            if (field === undefined || !isItem(child) || (field.identity && child === item)) {
              return undefined;
            }
            return childPosition(item, field, child, parent);
          };
          const expectedValue = reference[key];
          if (Array.isArray(expectedValue)) {
            if (!Array.isArray(value) || value.length !== expectedValue.length) {
              found.push(`${here}: ${plain(expectedValue.length)} ${String(value)}`);
            } else {
              for (const [index, each] of expectedValue.entries()) {
                const got: unknown = value[index];
                compare(each, got, place(got), `${here}[${index}]`, item);
              }
            }
          } else {
            compare(expectedValue, value, place(value), here, item);
          }
        }
      }
    } finally {
      popFrame();
    }
  };
  compare(expected, actual, undefined, "Program", undefined);
  return found;
};

const built = (node: Typed, kinds: readonly string[], parent: Typed | undefined): unknown => {
  const [kind] = kinds;
  if (kind === undefined) {
    return undefined;
  }
  const convert =
    (field: string) =>
    (item: unknown): unknown => {
      if (!isTyped(item)) {
        return item;
      }
      const slot = fieldSlot([kind], field);
      const fitting = ownKinds(item).filter((each) => slot.has(each));
      if (fitting.length === 0) {
        return built(item, positional(ownKinds(item), node, field, parent), node);
      }
      return built(item, positional(fitting, node, field, parent), node);
    };
  const fields = Object.fromEntries(
    kindFields(kind).map((field) => {
      const value = node[field];
      if (Array.isArray(value)) {
        return [field, value.map(convert(field))];
      }
      return [field, convert(field)(value)];
    }),
  );
  return operations[builderName(kind)]?.(fields);
};

const copied = (node: Item, position: Position, parent: Item | undefined): unknown => {
  const [kind] = position.kinds;
  if (kind === undefined) {
    return undefined;
  }
  pushFrame({ node, parent, position });
  try {
    const own = fieldsAt(node, [kind]);
    const fields = Object.fromEntries(
      kindFields(kind).map((name) => {
        const field = own.find((each) => each.field === name);
        const value = read(kind, name, node);
        if (field === undefined) {
          return [name, value];
        }
        const convert = (item: unknown): unknown => {
          if (!isItem(item)) {
            return item;
          }
          if (item === node) {
            const slot = fieldSlot([kind], name);
            const inner = expand(
              node,
              position.kinds.filter((each) => each !== kind && slot.has(each)),
            );
            return copied(node, { inner: inner.slots, kinds: inner.kinds, slot }, parent);
          }
          return copied(item, childPosition(node, field, item, parent), node);
        };
        if (field.list) {
          return [name, (value as readonly unknown[]).map(convert)];
        }
        return [name, convert(value)];
      }),
    );
    return operations[builderName(kind)]?.(fields);
  } finally {
    popFrame();
  }
};

const sourceFile = (text: string, kind: ts.ScriptKind, parents: boolean): ts.SourceFile =>
  ts.createSourceFile(
    `x.${ts.ScriptKind[kind].toLowerCase()}`,
    text,
    ts.ScriptTarget.Latest,
    parents,
    kind,
  );

const withReference = (
  text: string,
  kind: ts.ScriptKind,
  check: (reference: Typed) => void,
): void => {
  if (kind === ts.ScriptKind.TSX) {
    check(parseAst(text, { astType: "ts", lang: "tsx" }) as unknown as Typed);
    return;
  }
  const { program } = tsaOxc.parse(text);
  try {
    check(program as unknown as Typed);
  } finally {
    tsaOxc.dispose(program);
  }
};

const printer = ts.createPrinter({ newLine: ts.NewLineKind.LineFeed });

const samples = [
  ...scripts.map((text) => [text, ts.ScriptKind.TS] as const),
  ...elements.map((text) => [text, ts.ScriptKind.TSX] as const),
];

describe.each(samples)("%s", (text, kind) => {
  it.each([false, true])("reads the tree with parents set to %s", (parents) => {
    withReference(text, kind, (reference) => {
      expect(differences(reference, sourceFile(text, kind, parents))).toEqual([]);
    });
  });

  it("builds a tree that reads back as the reference", () => {
    withReference(text, kind, (reference) => {
      const file = built(reference, ownKinds(reference), undefined) as ts.SourceFile;
      expect(differences(reference, file)).toEqual([]);
      expect(typeof printer.printFile(file)).toBe("string");
    });
  });

  it.each([false, true])("copies the tree with parents set to %s", (parents) => {
    withReference(text, kind, (reference) => {
      const file = sourceFile(text, kind, parents);
      const copy = copied(file, unplaced(file), undefined) as ts.SourceFile;
      expect(copy).not.toBe(file);
      expect(differences(reference, copy)).toEqual([]);
    });
  });
});

type Rule = (ast: ts.SourceFile) => ts.SourceFile;

const rules = instantiate(source, "Rules", typescript) as Readonly<
  Record<"distribute" | "inline" | "removeUnref" | "scoped" | "splice" | "wrap", Rule>
>;

const rewritten = (rule: Rule, text: string): string =>
  printer.printFile(rule(sourceFile(text, ts.ScriptKind.TS, true)));

it("replaces matched nodes", () => {
  expect(rewritten((ast) => rules.removeUnref(ast), "f(unref(i18n).ts.a, unref(other));")).toBe(
    "f(i18n.ts.a, unref(other));\n",
  );
});

it("binds the string value of a name and builds a string literal from it", () => {
  expect(
    rewritten((ast) => rules.inline(ast), "i18n.ts.a.replace(i18n.ts.b, i18n.ts.a); i18n.ts.c;"),
  ).toBe('"A".replace("B", "A");\n"";\n');
});

it("keeps the source when no rule applies", () => {
  const file = sourceFile("f(unref(other));", ts.ScriptKind.TS, true);
  expect(rules.removeUnref(file)).toBe(file);
});

it("does not apply the rule again inside its result", () => {
  expect(rewritten((ast) => rules.wrap(ast), "x + g(x);")).toBe("f(x) + g(f(x));\n");
});

it("matches a pattern's type only where the node stands in a position of that type", () => {
  expect(
    rewritten(
      (ast) => rules.wrap(ast),
      "g((x) => x); x = x; a.x; ({ x: x, [x]: 0 }); export { x };\n",
    ),
  ).toBe("g((x) => f(x));\nx = f(x);\na.x;\n({ x: f(x), [f(x)]: 0 });\nexport { x };\n");
});

it("matches the parentheses of a pattern as the parentheses of the tree", () => {
  expect(
    rewritten(
      (ast) => rules.distribute(ast),
      "y = (a + b) * c; z = ((a) + (b)) * (c); w = a + b * c;",
    ),
  ).toBe("y = a * c + b * c;\nz = (a) * (c) + (b) * (c);\nw = a + b * c;\n");
});

it("keeps the line breaks and trailing commas of the nodes it rebuilds", () => {
  const text =
    "function f() { x; }\nfunction g() {\n    x;\n}\nconst o = { a: x, b: 1 };\nconst p = {\n    a: x,\n};\nconst q = [\n    x,\n];\nf(x, 1,);\nconst [s = x, t,] = u;\n";
  expect(rewritten((ast) => rules.wrap(ast), text)).toBe(
    printer.printFile(sourceFile(text.replaceAll("x", "f(x)"), ts.ScriptKind.TS, true)),
  );
});

it.each([false, true])(
  "prints a rebuilt tree as it prints the tree it was rebuilt from with parents set to %s",
  (parents) => {
    const original = sourceFile(
      [
        "function f() { x; }",
        "const p = {",
        "    a: x,",
        "};",
        "const [s = x, t,] = u;",
        "a",
        "    .b(x);",
        "const c = x",
        "    ? 1",
        "    : 2;",
        "type T = typeof x[number] | (A & B) | C & D;",
        "const g = <T, U,>(v: T) => v;",
        "//#endregion",
        "",
      ].join("\n"),
      ts.ScriptKind.TS,
      parents,
    );
    const rebuilt = walk(original, (node) => {
      if (isNode(node) && ts.isIdentifier(node)) {
        return ts.factory.createIdentifier(ts.idText(node));
      }
      return undefined;
    });
    expect(rebuilt).not.toBe(original);
    expect(printer.printFile(rebuilt)).toBe(printer.printFile(original));
  },
);

it("keeps the parentheses around a node it replaces", () => {
  expect(rewritten((ast) => rules.wrap(ast), "y = ((x)) * 2;")).toBe("y = ((f(x))) * 2;\n");
});

it("removes and inserts list items", () => {
  expect(rewritten((ast) => rules.splice(ast), "a(); debugger; twice(); b();")).toBe(
    "a();\nonce();\nonce();\nb();\n",
  );
});

it("limits a transformation to the nodes it is applied to", () => {
  expect(
    rewritten((ast) => rules.scoped(ast), "x; function inside() { x; } function outside() { x; }"),
  ).toBe("x;\nfunction inside() { y; }\nfunction outside() { x; }\n");
});

it.each([
  [false, '// a\nf(f(x), "A", 16); /* b */\n'],
  [true, '// a\nf(f(x), "\\x41", 0x10); /* b */\n'],
])("prints the nodes it keeps from the source with parents set to %s", (parents, printed) => {
  const file = sourceFile('// a\nf(x, "\\x41", 0x10); /* b */\n', ts.ScriptKind.TS, parents);
  expect(printer.printFile(rules.wrap(file))).toBe(printed);
});

const hashbangNode = (value: string | null): ts.SourceFile | null => {
  if (value === null) {
    return null;
  }
  return connection.createHashbang({ value });
};

const shebang = (program: ts.SourceFile): string | null => {
  const hashbang = connection.programHashbang(program);
  if (hashbang === null) {
    return null;
  }
  return connection.hashbangValue(hashbang);
};

it.each([
  ["#!/usr/bin/env node\nx;", null, "f(x);\n"],
  ["#!/usr/bin/env node\nx;", "/bin/node", "#!/bin/node\nf(x);\n"],
  ["#!/a\nx;", "/b", "#!/b\nf(x);\n"],
  ["#!/a\nx;", "/a", "#!/a\nf(x);\n"],
  ["x;", null, "f(x);\n"],
])("rebuilds %j with the hashbang %j", (text, value, printed) => {
  const after = rules.wrap(sourceFile(text, ts.ScriptKind.TS, true));
  const program = connection.createProgram({
    body: [...connection.programBody(after)],
    hashbang: hashbangNode(value),
    sourceType: connection.programSourceType(after),
  });
  expect(printer.printFile(program)).toBe(printed);
  expect(shebang(program)).toBe(value);
});

it("refuses a hashbang longer than the one its statements were read after", () => {
  const file = sourceFile("x;", ts.ScriptKind.TS, true);
  expect(() =>
    connection.createProgram({
      body: [...connection.programBody(file)],
      hashbang: connection.createHashbang({ value: "/usr/bin/env node" }),
      sourceType: connection.programSourceType(file),
    }),
  ).toThrow(UnrepresentableNode);
});

it("keeps the nodes it does not change", () => {
  const file = sourceFile("g(1); h(x);", ts.ScriptKind.TS, true);
  const after = walk(file, (node) => {
    if (predicates.isIdentifier(node) && connection.identifierName(node) === "x") {
      return connection.createIdentifierReference({
        decorators: [],
        name: "y",
        optional: false,
        typeAnnotation: null,
      });
    }
    return undefined;
  });
  expect([
    after.statements[0] === file.statements[0],
    after.statements[1] === file.statements[1],
  ]).toEqual([true, false]);
});

it("keeps the exported declaration it rebuilds exported", () => {
  const file = sourceFile("export function f() { x; }", ts.ScriptKind.TS, true);
  expect(printer.printFile(rules.wrap(file))).toBe("export function f() { f(x); }\n");
});

it("keeps the parentheses that an assignment target needs", () => {
  expect(
    rewritten(
      (ast) => rules.wrap(ast),
      "(x as any) = 1; (<any>x)++; [(x satisfies T)] = a; for ((x as any) of a);",
    ),
  ).toBe(
    "(f(x) as any) = 1;\n(<any>f(x))++;\n[(f(x) satisfies T)] = a;\nfor ((f(x) as any) of a)\n    ;\n",
  );
});

it("reaches the members of class and enum bodies", () => {
  expect(
    rewritten((ast) => rules.wrap(ast), "class A { m() { x; } p = x; } enum E { B = x }"),
  ).toBe("class A {\n    m() { f(x); }\n    p = f(x);\n}\nenum E {\n    B = f(x)\n}\n");
});

const named = (node: unknown, name: string): boolean =>
  predicates.isIdentifier(node) && connection.identifierName(node) === name;

it("removes items from the lists that the type nodes hold", () => {
  const file = sourceFile(
    "type T = Record<string, { a: 1 }>; interface I { a: string; b: number } function f<U, V>() {}",
    ts.ScriptKind.TS,
    true,
  );
  const after = walk(file, (node) => {
    if (
      predicates.isTSTypeLiteral(node) ||
      (predicates.isTSPropertySignature(node) &&
        named(connection.tsPropertySignatureKey(node), "b")) ||
      (predicates.isTSTypeParameter(node) && named(connection.tsTypeParameterName(node), "V"))
    ) {
      return [];
    }
    return undefined;
  });
  expect(printer.printFile(after)).toBe(
    "type T = Record<string>;\ninterface I {\n    a: string;\n}\nfunction f<U>() { }\n",
  );
});

it("refuses a value that is not a node", () => {
  const file = sourceFile("x;", ts.ScriptKind.TS, true);
  expect(() =>
    walk(file, (node) => {
      if (predicates.isIdentifier(node)) {
        return true as never;
      }
      return undefined;
    }),
  ).toThrow(InvalidReplacement);
  expect(() =>
    walk(file, (node) => {
      if (predicates.isExpressionStatement(node)) {
        return [1] as never;
      }
      return undefined;
    }),
  ).toThrow(InvalidReplacement);
});

it("refuses a list in place of a single node", () => {
  const file = sourceFile("x;", ts.ScriptKind.TS, true);
  expect(() =>
    walk(file, (node) => {
      if (predicates.isIdentifier(node)) {
        return [];
      }
      return undefined;
    }),
  ).toThrow(InvalidReplacement);
});

it("refuses a list in place of the root", () => {
  const file = sourceFile("x;", ts.ScriptKind.TS, true);
  expect(() =>
    walk(file, (node) => {
      if (predicates.isProgram(node)) {
        return [];
      }
      return undefined;
    }),
  ).toThrow(InvalidReplacement);
});

type TemplateParts = readonly [string, ...(readonly [ts.Expression, string])[]];

const templates = instantiate(
  `import { type Expression, type Node, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  parts(node: Node) {
    if (node #= #<Expression>{ #<TemplateLiteral>(const parts) }) return parts;
    return undefined;
  }

  quasi(node: Node) {
    if (node #= #<TemplateLiteral>{ #<TemplateLiteral>(const parts) }) return parts;
    return undefined;
  }

  compare(node: Node, parts: readonly [string, ...(readonly [Expression, string])[]]) {
    return node #= #<Expression>{ #<TemplateLiteral>(parts) };
  }

  template(parts: readonly [string, ...(readonly [Expression, string])[]]) {
    return #<Expression>{ f(#<TemplateLiteral>(parts)) };
  }
}
`,
  "Rules",
  typescript,
) as {
  readonly parts: (node: ts.Node) => TemplateParts | undefined;
  readonly quasi: (node: ts.Node) => TemplateParts | undefined;
  readonly compare: (node: ts.Node, parts: TemplateParts) => boolean;
  readonly template: (parts: TemplateParts) => ts.Expression;
};

const parsedExpression = (text: string): ts.Expression => {
  const [statement] = sourceFile(text, ts.ScriptKind.TS, true).statements;
  if (statement === undefined || !ts.isExpressionStatement(statement)) {
    throw new Error(text);
  }
  return statement.expression;
};

const quasi = (text: string): ts.Node => {
  const tagged = parsedExpression(text);
  if (!ts.isTaggedTemplateExpression(tagged)) {
    throw new Error(text);
  }
  return tagged.template;
};

const printedExpression = (node: ts.Node): string =>
  printer.printNode(
    ts.EmitHint.Expression,
    node,
    ts.createSourceFile("", "", ts.ScriptTarget.Latest),
  );

const printedParts = (parts: TemplateParts | undefined): unknown => {
  if (parts === undefined) {
    return undefined;
  }
  const [head, ...spans] = parts;
  return [head, ...spans.map(([expression, text]) => [printedExpression(expression), text])];
};

it("binds the cooked text and the expressions of a template literal through the TypeScript connection", () => {
  expect(printedParts(templates.parts(parsedExpression(`\`a\${x}b\${y.z}c\``)))).toEqual([
    "a",
    ["x", "b"],
    ["y.z", "c"],
  ]);
  expect(templates.parts(parsedExpression("`\\x41`"))).toEqual(["A"]);
  expect(templates.parts(parsedExpression('"a"'))).toBeUndefined();
  expect(printedParts(templates.quasi(quasi(`String.raw\`\\x41\${x}\``)))).toEqual([
    "A",
    ["x", ""],
  ]);
  expect(templates.quasi(quasi("String.raw`\\xZZ`"))).toBeUndefined();
});

it("compares a template literal with cooked text and expressions of the same shapes through the TypeScript connection", () => {
  const template = parsedExpression(`\`a\${x}b\``);
  expect(templates.compare(template, templates.parts(template)!)).toBe(true);
  expect(templates.compare(parsedExpression(`\`a\${x}b\``), templates.parts(template)!)).toBe(true);
  expect(templates.compare(parsedExpression(`\`a\${y}b\``), templates.parts(template)!)).toBe(
    false,
  );
  expect(templates.compare(parsedExpression("`\\x41`"), ["A"])).toBe(true);
  expect(templates.compare(parsedExpression("`B`"), ["A"])).toBe(false);
  expect(templates.compare(parsedExpression(`\`A\${x}\``), ["A"])).toBe(false);
  expect(templates.compare(parsedExpression('"A"'), ["A"])).toBe(false);
});

it("compares a node with the node that a hole holds by their shapes through the TypeScript connection", () => {
  const nodes = instantiate(
    `import { type Expression, type Node, Tsa } from "@misskey-dev/tsa-runtime";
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
`,
    "Rules",
    typescript,
  ) as {
    readonly argument: (node: ts.Node, value: ts.Node) => boolean;
    readonly whole: (node: ts.Node, value: ts.Node) => boolean;
    readonly twice: (node: ts.Node) => boolean;
  };
  expect(nodes.argument(parsedExpression("f(a.b + 1)"), parsedExpression("a.b + 1"))).toBe(true);
  expect(nodes.argument(parsedExpression("f(a.b + 2)"), parsedExpression("a.b + 1"))).toBe(false);
  expect(nodes.argument(parsedExpression("f(a.c + 1)"), parsedExpression("a.b + 1"))).toBe(false);
  expect(nodes.argument(parsedExpression("f('a')"), parsedExpression('"a"'))).toBe(true);
  expect(nodes.whole(parsedExpression("x?.y"), parsedExpression("x?.y"))).toBe(true);
  expect(nodes.whole(parsedExpression("x?.y"), parsedExpression("x.y"))).toBe(false);
  expect(
    nodes.whole(
      parsedExpression(`f(\`a\${x}b\`)`),
      templates.template(["a", [parsedExpression("x"), "b"]]),
    ),
  ).toBe(true);
  expect(nodes.twice(parsedExpression("a.b + a.b"))).toBe(true);
  expect(nodes.twice(parsedExpression("a.b + a.c"))).toBe(false);
});

it("builds a template literal from cooked text and expressions through the TypeScript connection", () => {
  expect(printedExpression(templates.template(["a", [parsedExpression("x"), "b"]]))).toBe(
    `f(\`a\${x}b\`)`,
  );
  expect(printedExpression(templates.template(["a"]))).toBe("f(`a`)");
  expect(printedExpression(templates.template([`\`\${\\\r`, [parsedExpression("x"), "$"]]))).toBe(
    `f(\`\\\`\\\${\\\\\\r\${x}$\`)`,
  );
});

it("matches a false literal only against false through the TypeScript connection", () => {
  const literals = instantiate(
    `import { type Node, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  isFalse(node: Node) {
    return node #= #<Expression>{ false };
  }
}
`,
    "Rules",
    typescript,
  ) as { readonly isFalse: (node: ts.Node) => boolean };
  expect(literals.isFalse(parsedExpression("false"))).toBe(true);
  expect(literals.isFalse(parsedExpression("true"))).toBe(false);
  expect(literals.isFalse(parsedExpression("null"))).toBe(false);
  expect(literals.isFalse(parsedExpression("0"))).toBe(false);
  expect(literals.isFalse(parsedExpression('""'))).toBe(false);
  expect(literals.isFalse(parsedExpression("0n"))).toBe(false);
});

it("matches the holes for const declarators, switch cases, and an annotation after a typed name", () => {
  const holes = instantiate(
    `import { type Node, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  declarators(node: Node) {
    if (node #= #<Statement>{ const #(...const ds); }) return ds;
    return undefined;
  }

  cases(node: Node) {
    if (node #= #<Statement>{ switch (#(void)) { #(...const cs) } }) return cs;
    return undefined;
  }

  annotated(node: Node) {
    if (node #= #<Statement>{ const #<BindingIdentifier>(const n): #<TSType>(const t) = #(void); }) return [n, t];
    return undefined;
  }
}
`,
    "Rules",
    typescript,
  ) as {
    readonly declarators: (node: ts.Node) => readonly ts.Node[] | undefined;
    readonly cases: (node: ts.Node) => readonly ts.Node[] | undefined;
    readonly annotated: (node: ts.Node) => readonly [string, ts.Node] | undefined;
  };
  const [constant, selection, annotated, bare] = sourceFile(
    "const a = 1, b: B = 2; switch (x) { case 1: break; default: } const c: number = 3; const d = 4;",
    ts.ScriptKind.TS,
    true,
  ).statements;
  if (
    constant === undefined ||
    !ts.isVariableStatement(constant) ||
    selection === undefined ||
    !ts.isSwitchStatement(selection) ||
    annotated === undefined ||
    !ts.isVariableStatement(annotated) ||
    bare === undefined
  ) {
    throw new Error("statements");
  }
  const declarators = holes.declarators(constant);
  expect(declarators?.length).toBe(constant.declarationList.declarations.length);
  expect(declarators?.every((d, i) => d === constant.declarationList.declarations[i])).toBe(true);
  const cases = holes.cases(selection);
  expect(cases?.length).toBe(selection.caseBlock.clauses.length);
  expect(cases?.every((c, i) => c === selection.caseBlock.clauses[i])).toBe(true);
  const [name, type] = holes.annotated(annotated) ?? [];
  expect(name).toBe("c");
  expect(type).toBe(annotated.declarationList.declarations[0]?.type);
  expect(holes.annotated(bare)).toBeUndefined();
});

it("matches the holes for the blocks of a try statement and the bodies of a do-while loop and functions", () => {
  const holes = instantiate(
    `import { type Node, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  caught(node: Node) {
    if (node #= #<Statement>{ try #(const b) catch (#(void)) #(const h) finally #(const f) }) return [b, h, f];
    return undefined;
  }

  repeated(node: Node) {
    if (node #= #<Statement>{ do #(const b) while (#(void)); }) return b;
    return undefined;
  }

  declared(node: Node) {
    if (node #= #<Statement>{ function #(void)(#(...)) #(const b) }) return b;
    return undefined;
  }

  arrow(node: Node) {
    if (node #= #<Expression>{ (#(...)) => #(const b) }) return b;
    return undefined;
  }
}
`,
    "Rules",
    typescript,
  ) as {
    readonly caught: (node: ts.Node) => readonly ts.Node[] | undefined;
    readonly repeated: (node: ts.Node) => ts.Node | undefined;
    readonly declared: (node: ts.Node) => ts.Node | undefined;
    readonly arrow: (node: ts.Node) => ts.Node | undefined;
  };
  const [attempt, loop, declaration, listed] = sourceFile(
    "try { a(); } catch (e) { b(); } finally { c(); } do { d(); } while (x); function f(a) { return a; } [(a) => a, (a) => { return a; }];",
    ts.ScriptKind.TS,
    true,
  ).statements;
  if (
    attempt === undefined ||
    !ts.isTryStatement(attempt) ||
    loop === undefined ||
    !ts.isDoStatement(loop) ||
    declaration === undefined ||
    !ts.isFunctionDeclaration(declaration) ||
    listed === undefined ||
    !ts.isExpressionStatement(listed) ||
    !ts.isArrayLiteralExpression(listed.expression)
  ) {
    throw new Error("statements");
  }
  const blocks = [attempt.tryBlock, attempt.catchClause?.block, attempt.finallyBlock];
  const caught = holes.caught(attempt);
  expect(caught?.length).toBe(blocks.length);
  expect(caught?.every((b, i) => b === blocks[i])).toBe(true);
  expect(holes.repeated(loop)).toBe(loop.statement);
  expect(holes.declared(declaration)).toBe(declaration.body);
  const arrows = listed.expression.elements.filter((element) => ts.isArrowFunction(element));
  expect(arrows.length).toBe(listed.expression.elements.length);
  expect(arrows.every((arrow) => holes.arrow(arrow) === arrow.body)).toBe(true);
});

it("places a shorthand property name at both the key and the value while walking", () => {
  const shared = instantiate(
    `import { type Node, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  references(root: Node) {
    const found: string[] = [];
    this.walk(root, (node, parent) => {
      if (node #= #<Expression>{ #<IdentifierReference>(const name) }) found.push(name);
      if (parent !== null && parent #= #<ObjectPropertyKind>{ #<IdentifierReference>(const name) }) found.push("shorthand:" + name);
      return undefined;
    });
    return found;
  }
}
`,
    "Rules",
    typescript,
  ) as { readonly references: (node: ts.Node) => readonly string[] };
  const file = sourceFile("({ a, b: c });", ts.ScriptKind.TS, true);
  expect(shared.references(file)).toEqual(["a", "shorthand:a", "c"]);
});

it("places a hole typed with a union at the node that the union admits", () => {
  const references = instantiate(
    `import { type Node, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  names(root: Node) {
    const found: Node[] = [];
    this.walk(root, (node) => {
      if (node #= #<TSType>{ #<TSTypeName>(const name) }) found.push(name);
      return undefined;
    });
    return found;
  }
}
`,
    "Rules",
    typescript,
  ) as { readonly names: (node: ts.Node) => readonly ts.Node[] };
  const file = sourceFile("let a: X; let b: a.Y; let c: Z<W>;", ts.ScriptKind.TS, true);
  expect(references.names(file).map((name) => name.getText())).toEqual(["X", "a.Y", "W"]);
});

it("builds and matches numbers and the cases of a switch through the TypeScript connection", () => {
  const numbers = instantiate(
    `import { type Expression, type Node, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  level(node: Node) {
    if (node #= #<Expression>{ ({ level: #<NumericLiteral>(const n) }) }) return n;
    return undefined;
  }

  selection(subject: Expression, labels: readonly number[]) {
    return #<Statement>{ switch (#(subject)) { #(...labels.map((label) => #<SwitchCase>{ case #<NumericLiteral>(label): break; })) } };
  }
}
`,
    "Rules",
    typescript,
  ) as {
    readonly level: (node: ts.Node) => number | undefined;
    readonly selection: (subject: ts.Expression, labels: readonly number[]) => ts.Statement;
  };
  const hexadecimal = 16;
  const separated = 1000;
  const fraction = 1.5;
  const large = 1e21;
  expect(numbers.level(parsedExpression("({ level: 0x10 })"))).toBe(hexadecimal);
  expect(numbers.level(parsedExpression("({ level: 1_000 })"))).toBe(separated);
  expect(numbers.level(parsedExpression('({ level: "1" })'))).toBeUndefined();
  expect(numbers.level(parsedExpression("({ level: 1n })"))).toBeUndefined();
  expect(
    printer.printNode(
      ts.EmitHint.Unspecified,
      numbers.selection(ts.factory.createIdentifier("x"), [0, fraction, large]),
      ts.createSourceFile("", "", ts.ScriptTarget.Latest),
    ),
  ).toBe("switch (x) {\n    case 0: break;\n    case 1.5: break;\n    case 1e+21: break;\n}");
});

it("matches and builds the decorators of classes and parameters through the TypeScript connection", () => {
  const decorated = instantiate(
    `import { type Decorator, type Node, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  classes(node: Node) {
    if (node #= #<Statement>{ #(...const ds) abstract class #(void) { #(...) } }) return ds;
    return undefined;
  }

  parameters(node: Node) {
    if (node #= #<FormalParameter>{ #(...const ds) #<BindingIdentifier>(void): #(void) }) return ds;
    return undefined;
  }

  build(ds: readonly Decorator[]) {
    return #<Statement>{ #(...ds) class A {} };
  }
}
`,
    "Rules",
    typescript,
  ) as {
    readonly classes: (node: ts.Node) => readonly ts.Decorator[] | undefined;
    readonly parameters: (node: ts.Node) => readonly ts.Decorator[] | undefined;
    readonly build: (decorators: readonly ts.Decorator[]) => ts.Statement;
  };
  const [base, undecorated, holder] = sourceFile(
    "@a @b() abstract class K {} abstract class L {} class M { constructor(@c() p: P, q: Q) {} }",
    ts.ScriptKind.TS,
    true,
  ).statements.filter((statement) => ts.isClassDeclaration(statement));
  const decorators = [...(ts.getDecorators(base!) ?? [])];
  const [constructor] = holder!.members.filter((member) => ts.isConstructorDeclaration(member));
  const [decoratedParameter, plainParameter] = constructor!.parameters;
  expect(decorated.classes(base!)).toEqual(decorators);
  expect(decorated.classes(undecorated!)).toEqual([]);
  expect(decorated.parameters(decoratedParameter!)).toEqual([
    ...(ts.getDecorators(decoratedParameter!) ?? []),
  ]);
  expect(decorated.parameters(plainParameter!)).toEqual([]);
  expect(
    printer.printNode(
      ts.EmitHint.Unspecified,
      decorated.build(decorators),
      ts.createSourceFile("", "", ts.ScriptTarget.Latest),
    ),
  ).toBe("@a\n@b()\nclass A {\n}");
});

it("reads the fields of captured nodes through the TypeScript connection", () => {
  const fields = instantiate(
    `import { type Node, Tsa } from "@misskey-dev/tsa-runtime";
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
`,
    "Rules",
    typescript,
  ) as {
    readonly loop: (node: ts.Node) => readonly ts.Statement[] | undefined;
    readonly generator: (node: ts.Node) => boolean | undefined;
    readonly property: (node: ts.Node) => string | undefined;
  };
  const [block, single, functions, member] = sourceFile(
    "for (;;) { a; b; } for (;;) a; [function* () {}, function () {}]; a.b;",
    ts.ScriptKind.TS,
    true,
  ).statements;
  const looped = block as ts.ForStatement;
  const [generated, ordinary] = (
    (functions as ts.ExpressionStatement).expression as ts.ArrayLiteralExpression
  ).elements;
  expect([...(fields.loop(looped) ?? [])]).toEqual([...(looped.statement as ts.Block).statements]);
  expect(fields.loop(single!)).toBeUndefined();
  expect(fields.generator(generated!)).toBe(true);
  expect(fields.generator(ordinary!)).toBe(false);
  expect(fields.property((member as ts.ExpressionStatement).expression)).toBe("b");
});

it("binds the node of a parameter to an untyped hole that is the whole pattern of a name", () => {
  const parameterNodes = instantiate(
    `import { type Node, Tsa } from "@misskey-dev/tsa-runtime";
export abstract class Rules extends Tsa {
  annotation(node: Node) {
    if (node #= #<BindingIdentifier>{ #(const id) }) return id.typeAnnotation;
    return undefined;
  }
}
`,
    "Rules",
    typescript,
  ) as { readonly annotation: (node: ts.Node) => ts.Node | null | undefined };
  const [declaration] = sourceFile(
    "function f(@d a: T, b?: U, c) {}",
    ts.ScriptKind.TS,
    true,
  ).statements;
  const [decorated, optional, bare] = (declaration as ts.FunctionDeclaration).parameters;
  expect(parameterNodes.annotation(decorated!)).toBe(decorated!.type);
  expect(parameterNodes.annotation(optional!)).toBe(optional!.type);
  expect(parameterNodes.annotation(bare!)).toBeNull();
});
