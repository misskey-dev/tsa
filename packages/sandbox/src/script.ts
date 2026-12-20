import type { ChildProcess } from "node:child_process";
import { packageDirectories } from "./packages.ts";
import { sandbox } from "./sandbox.ts";

export { packageDirectories } from "./packages.ts";

const node = process.execPath;

export interface StartedScript {
  readonly child: ChildProcess;
  readonly closed: Promise<number>;
}

export const startScriptInSandbox = async (
  reads: readonly string[],
  script: string,
  args: readonly string[] = [],
): Promise<StartedScript> => {
  const started = Promise.withResolvers<ChildProcess>();
  const closed = sandbox(
    { executables: [node], reads },
    [node, "--permission", ...reads.map((path) => `--allow-fs-read=${path}`), script, ...args],
    (child) => {
      started.resolve(child);
    },
    { required: false, stdio: ["pipe", "pipe", "pipe"] },
  ).then(([code]) => code);
  closed.catch((error: unknown) => {
    started.reject(error);
  });
  return { child: await started.promise, closed };
};

export const runScriptInSandbox = async (
  caller: string,
  script: string,
  args: readonly string[] = [],
): Promise<number> => {
  const { child, closed } = await startScriptInSandbox(
    await packageDirectories(caller),
    script,
    args,
  );
  process.stdin.pipe(child.stdin!);
  child.stdout!.pipe(process.stdout);
  child.stderr!.pipe(process.stderr);
  child.once("close", () => process.stdin.destroy());
  return closed;
};
