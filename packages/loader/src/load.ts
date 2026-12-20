import { NotTranslatable } from "./error.ts";
import { derive } from "@misskey-dev/tsa-translator";
import { diagnose } from "@misskey-dev/tsa-translator/diagnostics";

const lineBreak = /\r\n?|[\n\u2028\u2029]/gu;

const position = (source: string, offset: number): { line: number; column: number } => {
  let line = 1;
  let start = 0;
  for (const match of source.slice(0, offset).matchAll(lineBreak)) {
    line++;
    start = match.index + match[0].length;
  }
  return { column: offset - start + 1, line };
};

export const translateFile = (source: string, path: string): string => {
  const derived = derive(source, { check: false });
  const diagnostics = diagnose(source, derived);
  if (diagnostics.length > 0) {
    throw new NotTranslatable(
      path,
      diagnostics.map((diagnostic) => {
        const { line, column } = position(source, diagnostic.start);
        return { code: diagnostic.code, column, line, message: diagnostic.message };
      }),
    );
  }
  return derived.code;
};
