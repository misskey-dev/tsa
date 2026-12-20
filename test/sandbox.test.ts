import { type Policy, sandbox, searchPath } from "@misskey-dev/tsa-sandbox";
import { expect, it } from "vitest";
import { mkdtemp, realpath, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { mark } from "../packages/sandbox/src/policy.ts";
import { text } from "node:stream/consumers";
import { tmpdir } from "node:os";

const withPlatform = async <T>(platform: NodeJS.Platform, use: () => Promise<T>): Promise<T> => {
  const descriptor = Object.getOwnPropertyDescriptor(process, "platform")!;
  Object.defineProperty(process, "platform", { ...descriptor, value: platform });
  try {
    return await use();
  } finally {
    Object.defineProperty(process, "platform", descriptor);
  }
};

const print = (required: boolean) =>
  sandbox(
    { executables: [process.execPath] },
    [process.execPath, "-e", 'process.stdout.write("x")'],
    (child) => text(child.stdout!),
    { required },
  );

it("runs a command as it is where no sandbox is available and the sandbox is optional", async () => {
  expect(await withPlatform("openbsd", () => print(false))).toEqual([0, "x"]);
});

it("stops where no sandbox is available and the sandbox is required", async () => {
  await expect(withPlatform("openbsd", () => print(true))).rejects.toThrow("openbsd");
});

const node = process.execPath;

const confining = process.platform === "linux" && process.env[mark] !== undefined;

const confined = (policy: Policy, script: string): Promise<readonly [number, string]> =>
  sandbox(policy, [node, "-e", script], (child) => text(child.stdout!));

const attempts = (calls: readonly string[]): string =>
  `process.stdout.write([${calls.map((call) => `() => { ${call}; }`).join(", ")}].map((call) => { try { call(); return "ok"; } catch (error) { return error.code; } }).join(" "));`;

const spawnCall = (file: string): string =>
  `const { error } = require("node:child_process").spawnSync(${JSON.stringify(file)}, ["--version"]); if (error) throw error`;

const readCall = (file: string): string =>
  `require("node:fs").readFileSync(${JSON.stringify(file)})`;

const writeCall = (file: string): string =>
  `require("node:fs").writeFileSync(${JSON.stringify(file)}, "x")`;

const chmodCall = (file: string): string =>
  `require("node:fs").chmodSync(${JSON.stringify(file)}, 0o600)`;

const withFiles = async <T>(
  use: (declared: string, undeclared: string) => Promise<T>,
): Promise<T> => {
  const directory = await realpath(await mkdtemp(join(tmpdir(), "tsa-sandbox-test-")));
  try {
    const [declared, undeclared] = ["declared", "undeclared"].map((name) => join(directory, name));
    await Promise.all([declared!, undeclared!].map((file) => writeFile(file, "")));
    return await use(declared!, undeclared!);
  } finally {
    await rm(directory, { recursive: true });
  }
};

it.runIf(confining)("lets a confined program run threads", async () => {
  expect(
    await confined(
      { executables: [node] },
      'new (require("node:worker_threads").Worker)("require(\\"node:worker_threads\\").parentPort.postMessage(7)", { eval: true }).on("message", (message) => { process.stdout.write(String(message)); process.exit(0); });',
    ),
  ).toEqual([0, "7"]);
});

it.runIf(confining)(
  "refuses a confined program a child process unless its policy allows children",
  async () => {
    expect(await confined({ executables: [node] }, attempts([spawnCall(node)]))).toEqual([
      0,
      "EPERM",
    ]);
    expect(
      await confined({ children: true, executables: [node] }, attempts([spawnCall(node)])),
    ).toEqual([0, "ok"]);
  },
);

it.runIf(confining)("lets a confined program start only the programs of its policy", async () => {
  const setpriv = await searchPath("setpriv");
  expect(
    await confined(
      { children: true, executables: [node] },
      attempts([spawnCall(node), spawnCall(setpriv!)]),
    ),
  ).toEqual([0, "ok EACCES"]);
});

it.runIf(confining)("lets a confined program read only the paths of its policy", () =>
  withFiles(async (declared, undeclared) => {
    expect(
      await confined(
        { executables: [node], reads: [declared] },
        attempts([readCall(declared), readCall(undeclared)]),
      ),
    ).toEqual([0, "ok EACCES"]);
  }),
);

it.runIf(confining)("lets a confined program write only the paths of its policy", () =>
  withFiles(async (declared, undeclared) => {
    expect(
      await confined(
        { executables: [node], writes: [{ path: declared }] },
        attempts([writeCall(declared), writeCall(undeclared)]),
      ),
    ).toEqual([0, "ok EACCES"]);
  }),
);

it.runIf(confining)("refuses a confined program to change modes unless its policy has writes", () =>
  withFiles(async (declared) => {
    expect(await confined({ executables: [node] }, attempts([chmodCall(declared)]))).toEqual([
      0,
      "ENOSYS",
    ]);
    expect(
      await confined(
        { executables: [node], writes: [{ path: declared }] },
        attempts([chmodCall(declared)]),
      ),
    ).toEqual([0, "ok"]);
  }),
);
