import {
  type Crate,
  type Metadata,
  crateComponents,
  linkedCrates,
  namedCrates,
  noticeText,
  noticesFile,
  rustCopyright,
} from "./notices.ts";
import { type Policy, output } from "@misskey-dev/tsa-sandbox";
import { addons, bin, esbuild, node, root, tsc } from "./tools.ts";
import { cargoHost, nestedSandbox, vscodeSystem } from "./hosts.ts";
import {
  copyFile,
  lstat,
  mkdtemp,
  readFile,
  readdir,
  realpath,
  rm,
  writeFile,
} from "node:fs/promises";
import { dirname, join, matchesGlob } from "node:path";
import { projectFiles, run, runOnCopy, sandboxed, workspacePackage } from "./run.ts";
import { downloadAndUnzipVSCode } from "@vscode/test-electron";
import { fileURLToPath } from "node:url";
import { lintTsa } from "./tsa-lint.ts";
import { text } from "node:stream/consumers";
import { tmpdir } from "node:os";

type Task = (args: readonly string[]) => Promise<number>;

const licenses = ["LICENSE-APACHE", "LICENSE-MIT"];

const copyLicenses = async (directory: string): Promise<void> => {
  await Promise.all(licenses.map((name) => copyFile(join(root, name), join(directory, name))));
};

const joinLicenses = async (directory: string): Promise<void> => {
  const texts = await Promise.all(
    licenses.map(async (name) => (await readFile(join(root, name), "utf8")).trim()),
  );
  await writeFile(join(directory, "LICENSE"), `${texts.join("\n\n")}\n`);
};

const build: Task = async (args) => {
  const directory = workspacePackage();
  const compiler = tsc(directory);
  const code = await run(
    {
      executables: [compiler],
      writes: [{ path: join(directory, "dist"), suffix: "(/.*)?" }],
    },
    [compiler, "-p", "tsconfig.build.json", ...args],
    directory,
  );
  if (code === 0) {
    await copyLicenses(directory);
  }
  return code;
};

const bundle: Task = async () => {
  const directory = workspacePackage();
  const code = await run(
    {
      executables: [node],
      libraries: await addons("rolldown"),
      writes: [{ path: join(directory, "dist"), suffix: "(/.*)?" }],
    },
    [node, "bundle.ts"],
    directory,
  );
  if (code === 0) {
    await copyLicenses(directory);
    await joinLicenses(directory);
  }
  return code;
};

const randomSuffixLength = 6;

const wasmCrate = "tsa";

const wasmTarget = "wasm32-unknown-unknown";

interface CargoTool {
  readonly command: string;
  readonly policy: Policy;
  readonly sysroot: string;
}

const cargoTool = async (directory: string): Promise<CargoTool> => {
  const [host, sysroot] = await Promise.all([
    cargoHost(),
    output("rustc", ["--print", "sysroot"], directory).then((path) => realpath(path.trimEnd())),
  ]);
  const commands = join(sysroot, "bin");
  const cargoHome = join(root, ".cargo-home");
  return {
    command: join(commands, "cargo"),
    policy: {
      children: true,
      environment: { CARGO_HOME: cargoHome, ...host.environment },
      executables: [sysroot, ...host.executables],
      path: [commands, ...(host.path ?? [])],
      reads: [join(cargoHome, "registry"), ...(host.reads ?? [])],
      temporary: host.temporary,
      writes: [{ path: "/dev/null" }],
    },
    sysroot,
  };
};

const writeNotices = async (
  directory: string,
  tool: CargoTool,
  crates: (metadata: Metadata) => readonly Crate[],
): Promise<number> => {
  const [code, printed] = await sandboxed(
    tool.policy,
    [
      tool.command,
      "metadata",
      "--format-version",
      "1",
      "--frozen",
      "--filter-platform",
      wasmTarget,
    ],
    text,
    { directory },
  );
  if (code !== 0) {
    return code;
  }
  const metadata: Metadata = JSON.parse(printed);
  await writeFile(
    join(directory, noticesFile),
    noticeText(await crateComponents(metadata, crates(metadata))),
  );
  return 0;
};

const cargo: Task = async (args) => {
  const directory = workspacePackage();
  const tool = await cargoTool(directory);
  const target = join(directory, "target");
  const code = await run(
    {
      ...tool.policy,
      executables: [...tool.policy.executables, target],
      writes: [
        ...(tool.policy.writes ?? []),
        { path: target, suffix: `(${"[0-9A-Za-z]".repeat(randomSuffixLength)})?(/.*)?` },
      ],
    },
    [
      tool.command,
      "build",
      "--frozen",
      "--release",
      "--target",
      wasmTarget,
      "--target-dir",
      "target",
      "-p",
      wasmCrate,
      ...args,
    ],
    directory,
  );
  if (code !== 0) {
    return code;
  }
  await copyFile(
    join(tool.sysroot, "share", "doc", "rust", rustCopyright),
    join(directory, rustCopyright),
  );
  return writeNotices(directory, tool, (metadata) => linkedCrates(metadata, wasmCrate));
};

const notices: Task = async (args) => {
  const directory = workspacePackage();
  return writeNotices(directory, await cargoTool(directory), (metadata) =>
    namedCrates(metadata, args),
  );
};

const tsaFiles = async (args: readonly string[], config: string): Promise<readonly string[]> => {
  if (args.length !== 0) {
    return args.filter((arg) => arg.endsWith(".tsa"));
  }
  const { ignorePatterns = [] }: { readonly ignorePatterns?: readonly string[] } = JSON.parse(
    await readFile(join(root, config), "utf8"),
  );
  return (await projectFiles()).filter(
    (file) =>
      file.endsWith(".tsa") && !ignorePatterns.some((pattern) => matchesGlob(file, pattern)),
  );
};

const format: Task = async (args) => {
  const others = args.filter((arg) => !arg.endsWith(".tsa"));
  const tsa = await tsaFiles(args, ".oxfmtrc.json");
  const results: (readonly [code: number, changed: readonly string[]])[] = [];
  if (args.length === 0 || others.length > 0) {
    results.push(
      await runOnCopy({ executables: [node], libraries: await addons("oxfmt") }, [
        node,
        await bin("oxfmt"),
        ...others,
      ]),
    );
  }
  if (tsa.length > 0) {
    results.push(
      await runOnCopy({ executables: [node] }, [
        node,
        await bin("prettier"),
        "--no-config",
        "--no-editorconfig",
        "--plugin",
        fileURLToPath(import.meta.resolve("@misskey-dev/tsa-prettier-plugin")),
        "--log-level",
        "warn",
        "--write",
        ...tsa,
      ]),
    );
  }
  for (const [, changed] of results) {
    for (const file of changed) {
      process.stdout.write(`${file}\n`);
    }
  }
  return results.find(([code]) => code !== 0)?.[0] ?? 0;
};

const generate: Task = async (args) => {
  const outputs = [
    ...["node-kinds.ts", "node-types.ts", "operations.ts"].map((name) =>
      join(root, "packages/runtime/src", name),
    ),
    ...["operations.ts", "types.ts"].map((name) => join(root, "packages/oxc/src/generated", name)),
  ];
  return run(
    {
      executables: [node],
      libraries: await addons("oxfmt"),
      writes: outputs.map((path) => ({ path })),
    },
    [
      node,
      "--allow-addons",
      `--allow-fs-read=${root}`,
      ...outputs.map((path) => `--allow-fs-write=${path}`),
      "--permission",
      "scripts/node-types.ts",
      ...args,
    ],
  );
};

const lint: Task = async (args) => {
  const others = args.filter((arg) => !arg.endsWith(".tsa"));
  const tsa = await tsaFiles(args, ".oxlintrc.json");
  const codes: number[] = [];
  if (args.length === 0 || others.length > 0) {
    const [code] = await runOnCopy({ executables: [node], libraries: await addons("oxlint") }, [
      node,
      await bin("oxlint"),
      ...others,
    ]);
    codes.push(code);
  }
  if (tsa.length > 0) {
    codes.push(await lintTsa(tsa));
  }
  return codes.find((code) => code !== 0) ?? 0;
};

const copyPackages = async (packed: string, directory: string): Promise<void> => {
  const files = await readdir(packed);
  await Promise.all(
    files.map(async (file) => {
      if (!file.endsWith(".vsix") || !(await lstat(join(packed, file))).isFile()) {
        throw new Error(file);
      }
    }),
  );
  await Promise.all(files.map((file) => copyFile(join(packed, file), join(directory, file))));
};

const packaging: Task = async (args) => {
  const directory = workspacePackage();
  const packed = await realpath(await mkdtemp(join(tmpdir(), "tsa-sandbox-")));
  try {
    const code = await run(
      {
        executables: [node],
        writes: [{ path: packed, suffix: "(/.*)?" }],
      },
      [
        node,
        await bin("@vscode/vsce", "vsce", directory),
        "package",
        "--no-dependencies",
        "--allow-missing-repository",
        "--out",
        packed,
        ...args,
      ],
      directory,
    );
    if (code !== 0) {
      return code;
    }
    await copyPackages(packed, directory);
    return 0;
  } finally {
    await rm(packed, { recursive: true });
  }
};

const test: Task = async (args) => {
  const nested = await nestedSandbox();
  return run(
    {
      children: true,
      executables: [esbuild(), node, tsc(root), ...nested.executables],
      libraries: await addons("oxfmt", "rolldown"),
      path: [dirname(node), ...(nested.path ?? [])],
      temporary: true,
      writes: [{ path: "/dev/null" }],
    },
    [node, await bin("vitest"), "run", "--no-cache", "--no-fsModuleCache", ...args],
  );
};

const typecheck: Task = async (args) => {
  const compiler = tsc(root);
  const nested = await nestedSandbox();
  return run(
    {
      children: true,
      executables: [compiler, node, ...nested.executables],
      path: [dirname(node), ...(nested.path ?? [])],
      temporary: nested.temporary,
    },
    [compiler, "-p", ".", "--runExternalCode", ...args],
  );
};

const vscodeVersion = "1.151.1";

const vscode: Task = async (args) => {
  const cachePath = join(root, ".vscode-test");
  const executable = await downloadAndUnzipVSCode({ cachePath, version: vscodeVersion });
  const system = vscodeSystem(executable);
  return run(
    {
      ...system.policy,
      children: true,
      executables: [node, cachePath],
      libraries: [...(system.policy.libraries ?? []), ...(await addons("rolldown"))],
      path: [dirname(node)],
      sockets: true,
      temporary: true,
      writes: [{ path: "/dev/null" }],
    },
    [node, "test/vscode/run.ts", executable, ...system.arguments, ...args],
  );
};

export const tasks: ReadonlyMap<string, Task> = new Map([
  ["build", build],
  ["bundle", bundle],
  ["cargo", cargo],
  ["format", format],
  ["generate", generate],
  ["lint", lint],
  ["notices", notices],
  ["package", packaging],
  ["test", test],
  ["typecheck", typecheck],
  ["vscode", vscode],
]);
