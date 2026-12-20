import {
  type Component,
  licenseTexts,
  noticeText,
  noticesFile,
  packageComponent,
  rustCopyright,
} from "../../scripts/sandbox/notices.ts";
import type { InputOptions, OutputOptions, RolldownOutput } from "rolldown";
import { dirname, isAbsolute, join, sep } from "node:path";
import { tsaWasm, wasmFile, wasmId } from "../../scripts/tsa-wasm.ts";
import { existsSync } from "node:fs";
import { findPackageJSON } from "node:module";
import { pathToFileURL } from "node:url";
import { readFile } from "node:fs/promises";

interface Entry extends InputOptions {
  readonly output: OutputOptions;
}

export interface Notice {
  readonly fileName: string;
  readonly source: string | Uint8Array;
}

export const dist = join(import.meta.dirname, "dist");

const runtimeId = "\0rolldown/runtime.js";

const packageManifest = (id: string): string => {
  if (id === wasmId) {
    return findPackageJSON(pathToFileURL(wasmFile()))!;
  }
  if (id === runtimeId) {
    return findPackageJSON("rolldown", import.meta.url)!;
  }
  if (!isAbsolute(id)) {
    throw new Error(id);
  }
  return findPackageJSON(pathToFileURL(id))!;
};

const vscode = async (): Promise<Component> => ({
  license: "MIT",
  name: "microsoft/vscode",
  texts: await licenseTexts(join(import.meta.dirname, "..", "..", "vendor", "vscode")),
  version: "1.151.1",
});

export const notices = async (outputs: readonly RolldownOutput[]): Promise<readonly Notice[]> => {
  const manifests = [
    ...new Set(
      outputs.flatMap(({ output }) =>
        output
          .filter((each) => each.type === "chunk")
          .flatMap(({ moduleIds }) => moduleIds.map((id) => packageManifest(id))),
      ),
    ),
  ];
  const installed = manifests.filter((manifest) => manifest.split(sep).includes("node_modules"));
  const shipped = (name: string): readonly string[] =>
    manifests
      .filter((manifest) => !installed.includes(manifest))
      .map((manifest) => join(dirname(manifest), name))
      .filter((file) => existsSync(file));
  const [included, components, copyrights] = await Promise.all([
    Promise.all(shipped(noticesFile).map((file) => readFile(file, "utf8"))),
    Promise.all([...installed.map((manifest) => packageComponent(manifest)), vscode()]),
    Promise.all(shipped(rustCopyright).map((file) => readFile(file))),
  ]);
  return [
    { fileName: noticesFile, source: noticeText(components, included) },
    ...copyrights.map((source) => ({ fileName: rustCopyright, source })),
  ];
};

const onLog: InputOptions["onLog"] = (level, log, handler) => {
  if (level === "warn") {
    handler("error", log);
  } else {
    handler(level, log);
  }
};

const browser = (name: string): Entry => ({
  input: join(import.meta.dirname, "src", name),
  onLog,
  output: { codeSplitting: false, dir: dist, format: "esm" },
  platform: "browser",
  plugins: [tsaWasm],
});

const entries: readonly Entry[] = [
  browser("view.ts"),
  browser("host.ts"),
  browser("worker.ts"),
  {
    external: ["vscode"],
    input: join(import.meta.dirname, "src", "extension.ts"),
    onLog,
    output: { codeSplitting: false, dir: dist, format: "esm" },
    platform: "node",
  },
];

export default entries;
