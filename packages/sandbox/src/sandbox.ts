import { type ChildProcess, spawn } from "node:child_process";
import type { Policy, Sandbox } from "./policy.ts";
import { delimiter, dirname, join } from "node:path";
import { mkdtemp, realpath, rm } from "node:fs/promises";
import { darwin } from "./darwin.ts";
import { linux } from "./linux.ts";
import { once } from "node:events";
import { tmpdir } from "node:os";
import { which } from "./command.ts";

export { output, searchPath, which } from "./command.ts";
export type { Policy, Service, Write } from "./policy.ts";

const sandboxes: Partial<
  Record<
    NodeJS.Platform,
    (
      policy: Policy,
      command: readonly string[],
      descriptor: number,
    ) => Sandbox | undefined | Promise<Sandbox | undefined>
  >
> = { darwin, linux };

const confine = async (
  policy: Policy,
  command: readonly string[],
  descriptor: number,
  required: boolean,
): Promise<Sandbox> => {
  const box = await sandboxes[process.platform]?.(policy, command, descriptor);
  if (box !== undefined) {
    return box;
  }
  if (required) {
    throw new Error(process.platform);
  }
  return { argv: command };
};

const temporaryDirectory = async (temporary?: boolean): Promise<string | undefined> => {
  if (!temporary) {
    return undefined;
  }
  return realpath(await mkdtemp(join(tmpdir(), "tsa-sandbox-")));
};

const withTemporary = (policy: Policy, temporary: string | undefined): Policy => {
  if (temporary === undefined) {
    return policy;
  }
  return { ...policy, writes: [...(policy.writes ?? []), { path: temporary, suffix: "(/.*)?" }] };
};

const temporaryEnvironment = (temporary: string | undefined): Readonly<Record<string, string>> => {
  if (temporary === undefined) {
    return {};
  }
  return { HOME: temporary, TMPDIR: temporary, XDG_RUNTIME_DIR: temporary };
};

export const sandbox = async <T>(
  policy: Policy,
  command: readonly string[],
  use: (child: ChildProcess) => T | Promise<T>,
  {
    directory,
    required = true,
    stdio = ["ignore", "pipe", "pipe"],
  }: {
    readonly directory?: string;
    readonly required?: boolean;
    readonly stdio?: readonly ("ignore" | "pipe")[];
  } = {},
): Promise<readonly [code: number, result: T]> => {
  const temporary = await temporaryDirectory(policy.temporary);
  try {
    const {
      argv,
      environment,
      files = [],
    } = await confine(withTemporary(policy, temporary), command, stdio.length, required);
    const [file, ...args] = argv;
    const child = spawn(await which(file!), args, {
      cwd: directory,
      env: {
        ...process.env,
        ...temporaryEnvironment(temporary),
        ...policy.environment,
        ...environment,
        PATH: (policy.path ?? [dirname(process.execPath)]).join(delimiter),
      },
      stdio: [...stdio, ...files.map((handle) => handle.fd)],
    });
    await Promise.all(files.map((handle) => handle.close()));
    const [result, [code]] = await Promise.all([use(child), once(child, "close")]);
    return [code ?? 1, result];
  } finally {
    if (temporary !== undefined) {
      await rm(temporary, { recursive: true });
    }
  }
};
