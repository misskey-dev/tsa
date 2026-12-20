import * as vscode from "vscode";
import { type IconTheme, type Languages, iconTheme } from "./file-icons.ts";

interface Contribution {
  readonly id?: unknown;
  readonly path?: unknown;
  readonly extensions?: unknown;
  readonly filenames?: unknown;
}

const contributions = (extension: vscode.Extension<unknown>, point: string): Contribution[] => {
  const json: { readonly contributes?: Readonly<Record<string, unknown>> } = extension.packageJSON;
  const listed = json.contributes?.[point];
  if (Array.isArray(listed)) {
    return listed.filter((each): each is Contribution => typeof each === "object" && each !== null);
  }
  return [];
};

const names = (value: unknown): string[] => {
  if (Array.isArray(value)) {
    return value.filter((each): each is string => typeof each === "string");
  }
  return [];
};

const languages = (): Languages => {
  const extensions = new Map<string, string>();
  const filenames = new Map<string, string>();
  for (const extension of vscode.extensions.all) {
    for (const { extensions: suffixes, filenames: files, id } of contributions(
      extension,
      "languages",
    )) {
      if (typeof id === "string") {
        for (const suffix of names(suffixes)) {
          extensions.set(suffix.toLowerCase(), id);
        }
        for (const file of names(files)) {
          filenames.set(file.toLowerCase(), id);
        }
      }
    }
  }
  return { extensions: Object.fromEntries(extensions), filenames: Object.fromEntries(filenames) };
};

export const languageSuffixes = (language: string): readonly string[] =>
  vscode.extensions.all.flatMap((extension) =>
    contributions(extension, "languages").flatMap(({ extensions: suffixes, id }) => {
      if (id === language) {
        return names(suffixes);
      }
      return [];
    }),
  );

export const activeIconTheme = async (webview: vscode.Webview): Promise<IconTheme | undefined> => {
  const id = vscode.workspace.getConfiguration("workbench").get<string | null>("iconTheme");
  const [owner] = vscode.extensions.all.flatMap((extension) =>
    contributions(extension, "iconThemes").flatMap(({ id: contributed, path }) => {
      if (contributed === id && typeof path === "string") {
        return [vscode.Uri.joinPath(extension.extensionUri, path)];
      }
      return [];
    }),
  );
  if (owner === undefined) {
    return undefined;
  }
  const directory = vscode.Uri.joinPath(owner, "..");
  const { kind } = vscode.window.activeColorTheme;
  const document: unknown = JSON.parse(
    new TextDecoder().decode(await vscode.workspace.fs.readFile(owner)),
  );
  return iconTheme(
    document,
    {
      highContrast:
        kind === vscode.ColorThemeKind.HighContrast ||
        kind === vscode.ColorThemeKind.HighContrastLight,
      light:
        kind === vscode.ColorThemeKind.Light || kind === vscode.ColorThemeKind.HighContrastLight,
    },
    languages(),
    (path) => webview.asWebviewUri(vscode.Uri.joinPath(directory, path)).toString(),
  );
};

export const iconThemeRoots = (): vscode.Uri[] =>
  vscode.extensions.all
    .filter((extension) => contributions(extension, "iconThemes").length > 0)
    .map(({ extensionUri }) => extensionUri);
