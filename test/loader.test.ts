import * as esbuild from "esbuild";
import * as vite from "vite";
import { assert, expect, it, onTestFinished } from "vitest";
import { expression, shape } from "./derive-oxc.ts";
import { fileURLToPath, pathToFileURL } from "node:url";
import { join, relative } from "node:path";
import { mkdtemp, rm } from "node:fs/promises";
import { compileFunction } from "node:vm";
import { tsa as esbuildPlugin } from "@misskey-dev/tsa-loader/esbuild";
import { once } from "node:events";
import { rolldown } from "rolldown";
import { spawn } from "node:child_process";
import { text } from "node:stream/consumers";
import { tmpdir } from "node:os";
import { tsa as vitePlugin } from "@misskey-dev/tsa-loader/vite";

const root = fileURLToPath(new URL("..", import.meta.url));
const fixtures = fileURLToPath(new URL("fixtures/loader/", import.meta.url));
const swap = `${fixtures}swap.tsa`;
const twice = `${fixtures}twice.tsa`;
const message = "Cannot redeclare block-scoped variable 'a'.";
const diagnostics = [{ code: 23, column: 52, line: 4, message }];
const report = `'${twice}' cannot be translated.\n${twice}(4,52): error tsa23: ${message}`;
const swapped = shape(expression("y - x"));

const unresolved = (specifier: string): never => {
  throw new Error(specifier);
};

const run = (code: string): Record<string, unknown> => {
  const module = { exports: {} as Record<string, unknown> };
  compileFunction(code, ["module", "exports", "require"])(module, module.exports, unresolved);
  return module.exports;
};

type Swap = new () => { readonly swap: (node: unknown) => unknown };

const applySwap = (exports: Record<string, unknown>): unknown =>
  shape(new (exports.Oxc as Swap)().swap(expression("x - y")));

const runNode = async (code: string, file: string) => {
  const child = spawn(
    process.execPath,
    [
      "--import",
      "@misskey-dev/tsa-loader/node",
      "--input-type=module",
      "-e",
      code,
      pathToFileURL(file).href,
      new URL("derive-oxc.ts", import.meta.url).href,
    ],
    { cwd: root, stdio: ["ignore", "pipe", "pipe"] },
  );
  const [stdout, stderr, [status]] = await Promise.all([
    text(child.stdout),
    text(child.stderr),
    once(child, "exit"),
  ]);
  return { status, stderr, stdout };
};

const firstOutput = (result: Awaited<ReturnType<typeof vite.build>>) => {
  if (Array.isArray(result)) {
    return result[0];
  }
  return result;
};

const bundleWithRolldown = async (input: string) => {
  const build = await rolldown({ input, logLevel: "silent", plugins: [vitePlugin()] });
  try {
    return (await build.generate({ format: "cjs" })).output[0].code;
  } finally {
    await build.close();
  }
};

const bundleWithEsbuild = (entry: string) =>
  esbuild.build({
    bundle: true,
    entryPoints: [entry],
    format: "cjs",
    logLevel: "silent",
    platform: "node",
    plugins: [esbuildPlugin()],
    write: false,
  });

it("translates .tsa files for Node's module hooks", { timeout: 60000 }, async () => {
  const loaded = await runNode(
    `const { expression, shape } = await import(process.argv[2]);
const { Oxc } = await import(process.argv[1]);
console.log(JSON.stringify(shape(new Oxc().swap(expression("x - y")))));`,
    swap,
  );
  expect(loaded.status).toBe(0);
  expect(JSON.parse(loaded.stdout)).toEqual(swapped);
  const failed = await runNode("await import(process.argv[1]);", twice);
  expect(failed.status).not.toBe(0);
  expect(failed.stderr).toContain(report);
});

it("translates .tsa files for Vite, in build and in dev", async () => {
  const cacheDir = await mkdtemp(join(tmpdir(), "tsa-vite-"));
  onTestFinished(() => rm(cacheDir, { recursive: true }));
  const config: vite.InlineConfig = {
    cacheDir,
    configFile: false,
    logLevel: "silent",
    plugins: [vitePlugin()],
    root: fixtures,
  };
  const build = async (entry: string) => {
    const result = await vite.build({
      ...config,
      build: { lib: { entry, fileName: "out", formats: ["cjs"] }, write: false },
    });
    const output = firstOutput(result);
    assert(output !== undefined && "output" in output);
    return output.output[0].code;
  };
  expect(applySwap(run(await build(swap)))).toEqual(swapped);
  await expect(build(twice)).rejects.toMatchObject({ errors: [{ diagnostics, path: twice }] });
  const server = await vite.createServer({
    ...config,
    server: { hmr: false, middlewareMode: true, ws: false },
  });
  try {
    expect(applySwap(await server.ssrLoadModule(swap))).toEqual(swapped);
    await expect(server.ssrLoadModule(twice)).rejects.toThrow(report);
  } finally {
    await server.close();
  }
});

it("translates .tsa files for rolldown", async () => {
  expect(applySwap(run(await bundleWithRolldown(swap)))).toEqual(swapped);
  await expect(bundleWithRolldown(twice)).rejects.toMatchObject({
    errors: [{ diagnostics, path: twice }],
  });
});

it("translates .tsa files for esbuild", async () => {
  expect(applySwap(run((await bundleWithEsbuild(swap)).outputFiles[0]!.text))).toEqual(swapped);
  await expect(bundleWithEsbuild(twice)).rejects.toMatchObject({
    errors: [
      {
        location: {
          column: 51,
          file: relative(process.cwd(), twice),
          line: 4,
          lineText: "\t\tif (node #= #<Expression>{ f(#(const a), #(const a)) }) return a;",
        },
        text: message,
      },
    ],
  });
});
