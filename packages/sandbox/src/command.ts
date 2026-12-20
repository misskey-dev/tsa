import { access, constants } from "node:fs/promises";
import { delimiter, join, sep } from "node:path";
import { once } from "node:events";
import { spawn } from "node:child_process";
import { text } from "node:stream/consumers";

const isExecutable = (file: string): Promise<boolean> =>
  access(file, constants.X_OK).then(
    () => true,
    () => false,
  );

export const searchPath = async (name: string): Promise<string | undefined> => {
  if (name.includes("/") || name.includes(sep)) {
    return name;
  }
  const files = (process.env.PATH ?? "")
    .split(delimiter)
    .filter((entry) => entry !== "")
    .map((directory) => join(directory, name));
  const executable = await Promise.all(files.map((file) => isExecutable(file)));
  return files[executable.indexOf(true)];
};

export const which = async (name: string): Promise<string> => {
  const file = await searchPath(name);
  if (file === undefined) {
    throw new Error(name);
  }
  return file;
};

export const output = async (
  file: string,
  args: readonly string[],
  directory?: string,
): Promise<string> => {
  const child = spawn(file, args, { cwd: directory, stdio: ["pipe", "pipe", "inherit"] });
  child.stdin.end();
  const [result, [code]] = await Promise.all([text(child.stdout), once(child, "exit")]);
  if (code !== 0) {
    throw new Error(result);
  }
  return result;
};
