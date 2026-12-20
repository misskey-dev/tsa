import {
  type Finding,
  type Report,
  diagnosed,
  generatedSuffix,
  rendered,
  reportsFrom,
} from "./tsa-reports.ts";
import { addons, bin, node, root } from "./tools.ts";
import { copyFile, mkdir, mkdtemp, realpath, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { Translated } from "../translations.ts";
import { sandboxed } from "./run.ts";
import { text } from "node:stream/consumers";
import { tmpdir } from "node:os";

const config = ".oxlintrc.json";

const writeGenerated = async (directory: string, translated: Translated): Promise<void> => {
  const path = join(directory, `${translated.file}${generatedSuffix}`);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, translated.code);
};

const lintedIn = async (
  directory: string,
  translations: readonly Translated[],
): Promise<readonly Report[]> => {
  await Promise.all([
    copyFile(join(root, config), join(directory, config)),
    ...translations.map((translated) => writeGenerated(directory, translated)),
  ]);
  const [code, output] = await sandboxed(
    {
      executables: [node],
      libraries: await addons("oxlint"),
      reads: [directory],
    },
    [
      node,
      await bin("oxlint"),
      "--format",
      "json",
      ...translations.map((translated) => `${translated.file}${generatedSuffix}`),
    ],
    text,
    { directory },
  );
  if (code !== 0 && code !== 1) {
    throw new Error(String(code));
  }
  return reportsFrom(
    translations,
    (JSON.parse(output) as { readonly diagnostics: readonly Finding[] }).diagnostics,
  );
};

const linted = async (translations: readonly Translated[]): Promise<readonly Report[]> => {
  if (translations.length === 0) {
    return [];
  }
  const directory = await realpath(await mkdtemp(join(tmpdir(), "tsa-sandbox-")));
  try {
    return await lintedIn(directory, translations);
  } finally {
    await rm(directory, { recursive: true });
  }
};

const printed = (reports: readonly Report[]): number => {
  for (const line of rendered(reports)) {
    process.stdout.write(`${line}\n`);
  }
  if (reports.some((report) => report.error)) {
    return 1;
  }
  return 0;
};

const reported = async (translations: readonly Translated[]): Promise<number> =>
  printed([
    ...translations.flatMap(diagnosed),
    ...(await linted(translations.filter((translated) => translated.diagnostics.length === 0))),
  ]);

export const lintTsa = async (files: readonly string[]): Promise<number> => {
  const [code, output] = await sandboxed(
    { executables: [node] },
    [
      node,
      "--permission",
      `--allow-fs-read=${root}`,
      join(root, "scripts", "translations.ts"),
      ...files,
    ],
    text,
  );
  if (code !== 0) {
    return code;
  }
  return reported(JSON.parse(output) as readonly Translated[]);
};
