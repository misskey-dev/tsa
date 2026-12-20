import { type SearchField, type SearchLang, searchCode } from "@misskey-dev/tsa-translator";
import { errorDiagnostic } from "@misskey-dev/tsa-translator/diagnostics";

export interface Failure {
  readonly field: SearchField;
  readonly start: number;
  readonly end: number;
  readonly message: string;
}

export interface Translations {
  readonly codes: ReadonlyMap<SearchLang, string>;
  readonly failures: readonly Failure[];
}

const searchLangs: readonly SearchLang[] = ["ts", "tsx"];

export const translations = (
  pattern: string,
  replacement: string | null,
  needed: ReadonlySet<SearchLang>,
): Translations => {
  const codes = new Map<SearchLang, string>();
  const failures = new Map<string, Failure>();
  for (const lang of searchLangs.filter((each) => needed.has(each))) {
    const result = searchCode(pattern, replacement ?? undefined, { lang });
    for (const { argument, end, field, kind, start } of result.failures) {
      const { message } = errorDiagnostic(kind, { end, start }, argument);
      failures.set(`${field}:${start}:${end}:${message}`, { end, field, message, start });
    }
    if (!result.failures.some(({ field }) => field === "pattern")) {
      codes.set(lang, result.code);
    }
  }
  return { codes, failures: [...failures.values()] };
};
