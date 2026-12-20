import { dirname, join } from "node:path";
import { readFile, realpath } from "node:fs/promises";
import { findPackageJSON } from "node:module";

interface Manifest {
  readonly dependencies?: Readonly<Record<string, string>>;
  readonly peerDependencies?: Readonly<Record<string, string>>;
}

export const packageDirectories = async (
  start: string,
  base?: string,
): Promise<readonly string[]> => {
  const paths = new Set<string>();
  const visited = new Set<string>();
  const visit = async (specifier: string, parent?: string): Promise<void> => {
    const manifest = findPackageJSON(specifier, parent);
    if (manifest === undefined) {
      throw new Error(specifier);
    }
    const directory = dirname(manifest);
    const real = await realpath(directory);
    paths.add(directory).add(real);
    if (visited.has(real)) {
      return;
    }
    visited.add(real);
    const realManifest = join(real, "package.json");
    const { dependencies = {}, peerDependencies = {} }: Manifest = JSON.parse(
      await readFile(realManifest, "utf8"),
    );
    await Promise.all(
      [...Object.keys(dependencies), ...Object.keys(peerDependencies)].map((name) =>
        visit(name, realManifest),
      ),
    );
  };
  await visit(start, base);
  return [...paths];
};
