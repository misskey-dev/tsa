import { type Mapping, derive } from "@misskey-dev/tsa-translator";
import { type TsaDiagnostic, diagnose } from "@misskey-dev/tsa-translator/diagnostics";
import { argv, stdout } from "node:process";
import { readFile } from "node:fs/promises";

export interface Translated {
  readonly code: string;
  readonly diagnostics: readonly TsaDiagnostic[];
  readonly file: string;
  readonly mappings: readonly Mapping[];
  readonly source: string;
}

export const translated = (file: string, source: string): Translated => {
  const derived = derive(source, { check: true });
  return {
    code: derived.code,
    diagnostics: diagnose(source, derived),
    file,
    mappings: derived.mappings,
    source,
  };
};

const translatedFile = async (file: string): Promise<Translated> =>
  translated(file, await readFile(file, "utf8"));

const [, , ...files] = argv;

if (import.meta.main) {
  stdout.write(JSON.stringify(await Promise.all(files.map(translatedFile))));
}
