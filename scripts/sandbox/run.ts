import { type Policy, output, sandbox } from "@misskey-dev/tsa-sandbox";
import {
  copyFile,
  lstat,
  mkdir,
  mkdtemp,
  readFile,
  realpath,
  rm,
  writeFile,
} from "node:fs/promises";
import { dirname, join } from "node:path";
import type { Readable } from "node:stream";
import { root } from "./tools.ts";
import { tmpdir } from "node:os";

export const projectFiles = async (): Promise<readonly string[]> => {
  const files = await output(
    "git",
    ["ls-files", "--cached", "--exclude-standard", "--others", "-z"],
    root,
  );
  return files.split("\0").filter((file) => file !== "");
};

const inputStdio = (input: Uint8Array | undefined): "ignore" | "pipe" => {
  if (input === undefined) {
    return "ignore";
  }
  return "pipe";
};

const sandboxRequired = (): boolean => {
  const value = process.env.TSA_SANDBOX;
  if (value === undefined) {
    return true;
  }
  if (value === "optional") {
    return false;
  }
  throw new Error("TSA_SANDBOX");
};

export const sandboxed = <T>(
  policy: Policy,
  command: readonly string[],
  consume: (stdout: Readable) => T | Promise<T>,
  { directory = root, input }: { readonly directory?: string; readonly input?: Uint8Array } = {},
): Promise<readonly [code: number, result: T]> =>
  sandbox<T>(
    { ...policy, reads: [root, ...(policy.reads ?? [])] },
    command,
    (child) => {
      child.stdin?.end(input);
      child.stderr!.pipe(process.stderr);
      return consume(child.stdout!);
    },
    { directory, required: sandboxRequired(), stdio: [inputStdio(input), "pipe", "pipe"] },
  );

export const run = async (
  policy: Policy,
  command: readonly string[],
  directory?: string,
): Promise<number> => {
  const [code] = await sandboxed(
    policy,
    command,
    (stdout) => {
      stdout.pipe(process.stdout);
    },
    { directory },
  );
  return code;
};

export const workspacePackage = (): string => {
  const directory = process.cwd();
  if (dirname(directory) !== join(root, "packages")) {
    throw new Error(directory);
  }
  return directory;
};

const copyProject = async (
  files: readonly string[],
  directory: string,
): Promise<ReadonlyMap<string, Buffer>> =>
  new Map(
    await Promise.all(
      files.map(async (file): Promise<readonly [string, Buffer]> => {
        if (!(await lstat(join(root, file))).isFile()) {
          throw new Error(file);
        }
        await mkdir(dirname(join(directory, file)), { recursive: true });
        await copyFile(join(root, file), join(directory, file));
        return [file, await readFile(join(directory, file))];
      }),
    ),
  );

const writeBack = async (
  copied: ReadonlyMap<string, Buffer>,
  directory: string,
): Promise<readonly string[]> => {
  const changed = await Promise.all(
    [...copied].map(async ([file, before]) => {
      const after = await readFile(join(directory, file));
      if (after.equals(before)) {
        return;
      }
      if (!(await readFile(join(root, file))).equals(before)) {
        throw new Error(file);
      }
      await writeFile(join(root, file), after);
      return file;
    }),
  );
  return changed.filter((file) => file !== undefined);
};

export const runOnCopy = async (
  policy: Policy,
  command: readonly string[],
): Promise<readonly [code: number, changed: readonly string[]]> => {
  const files = await projectFiles();
  const directory = await realpath(await mkdtemp(join(tmpdir(), "tsa-sandbox-")));
  try {
    const copied = await copyProject(files, directory);
    const code = await run(
      {
        ...policy,
        reads: [...(policy.reads ?? []), directory],
        writes: [...(policy.writes ?? []), { path: directory, suffix: "(/.*)?" }],
      },
      command,
      directory,
    );
    return [code, await writeBack(copied, directory)];
  } finally {
    await rm(directory, { recursive: true });
  }
};
