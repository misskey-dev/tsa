import * as tsaOxc from "../packages/oxc/src/oxc.ts";
import * as tsaRuntime from "../packages/runtime/src/runtime.ts";
import { type Json, type Node, parse } from "../packages/translator/src/parser.ts";
import { compileFunction } from "node:vm";
import { derive } from "../packages/translator/src/derive.ts";
import ts from "typescript";

export const deriveOxc = (source: string) => derive(source, { check: true });

const modules: Readonly<Record<string, unknown>> = {
  "@misskey-dev/tsa-oxc": tsaOxc,
  "@misskey-dev/tsa-runtime": tsaRuntime,
};

export const instantiate = (
  source: string,
  name: string,
  connect: (value: abstract new (...args: never) => object) => void = tsaOxc.oxc,
): object => {
  const derived = derive(source, { check: false });
  if (derived.failures.length > 0 || derived.errors.length > 0 || derived.diagnostics.length > 0) {
    throw new Error(JSON.stringify([derived.failures, derived.errors, derived.diagnostics]));
  }
  const output = ts.transpileModule(derived.code, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2024 },
  }).outputText;
  const exports: Record<string, unknown> = {};
  const require = (specifier: string): unknown => {
    if (!Object.hasOwn(modules, specifier)) {
      throw new Error(specifier);
    }
    return modules[specifier];
  };
  compileFunction(output, ["require", "exports"])(require, exports);
  const Base = exports[name] as new () => object;
  const Connected = class extends Base {};
  connect(Connected);
  return new Connected();
};

export const printed = (
  rule: (program: tsaOxc.Program) => tsaOxc.Program,
  text: string,
): string => {
  const { program } = tsaOxc.parse(text);
  try {
    return tsaOxc.print(rule(program));
  } finally {
    tsaOxc.dispose(program);
  }
};

export const statements = (text: string): readonly Node[] => {
  const parsed = parse(text);
  if (parsed.diagnostics.length > 0) {
    throw new Error(JSON.stringify(parsed.diagnostics));
  }
  return parsed.program.body as readonly Node[];
};

export const functionBodyStatement = (text: string): unknown => {
  const [declaration] = statements(`function f() { ${text} }`);
  return (declaration!.body as { readonly body: readonly unknown[] }).body[0];
};

export const expression = (text: string): Node => {
  const [statement] = statements(text);
  if (statement?.type !== "ExpressionStatement") {
    throw new Error(text);
  }
  return statement.expression as Node;
};

const ignoredKeys = new Set(["start", "end", "range", "raw"]);

export const shape = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    return value.map((item) => shape(item));
  }
  if (typeof value !== "object" || value === null) {
    return value;
  }
  const node = "type" in value && typeof value.type === "string";
  return Object.fromEntries(
    Object.entries(value as Record<string, Json>)
      .filter(([key]) => !(node && ignoredKeys.has(key)))
      .map(([key, item]) => [key, shape(item)]),
  );
};
