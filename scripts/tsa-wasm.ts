import { Defect, type estree } from "@misskey-dev/tsa-runtime";
import {
  arrowFunctionExpression,
  assignmentExpression,
  bindingIdentifier,
  callExpression,
  identifierReference,
  newExpression,
  objectExpression,
  sequenceExpression,
  staticMemberExpression,
} from "@misskey-dev/tsa-translator";
import type { Plugin } from "rolldown";
import { fileURLToPath } from "node:url";
import { print } from "@misskey-dev/tsa-oxc/parser";
import { readFile } from "node:fs/promises";

const specifier = "#tsa";

export const wasmId = "\0tsa";

export const wasmFile = (): string =>
  fileURLToPath(import.meta.resolve("@misskey-dev/tsa-translator/wasm"));

const locals = new Set(["compiled", "instance", "load"]);

const declarator = (name: string, init: estree.Expression | null): estree.VariableDeclarator => ({
  definite: false,
  id: bindingIdentifier(name),
  init,
  type: "VariableDeclarator",
});

const exported = (
  kind: estree.VariableDeclarationKind,
  declarations: readonly estree.VariableDeclarator[],
): estree.ExportNamedDeclaration => ({
  attributes: [],
  declaration: {
    declarations: [...declarations],
    declare: false,
    kind,
    type: "VariableDeclaration",
  },
  exportKind: "value",
  source: null,
  specifiers: [],
  type: "ExportNamedDeclaration",
});

export const wasmModule = (names: readonly string[]): string => {
  if (names.length === 0 || names.some((name) => locals.has(name))) {
    throw new Defect();
  }
  const instance = newExpression(
    staticMemberExpression(identifierReference("WebAssembly"), "Instance"),
    [identifierReference("compiled"), objectExpression([])],
  );
  const bound = arrowFunctionExpression(
    [bindingIdentifier("instance")],
    sequenceExpression(
      names.map((name) =>
        assignmentExpression(
          identifierReference(name),
          staticMemberExpression(identifierReference("instance"), name),
        ),
      ),
    ),
  );
  const load = arrowFunctionExpression(
    [bindingIdentifier("compiled")],
    callExpression(bound, [staticMemberExpression(instance, "exports")]),
  );
  const program: estree.Program = {
    body: [
      exported(
        "let",
        names.map((name) => declarator(name, null)),
      ),
      exported("const", [declarator("load", load)]),
    ],
    hashbang: null,
    sourceType: "module",
    type: "Program",
  };
  return print(program);
};

export const tsaWasm: Plugin = {
  async load(id) {
    if (id !== wasmId) {
      return null;
    }
    const bytes = await readFile(wasmFile());
    this.emitFile({ fileName: "tsa.wasm", source: bytes, type: "asset" });
    return wasmModule(
      WebAssembly.Module.exports(new WebAssembly.Module(bytes)).map(({ name }) => name),
    );
  },
  name: "tsa-wasm",
  resolveId(source) {
    if (source === specifier) {
      return wasmId;
    }
    return null;
  },
};
