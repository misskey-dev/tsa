import * as tsaRuntime from "../packages/runtime/src/runtime.ts";
import { expect, onTestFinished, test } from "vitest";
import { compileFunction } from "node:vm";
import { derive } from "../packages/translator/src/derive.ts";
import ts from "typescript";

const trace = `
const trace = (label: string) => {
  log.push(["evaluate", label]);
  return (value: unknown, context: any) => {
    log.push(["apply", label, context.kind, String(context.name), context.static, context.private, typeof value, Object.keys(context).join()]);
    context.addInitializer(function (this: any) { log.push(["initializer", label, typeof this === "function" ? this.name : typeof this]); });
  };
};
const key = (label: string) => { log.push(["key", label]); return label; };
`;

interface Ran {
  readonly exports: Record<string, unknown>;
  readonly log: unknown[];
}

const lowered = (source: string): string => {
  const derived = derive(`${trace}${source}`, { check: false });
  expect([derived.failures, derived.errors]).toEqual([[], []]);
  return derived.code;
};

const run = async (source: string): Promise<Ran> => {
  const output = ts.transpileModule(lowered(source), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const log: unknown[] = [];
  const exports: Record<string, unknown> = {};
  const require = (specifier: string): unknown => {
    if (specifier !== "@misskey-dev/tsa-runtime") {
      throw new Error(specifier);
    }
    return tsaRuntime;
  };
  const body = compileFunction(`return (async () => {\n${output}\n})();`, [
    "require",
    "exports",
    "log",
  ]);
  await (body(require, exports, log) as Promise<void>);
  return { exports, log };
};

const element = "kind,access,static,private,name,addInitializer,metadata";

test("evaluates decorators and keys in source order and applies them in the order of the specification", async () => {
  const { log } = await run(`
@trace("class") class C {
  @trace("m") m() {}
  @trace("f") f = log.push(["field f"]);
  @trace("a") accessor a = log.push(["accessor a"]);
  @trace("p") #p() {}
  @trace("k") [key("k")]() {}
  @trace("s") static s = log.push(["static s"]);
  @trace("sm") static sm() {}
  static { log.push(["block", this.name]); }
  @trace("g") get g() { return 1; }
  @trace("z") static accessor z = log.push(["static accessor z"]);
}
log.push(["defined", C.name]);
new C();
log.push(["constructed"]);
`);
  expect(log).toEqual([
    ["evaluate", "class"],
    ["evaluate", "m"],
    ["evaluate", "f"],
    ["evaluate", "a"],
    ["evaluate", "p"],
    ["evaluate", "k"],
    ["key", "k"],
    ["evaluate", "s"],
    ["evaluate", "sm"],
    ["evaluate", "g"],
    ["evaluate", "z"],
    ["apply", "sm", "method", "sm", true, false, "function", element],
    ["apply", "z", "accessor", "z", true, false, "object", element],
    ["apply", "m", "method", "m", false, false, "function", element],
    ["apply", "a", "accessor", "a", false, false, "object", element],
    ["apply", "p", "method", "#p", false, true, "function", element],
    ["apply", "k", "method", "k", false, false, "function", element],
    ["apply", "g", "getter", "g", false, false, "function", element],
    ["apply", "s", "field", "s", true, false, "undefined", element],
    ["apply", "f", "field", "f", false, false, "undefined", element],
    [
      "apply",
      "class",
      "class",
      "C",
      undefined,
      undefined,
      "function",
      "kind,name,addInitializer,metadata",
    ],
    ["initializer", "sm", "C"],
    ["static s"],
    ["initializer", "s", "C"],
    ["block", "C"],
    ["static accessor z"],
    ["initializer", "z", "C"],
    ["initializer", "class", "C"],
    ["defined", "C"],
    ["initializer", "m", "object"],
    ["initializer", "p", "object"],
    ["initializer", "k", "object"],
    ["initializer", "g", "object"],
    ["field f"],
    ["initializer", "f", "object"],
    ["accessor a"],
    ["initializer", "a", "object"],
    ["constructed"],
  ]);
});

test("passes field and accessor values through the initializers decorators return", async () => {
  const { log } = await run(`
const init = (label: string) => (value: unknown, context: any) => (initial: unknown) => { log.push(["init", label, initial]); return initial + label; };
class C {
  @init("a") @init("b") x = "x";
  @init("c") #y = "y";
  read() { return this.#y; }
  @((_: unknown, context: any) => ({ init(initial: unknown) { log.push(["accessor init", initial]); return initial + "!"; }, get() { return "got"; } })) accessor z = "z";
}
const c = new C();
log.push(["values", c.x, c.read(), c.z]);
`);
  expect(log).toEqual([
    ["init", "a", "x"],
    ["init", "b", "xa"],
    ["init", "c", "y"],
    ["accessor init", "z"],
    ["values", "xab", "yc", "got"],
  ]);
});

test("replaces methods, getters, setters and private members with what decorators return", async () => {
  const { log } = await run(`
const wrap = (label: string) => (value: any, context: any) => {
  if (context.kind === "accessor") return { get(this: any) { return label + ":" + value.get.call(this); }, set(this: any, v: unknown) { value.set.call(this, label + ":" + v); } };
  if (context.kind === "getter") return function (this: unknown) { return label + ":" + value.call(this); };
  if (context.kind === "setter") return function (this: unknown, v: unknown) { value.call(this, label + ":" + v); };
  if (context.kind === "method") return function (this: unknown, ...values: unknown[]) { return label + ":" + value.apply(this, values); };
};
class C {
  stored = "";
  @wrap("a") @wrap("b") m(x: string) { return "m" + x; }
  @wrap("g") get g() { return "g"; }
  @wrap("s") set s(v: string) { this.stored = v; }
  @wrap("p") #p() { return "p"; }
  @wrap("a") accessor #a = "a";
  #v = "v";
  @wrap("g") get #w() { return this.#v; }
  @wrap("s") set #w(value: string) { this.#v = value; }
  @wrap("m") static #m() { return "m"; }
  run() { this.#a = "x"; const before = this.#w; this.#w = "y"; return [this.#p(), this.#a, before, this.#w, C.#m()]; }
}
const c = new C();
c.s = "v";
log.push([c.m("1"), c.g, c.stored, Object.getOwnPropertyNames(C.prototype).join()], c.run());
`);
  expect(log).toEqual([
    ["a:b:m1", "g:g", "s:v", "constructor,m,g,s,run"],
    ["p:p", "a:a:x", "g:v", "g:s:y", "m:m"],
  ]);
});

test("gives decorators access functions that check their receiver", async () => {
  const { log } = await run(`
let saved: any[] = [];
const keep = (value: unknown, context: any) => { saved.push([context.name, context.access]); };
class C {
  @keep m() { return 1; }
  @keep f = 2;
  @keep #g = 3;
  @keep accessor a = 4;
  @keep #h() { return 5; }
  @keep static s = 6;
  @keep static #t = 7;
}
const c = new C();
for (const [name, access] of saved) {
  const receiver = String(name).endsWith("s") || name === "#t" ? C : c;
  log.push([name, Object.keys(access).join(), typeof access.get(receiver), access.has(receiver), access.has({})]);
}
try { saved[0][1].get(1); } catch (error) { log.push([(error as Error).constructor.name]); }
`);
  expect(log).toEqual([
    ["m", "get,has", "function", true, false],
    ["a", "get,set,has", "number", true, false],
    ["#h", "get,has", "function", true, false],
    ["s", "get,set,has", "number", true, false],
    ["#t", "get,set,has", "number", true, false],
    ["f", "get,set,has", "number", true, false],
    ["#g", "get,set,has", "number", true, false],
    ["TypeError"],
  ]);
});

test("defines static fields on the class a class decorator returns", async () => {
  const { log } = await run(`
const sub = (value: any, context: any) => {
  log.push(["class decorator", context.name]);
  context.addInitializer(function (this: any) { log.push(["class initializer", this === Replaced, Object.hasOwn(this, "s")]); });
  return class Replaced extends value { static marker = log.push(["marker"]); };
};
let Replaced: any;
class Base { static greet() { return "base"; } }
@sub class C extends Base {
  static s = log.push(["static s", this.name, this === C, super.greet()]);
  static #p = 1;
  static readP() { return this.#p; }
  static { log.push(["block", this.name, this === C]); Replaced = this; }
  me() { return C; }
}
log.push(["outer", C.name, Object.hasOwn(C, "s"), new C().me() === C, C.readP()]);
`);
  expect(log).toEqual([
    ["class decorator", "C"],
    ["marker"],
    ["static s", "Replaced", true, "base"],
    ["block", "Replaced", true],
    ["class initializer", true, true],
    ["outer", "Replaced", true, true, 1],
  ]);
});

test("runs extra initializers at the times the specification gives", async () => {
  const { log } = await run(`
const note = (label: string) => (value: unknown, context: any) => { context.addInitializer(function () { log.push(["initializer", label]); }); };
@note("class") class C {
  static before = log.push(["static before"]);
  @note("static method") static m() {}
  @note("static field") static f = log.push(["static f"]);
  static after = log.push(["static after"]);
  @note("method") n() {}
  @note("field") x = log.push(["field x"]);
  y = log.push(["field y"]);
}
@note("lone") class D {}
log.push(["construct"]);
new C();
let later: any;
class E { @((value: unknown, context: any) => { later = context.addInitializer; }) m() {} }
try { later(() => {}); } catch (error) { log.push([(error as Error).constructor.name]); }
`);
  expect(log).toEqual([
    ["initializer", "static method"],
    ["static before"],
    ["static f"],
    ["initializer", "static field"],
    ["static after"],
    ["initializer", "class"],
    ["initializer", "lone"],
    ["construct"],
    ["initializer", "method"],
    ["field x"],
    ["initializer", "field"],
    ["field y"],
    ["TypeError"],
  ]);
});

test("calls member decorators with the object they were read from", async () => {
  const { log } = await run(`
const holder = { dec(this: any, value: unknown, context: any) { log.push([this === holder]); } };
class C { @holder.dec m() {} @(holder.dec) n() {} }
`);
  expect(log).toEqual([[true], [true]]);
});

test("keeps the names functions and classes take from where they are written", async () => {
  const { log } = await run(`
const plain = (value: any, context: any) => {
  if (context.kind === "class") log.push(["class", String(context.name), value.name]);
};
class C { @plain fn = function () {}; @plain arrow = () => {}; @plain #p = function () {}; get p() { return this.#p; } accessor a = function () {}; static accessor b = () => {}; }
const c = new C();
const X = @plain class {};
const Y = @plain class Z {};
const dynamic = "dyn";
const o = { P: @plain class {}, [dynamic]: @plain class {} };
let A: any;
A = @plain class {};
log.push([c.fn.name, c.arrow.name, c.p.name, c.a.name, C.b.name, X.name, Y.name, o.P.name, o.dyn.name, A.name, (@plain class {}).name]);
`);
  expect(log).toEqual([
    ["class", "X", "X"],
    ["class", "Z", "Z"],
    ["class", "P", "P"],
    ["class", "dyn", "dyn"],
    ["class", "A", "A"],
    ["class", "", ""],
    ["fn", "arrow", "#p", "a", "b", "X", "Z", "P", "dyn", "A", ""],
  ]);
});

test("keeps the names of functions written inside type assertions", async () => {
  const { log } = await run(`
const plain = (value: unknown, context: unknown) => {};
class C { @plain cast = (() => {}) as () => void; @plain satisfied = (function () {}) satisfies () => void; @plain asserted = (() => {})!; }
const c = new C();
log.push([c.cast.name, c.satisfied.name, c.asserted.name]);
`);
  expect(log).toEqual([["cast", "satisfied", "asserted"]]);
});

test("names classes whose binding has a computed key in its type", async () => {
  const { log } = await run(`
const plain = (value: unknown, context: unknown) => {};
const k = "a";
const declared: { [k]: unknown } = @plain class {};
function parameter(value: { [k]: unknown } = @plain class {}) { return value as { name: string }; }
log.push([(declared as { name: string }).name, parameter().name]);
`);
  expect(log).toEqual([["declared", "value"]]);
});

test("keeps decorator state apart for each evaluation of a class", async () => {
  const { log } = await run(`
const make = (label: string) => {
  const note = (value: unknown, context: any) => (initial: unknown) => label;
  return class { @note x = 0; };
};
const A = make("a");
const B = make("b");
const list: any[] = [];
for (const label of ["p", "q"]) {
  class D { @((value: unknown, context: any) => () => label) v = 0; static s = label; }
  list.push(D);
}
log.push([new A().x, new B().x], list.map((D) => [new D().v, D.s]));
`);
  expect(log).toEqual([
    ["a", "b"],
    [
      ["p", "p"],
      ["q", "q"],
    ],
  ]);
});

test("lowers decorated classes whose decorators await or yield", async () => {
  const { log } = await run(`
async function f() {
  const C = @(await Promise.resolve(trace("async"))) class {};
  return C.name;
}
function* g() {
  const C = @((yield 1) as any) class {};
  return C.name;
}
const iterator = g();
iterator.next();
log.push(["generator", iterator.next(trace("yielded")).value]);
log.push(["async", await f()]);
`);
  expect(log).toEqual([
    ["evaluate", "yielded"],
    [
      "apply",
      "yielded",
      "class",
      "C",
      undefined,
      undefined,
      "function",
      "kind,name,addInitializer,metadata",
    ],
    ["initializer", "yielded", "C"],
    ["generator", "C"],
    ["evaluate", "async"],
    [
      "apply",
      "async",
      "class",
      "C",
      undefined,
      undefined,
      "function",
      "kind,name,addInitializer,metadata",
    ],
    ["initializer", "async", "C"],
    ["async", "C"],
  ]);
});

test("converts each computed key to a property key once", async () => {
  const { log } = await run(`
const k = { toString() { log.push(["convert", "k"]); return "k"; } };
const k2 = { toString() { log.push(["convert", "k2"]); return "k2"; } };
class C { @trace("k") [k as any]() {} accessor [k2 as any] = "a"; @trace("f") static [k as any + "f"] = "f"; }
log.push([Object.getOwnPropertyNames(C.prototype).join(), (C as any).kf]);
`);
  expect(log).toEqual([
    ["evaluate", "k"],
    ["convert", "k"],
    ["convert", "k2"],
    ["evaluate", "f"],
    ["convert", "k"],
    ["apply", "k", "method", "k", false, false, "function", element],
    ["apply", "f", "field", "kf", true, false, "undefined", element],
    ["initializer", "f", "C"],
    ["constructor,k,k2", "f"],
  ]);
});

test("lowers accessors without decorators", async () => {
  const { log } = await run(`
class C { accessor a = "a"; static accessor b = "b"; accessor #c = "c"; c() { const value = this.#c; this.#c += "+"; return value; } }
const c = new C();
c.a += "!";
log.push([c.a, C.b, c.c(), c.c(), Object.getOwnPropertyNames(C.prototype).join()]);
`);
  expect(log).toEqual([["a!", "b", "c", "c+", "constructor,a,c"]]);
});

test.runIf(!Reflect.has(Symbol, "metadata"))(
  "leaves metadata out where Symbol.metadata is missing",
  async () => {
    const { log } = await run(`
const meta = (value: unknown, context: any) => { log.push([typeof context.metadata, "metadata" in context]); };
@meta class C { @meta m() {} }
`);
    expect(log).toEqual([
      ["undefined", true],
      ["undefined", true],
    ]);
  },
);

test("shares one metadata object within a class and inherits it from the parent class", async () => {
  if (!Reflect.has(Symbol, "metadata")) {
    Reflect.defineProperty(Symbol, "metadata", {
      configurable: true,
      value: Symbol("Symbol.metadata"),
    });
    onTestFinished(() => {
      Reflect.deleteProperty(Symbol, "metadata");
    });
  }
  const { log } = await run(`
const symbol = (Symbol as any).metadata;
const seen: any[] = [];
const meta = (value: unknown, context: any) => { seen.push(context.metadata); context.metadata[String(context.name)] = context.kind; };
const swap = (value: any, context: any) => { seen.push(context.metadata); return class Swapped extends value {}; };
@meta class Base { @meta m() {} }
@swap @meta class Child extends Base { @meta static s = 0; }
const own = Object.getOwnPropertyDescriptor(Child, symbol)!;
log.push([seen[0] === seen[1], seen[2] === seen[3] && seen[3] === seen[4], seen[0] === (Base as any)[symbol], seen[2] === (Child as any)[symbol], Object.getPrototypeOf((Child as any)[symbol]) === (Base as any)[symbol], Object.keys((Base as any)[symbol]).join(), Object.keys((Child as any)[symbol]).join(), (Child as any)[symbol].m, Child.name, own.writable, own.enumerable, own.configurable]);
`);
  expect(log).toEqual([
    [true, true, true, true, true, "m,Base", "s,Child", "method", "Swapped", true, true, true],
  ]);
});

test("lowers exported classes", async () => {
  const { exports, log } = await run(`
const plain = (value: any, context: any) => { log.push([context.name]); };
@plain export class E { static me() { return E; } }
export default @plain class {}
`);
  const exported = exports as {
    readonly E: { readonly me: () => unknown; readonly name: string };
    readonly default: { readonly name: string };
  };
  expect(log).toEqual([["E"], ["default"]]);
  expect([exported.E.name, exported.E.me() === exported.E, exported.default.name]).toEqual([
    "E",
    true,
    "default",
  ]);
});

test("keeps decorators in the code to check", () => {
  const derived = derive(`${trace}class C { @trace("m") m() {} accessor a = 1; }\n`, {
    check: true,
  });
  expect(derived.code).toContain('@trace("m") m() {}');
  expect(derived.code).toContain("accessor a = 1;");
});
