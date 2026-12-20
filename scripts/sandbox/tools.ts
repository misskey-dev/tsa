import { basename, dirname, join } from "node:path";
import { createRequire, findPackageJSON } from "node:module";
import { readFile } from "node:fs/promises";

export const root = dirname(dirname(import.meta.dirname));

export const node = process.execPath;

const executableSuffixes: Partial<Record<NodeJS.Platform, string>> = { win32: ".exe" };

const esbuildPaths: Partial<Record<NodeJS.Platform, string>> = { win32: "esbuild.exe" };

export const tsc = (directory: string): string => {
  const typescript = createRequire(
    createRequire(join(directory, "package.json")).resolve("@typescript/native/package.json"),
  );
  return join(
    dirname(
      typescript.resolve(`@typescript/typescript-${process.platform}-${process.arch}/package.json`),
    ),
    `lib/tsc${executableSuffixes[process.platform] ?? ""}`,
  );
};

export const esbuild = (): string =>
  createRequire(import.meta.resolve("esbuild/package.json")).resolve(
    `@esbuild/${process.platform}-${process.arch}/${esbuildPaths[process.platform] ?? "bin/esbuild"}`,
  );

const binTable = (
  name: string,
  commands: string | Readonly<Record<string, string>>,
): Readonly<Record<string, string>> => {
  if (typeof commands === "string") {
    return { [basename(name)]: commands };
  }
  return commands;
};

export const bin = async (name: string, command = name, directory = root): Promise<string> => {
  const manifest = createRequire(join(directory, "package.json")).resolve(`${name}/package.json`);
  const { bin: commands }: { bin: string | Readonly<Record<string, string>> } = JSON.parse(
    await readFile(manifest, "utf8"),
  );
  const table = binTable(name, commands);
  return join(dirname(manifest), table[command]!);
};

const optionalManifest = (dependency: string, manifest: string): string | undefined => {
  try {
    return findPackageJSON(dependency, manifest);
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ERR_MODULE_NOT_FOUND") {
      return undefined;
    }
    throw error;
  }
};

const addon = async (path: string): Promise<string | undefined> => {
  const {
    cpu,
    main,
    os,
  }: {
    readonly cpu?: readonly string[];
    readonly main?: string;
    readonly os?: readonly string[];
  } = JSON.parse(await readFile(path, "utf8"));
  if (os?.includes(process.platform) && cpu?.includes(process.arch) && main?.endsWith(".node")) {
    return join(dirname(path), main);
  }
  return undefined;
};

const packageAddons = async (name: string): Promise<readonly string[]> => {
  const manifest = createRequire(join(root, "package.json")).resolve(`${name}/package.json`);
  const {
    optionalDependencies = {},
  }: { readonly optionalDependencies?: Readonly<Record<string, string>> } = JSON.parse(
    await readFile(manifest, "utf8"),
  );
  const files = await Promise.all(
    Object.keys(optionalDependencies).map((dependency) => {
      const path = optionalManifest(dependency, manifest);
      if (path === undefined) {
        return undefined;
      }
      return addon(path);
    }),
  );
  return files.filter((file) => file !== undefined);
};

export const addons = async (...names: readonly string[]): Promise<readonly string[]> =>
  (await Promise.all(names.map((name) => packageAddons(name)))).flat();
