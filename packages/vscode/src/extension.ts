import * as vscode from "vscode";
import { createRequire, findPackageJSON } from "node:module";
import { hunks, within } from "./hunks.ts";
import type { ExtensionAPI } from "@typescript/native/vscode";
import { Readable } from "node:stream";
import { dirname } from "node:path";
import { once } from "node:events";
import { pipeline } from "node:stream/promises";
import { readFile } from "node:fs/promises";
import { registerSearchView } from "./search.ts";
import { spawn } from "node:child_process";
import { text } from "node:stream/consumers";

const formatter = "@misskey-dev/tsa-prettier-plugin";

interface Prettier {
  readonly resolveConfig: (
    file: string,
    options: { readonly editorconfig: boolean; readonly useCache: boolean },
  ) => Promise<Readonly<Record<string, unknown>> | null>;
}

interface Manifest {
  readonly tsa: { readonly formatter: { readonly exec: readonly [string, ...string[]] } };
}

const prettierOptions = (file: string): Promise<Readonly<Record<string, unknown>> | null> => {
  const prettier: Prettier = createRequire(file)("prettier");
  return prettier.resolveConfig(file, { editorconfig: true, useCache: false });
};

const formattedText = async (
  source: string,
  file: string,
  token: vscode.CancellationToken,
): Promise<string> => {
  const manifest = findPackageJSON(formatter, file);
  if (manifest === undefined) {
    throw new Error(formatter);
  }
  const {
    tsa: {
      formatter: {
        exec: [command, ...args],
      },
    },
  }: Manifest = JSON.parse(await readFile(manifest, "utf8"));
  const options = (await prettierOptions(file)) ?? {};
  const child = spawn(command, [...args, JSON.stringify(options)], {
    cwd: dirname(manifest),
    stdio: ["pipe", "pipe", "pipe"],
  });
  const subscription = token.onCancellationRequested(() => child.kill());
  try {
    const [, output, errors, [code]] = await Promise.all([
      pipeline(Readable.from([source]), child.stdin),
      text(child.stdout),
      text(child.stderr),
      once(child, "close"),
    ]);
    if (code !== 0) {
      throw new Error(errors);
    }
    return output;
  } finally {
    subscription.dispose();
  }
};

const formattedDocument = async (
  document: vscode.TextDocument,
  token: vscode.CancellationToken,
): Promise<{ readonly formatted: string; readonly source: string }> => {
  const source = document.getText();
  try {
    return { formatted: await formattedText(source, document.uri.fsPath, token), source };
  } catch (error) {
    if (!token.isCancellationRequested) {
      throw error;
    }
    return { formatted: source, source };
  }
};

const rangeFormattingEdits = async (
  document: vscode.TextDocument,
  range: vscode.Range,
  _options: vscode.FormattingOptions,
  token: vscode.CancellationToken,
): Promise<vscode.TextEdit[]> => {
  const { formatted, source } = await formattedDocument(document, token);
  if (token.isCancellationRequested || formatted === source) {
    return [];
  }
  const selected = within(
    hunks(source, formatted),
    document.offsetAt(range.start),
    document.offsetAt(range.end),
  );
  return selected.map(({ end, start, text: replacement }) =>
    vscode.TextEdit.replace(
      new vscode.Range(document.positionAt(start), document.positionAt(end)),
      replacement,
    ),
  );
};

const formattingEdits = async (
  document: vscode.TextDocument,
  _options: vscode.FormattingOptions,
  token: vscode.CancellationToken,
): Promise<vscode.TextEdit[]> => {
  const { formatted, source } = await formattedDocument(document, token);
  if (token.isCancellationRequested || formatted === source) {
    return [];
  }
  return [
    vscode.TextEdit.replace(
      new vscode.Range(document.positionAt(0), document.positionAt(source.length)),
      formatted,
    ),
  ];
};

export const activate = async (context: vscode.ExtensionContext): Promise<void> => {
  registerSearchView(context);
  context.subscriptions.push(
    vscode.languages.registerDocumentFormattingEditProvider(
      { language: "tsa", scheme: "file" },
      { provideDocumentFormattingEdits: formattingEdits },
    ),
    vscode.languages.registerDocumentRangeFormattingEditProvider(
      { language: "tsa", scheme: "file" },
      { provideDocumentRangeFormattingEdits: rangeFormattingEdits },
    ),
  );
  const typescript = vscode.extensions.getExtension<ExtensionAPI | undefined>(
    "TypeScriptTeam.native-preview",
  );
  if (typescript === undefined) {
    return;
  }
  const api = await typescript.activate();
  if (typeof api?.registerContentMappers !== "function") {
    void vscode.window.showWarningMessage(
      vscode.l10n.t(
        "'{0}' is too old to check .tsa files. Update it.",
        typescript.packageJSON.displayName,
      ),
    );
    return;
  }
  context.subscriptions.push(
    api.registerContentMappers(context.extension.id, [{ extensions: [".tsa"] }]),
  );
};
