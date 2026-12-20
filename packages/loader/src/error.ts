import { diagnosticSource } from "@misskey-dev/tsa-translator/diagnostics";

export interface LoadDiagnostic {
  readonly code: number;
  readonly message: string;
  readonly line: number;
  readonly column: number;
}

export class NotTranslatable extends Error {
  readonly path: string;
  readonly diagnostics: readonly LoadDiagnostic[];

  constructor(path: string, diagnostics: readonly LoadDiagnostic[]) {
    super(
      [
        `'${path}' cannot be translated.`,
        ...diagnostics.map(
          (diagnostic) =>
            `${path}(${diagnostic.line},${diagnostic.column}): error ${diagnosticSource}${diagnostic.code}: ${diagnostic.message}`,
        ),
      ].join("\n"),
    );
    this.name = "NotTranslatable";
    this.path = path;
    this.diagnostics = diagnostics;
  }
}
