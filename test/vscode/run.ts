import { TestRunFailedError, runTests } from "@vscode/test-electron";
import { dirname, join } from "node:path";
import { mkdir, writeFile } from "node:fs/promises";
import { rolldown } from "rolldown";
import { tmpdir } from "node:os";

const [, , executable, ...launchArgs] = process.argv;
if (executable === undefined) {
  throw new Error("executable");
}

const directory = tmpdir();
const workspace = join(directory, "workspace");
const suite = join(directory, "suite.cjs");

const fixture: Readonly<Record<string, Uint8Array | string>> = {
  ".git/keep.ts": "k;\n",
  ".gitignore": "ignored/\n",
  ".vscode/settings.json": JSON.stringify({
    "files.encoding": "shiftjis",
    "files.exclude": {
      "**/*.js": { when: "$(basename).ts" },
      "**/hidden": true,
      "**/shown": true,
    },
    "search.exclude": { "!**/keep.ts": true, "**/*.{map,cjs}": true, "**/shown": false },
  }),
  "a.ts": "export const a = 1;\n",
  "b.js": "b;\n",
  "b.ts": "b;\n",
  "c.js": "c;\n",
  "d.cjs": "d;\n",
  "hidden/h.ts": "h;\n",
  "hidden/keep.ts": "k;\n",
  "ignored/i.ts": "i;\n",
  "ignored/keep.ts": "k;\n",
  "node_modules/m/keep.ts": "k;\n",
  "node_modules/m/m.ts": "m;\n",
  "shown/s.ts": "s;\n",
  "sjis.ts": Buffer.concat([
    Buffer.from("const "),
    Buffer.from("96bc", "hex"),
    Buffer.from(" = 1;\n"),
  ]),
  "v.vue": '<script setup lang="ts">\nv;\n</script>\n',
};

await Promise.all(
  Object.entries(fixture).map(async ([name, content]) => {
    const path = join(workspace, name);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, content);
  }),
);

const bundle = await rolldown({
  external: ["vscode"],
  input: join(import.meta.dirname, "suite.ts"),
  platform: "node",
});
await bundle.write({ codeSplitting: false, file: suite, format: "cjs" });
await bundle.close();

try {
  await runTests({
    extensionDevelopmentPath: join(import.meta.dirname, "..", "..", "packages", "vscode"),
    extensionTestsEnv: Object.fromEntries(
      Object.keys(process.env)
        .filter((name) => name.startsWith("VSCODE_"))
        .map((name) => [name, undefined]),
    ),
    extensionTestsPath: suite,
    launchArgs: [
      workspace,
      "--disable-gpu",
      "--disable-telemetry",
      "--force-disable-user-env",
      "--use-mock-keychain",
      "--user-data-dir",
      join(directory, "profile"),
      "--extensions-dir",
      join(directory, "extensions"),
      ...launchArgs,
    ],
    vscodeExecutablePath: executable,
  });
} catch (error) {
  if (!(error instanceof TestRunFailedError)) {
    throw error;
  }
  process.exitCode = error.code ?? 1;
}
