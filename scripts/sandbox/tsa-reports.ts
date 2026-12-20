import type { Mapping } from "@misskey-dev/tsa-translator";
import type { Translated } from "../translations.ts";

interface Span {
  readonly length: number;
  readonly offset: number;
}

export interface Finding {
  readonly code: string;
  readonly filename: string;
  readonly labels: readonly { readonly span: Span }[];
  readonly message: string;
  readonly severity: string;
}

interface Generated {
  readonly bytes: Buffer;
  readonly runs: readonly Mapping[];
  readonly translated: Translated;
}

export interface Report {
  readonly error: boolean;
  readonly message: string;
  readonly offset: number;
  readonly translated: Translated;
}

export const generatedSuffix = ".ts";

const severities: Readonly<Record<string, string>> = {
  advice: "Advice",
  error: "Error",
  warning: "Warning",
};

export const diagnosed = (translated: Translated): readonly Report[] =>
  translated.diagnostics.map((diagnostic) => ({
    error: true,
    message: `${diagnostic.message} [${severities.error}/tsa(${diagnostic.code})]`,
    offset: diagnostic.start,
    translated,
  }));

const joins = (left: Mapping, right: Mapping): boolean =>
  left.generated + left.generatedLength === right.generated &&
  left.source + left.sourceLength === right.source;

const verbatimRuns = (mappings: readonly Mapping[]): readonly Mapping[] =>
  mappings
    .filter((mapping) => mapping.verbatim && !mapping.quoted)
    .reduce<Mapping[]>((runs, mapping) => {
      const previous = runs.pop();
      if (previous === undefined) {
        runs.push(mapping);
      } else if (joins(previous, mapping)) {
        runs.push({
          ...previous,
          generatedLength: previous.generatedLength + mapping.generatedLength,
          sourceLength: previous.sourceLength + mapping.sourceLength,
        });
      } else {
        runs.push(previous, mapping);
      }
      return runs;
    }, []);

const utf16Offset = (bytes: Buffer, offset: number): number =>
  bytes.subarray(0, offset).toString("utf8").length;

const located = (generated: Generated, finding: Finding): Report | undefined => {
  const [label] = finding.labels;
  if (label === undefined) {
    return undefined;
  }
  const spanStart = utf16Offset(generated.bytes, label.span.offset);
  const spanEnd = utf16Offset(generated.bytes, label.span.offset + label.span.length);
  const verbatim = generated.runs.find(
    (run) => run.generated <= spanStart && spanEnd <= run.generated + run.generatedLength,
  );
  if (verbatim === undefined) {
    return undefined;
  }
  return {
    error: finding.severity === "error",
    message: `${finding.message} [${severities[finding.severity]}/${finding.code}]`,
    offset: verbatim.source + spanStart - verbatim.generated,
    translated: generated.translated,
  };
};

export const reportsFrom = (
  translations: readonly Translated[],
  findings: readonly Finding[],
): readonly Report[] => {
  const generated = new Map(
    translations.map((translated): readonly [string, Generated] => [
      `${translated.file}${generatedSuffix}`,
      {
        bytes: Buffer.from(translated.code),
        runs: verbatimRuns(translated.mappings),
        translated,
      },
    ]),
  );
  return findings.flatMap((finding) => {
    const file = generated.get(finding.filename);
    if (file === undefined) {
      throw new Error(finding.filename);
    }
    return located(file, finding) ?? [];
  });
};

const position = (source: string, offset: number): string => {
  const lines = source.slice(0, offset).split("\n");
  const last = lines.at(-1) ?? "";
  return `${lines.length}:${last.length + 1}`;
};

export const rendered = (reports: readonly Report[]): readonly string[] =>
  reports
    .toSorted(
      (left, right) =>
        left.translated.file.localeCompare(right.translated.file) || left.offset - right.offset,
    )
    .map(
      (report) =>
        `${report.translated.file}:${position(report.translated.source, report.offset)}: ${report.message}`,
    );
