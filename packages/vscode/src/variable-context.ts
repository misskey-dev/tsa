import * as path from "node:path";
import * as vscode from "vscode";
import type { VariableContext, VariableMessages } from "./variables.ts";
import { homedir } from "node:os";

const historyLimit = 200;

const resourceSchemes: ReadonlySet<string> = new Set(["file", "vscode-remote", "vscode-userdata"]);

const tabResource = (tab: vscode.Tab | undefined): vscode.Uri | undefined => {
  const input: unknown = tab?.input;
  if (
    input instanceof vscode.TabInputText ||
    input instanceof vscode.TabInputCustom ||
    input instanceof vscode.TabInputNotebook
  ) {
    return input.uri;
  }
  return undefined;
};

const primaryResource = (tab: vscode.Tab | undefined): vscode.Uri | undefined => {
  const input: unknown = tab?.input;
  if (input instanceof vscode.TabInputTextDiff || input instanceof vscode.TabInputNotebookDiff) {
    return input.modified;
  }
  return tabResource(tab);
};

const messages = (): VariableMessages => ({
  columnNumber: vscode.l10n.t(
    "Variable {0} can not be resolved. Make sure to have a column selected in the active editor.",
    "{0}",
  ),
  config: vscode.l10n.t(
    "Variable {0} can not be resolved because no settings name is given.",
    "{0}",
  ),
  configMissing: vscode.l10n.t(
    "Variable {0} can not be resolved because setting '{1}' not found.",
    "{0}",
    "{1}",
  ),
  configStructured: vscode.l10n.t(
    "Variable {0} can not be resolved because '{1}' is a structured value.",
    "{0}",
    "{1}",
  ),
  editor: vscode.l10n.t("Variable {0} can not be resolved. Please open an editor.", "{0}"),
  environment: vscode.l10n.t(
    "Variable {0} can not be resolved because no environment variable name is given.",
    "{0}",
  ),
  extension: vscode.l10n.t(
    "Variable {0} can not be resolved because no extension name is given.",
    "{0}",
  ),
  extensionMissing: vscode.l10n.t(
    "Variable {0} can not be resolved because the extension {1} is not installed.",
    "{0}",
    "{1}",
  ),
  fileFolder: vscode.l10n.t("Variable {0}: can not find workspace folder of '{1}'.", "{0}", "{1}"),
  folder: vscode.l10n.t("Variable {0} can not be resolved. Please open a folder.", "{0}"),
  folderMissing: vscode.l10n.t(
    "Variable {0} can not be resolved. No such folder '{1}'.",
    "{0}",
    "{1}",
  ),
  folders: vscode.l10n.t(
    "Variable {0} can not be resolved in a multi folder workspace. Scope this variable using ':' and a workspace folder name.",
    "{0}",
  ),
  lineNumber: vscode.l10n.t(
    "Variable {0} can not be resolved. Make sure to have a line selected in the active editor.",
    "{0}",
  ),
  selectedText: vscode.l10n.t(
    "Variable {0} can not be resolved. Make sure to have some text selected in the active editor.",
    "{0}",
  ),
  userHome: vscode.l10n.t("Variable {0} can not be resolved. UserHome path is not defined", "{0}"),
});

const environment = (): Readonly<Record<string, string | undefined>> => {
  if (process.platform !== "win32") {
    return process.env;
  }
  return Object.fromEntries(
    Object.entries(process.env).map(([key, value]) => [key.toLowerCase(), value]),
  );
};

export class EditorHistory implements vscode.Disposable {
  readonly #entries: vscode.Uri[] = [];
  readonly #subscriptions: vscode.Disposable;

  constructor() {
    this.#visit();
    this.#subscriptions = vscode.Disposable.from(
      vscode.window.tabGroups.onDidChangeTabs(() => {
        this.#visit();
      }),
      vscode.window.tabGroups.onDidChangeTabGroups(() => {
        this.#visit();
      }),
    );
  }

  dispose(): void {
    this.#subscriptions.dispose();
  }

  root(): vscode.Uri | undefined {
    const folders = vscode.workspace.workspaceFolders ?? [];
    const [first] = folders;
    if (first === undefined || folders.length === 1) {
      return first?.uri;
    }
    for (const entry of this.#entries) {
      const folder = vscode.workspace.getWorkspaceFolder(entry);
      if (folder !== undefined) {
        return folder.uri;
      }
    }
    return first.uri;
  }

  #visit(): void {
    const resource = tabResource(vscode.window.tabGroups.activeTabGroup.activeTab);
    if (resource === undefined || !resourceSchemes.has(resource.scheme)) {
      return;
    }
    const key = resource.toString();
    const index = this.#entries.findIndex((entry) => entry.toString() === key);
    if (index === 0) {
      return;
    }
    if (index > 0) {
      this.#entries.splice(index, 1);
    }
    this.#entries.unshift(resource);
    this.#entries.splice(historyLimit);
  }
}

export const variableContext = (history: EditorHistory): VariableContext => {
  const root = history.root();
  let folder: vscode.WorkspaceFolder | undefined = undefined;
  if (root !== undefined && (root.scheme === "file" || root.scheme === "vscode-remote")) {
    folder = vscode.workspace.getWorkspaceFolder(root);
  }
  const { activeTab } = vscode.window.tabGroups.activeTabGroup;
  let file = primaryResource(activeTab);
  if (file !== undefined && !resourceSchemes.has(file.scheme)) {
    file = undefined;
  }
  const editor = vscode.window.activeTextEditor;
  let selectedText: string | undefined = undefined;
  let lineNumber: string | undefined = undefined;
  let columnNumber: string | undefined = undefined;
  if (editor !== undefined) {
    selectedText = editor.document.getText(editor.selection);
    if (!(activeTab?.input instanceof vscode.TabInputTextDiff)) {
      lineNumber = String(editor.selection.active.line + 1);
      columnNumber = String(editor.selection.active.character + 1);
    }
  }
  let fileFolder: string | undefined = undefined;
  if (file !== undefined) {
    fileFolder = vscode.workspace.getWorkspaceFolder(file)?.uri.fsPath;
  }
  return {
    appRoot: vscode.env.appRoot,
    columnNumber,
    cwd: process.env["VSCODE_CWD"] ?? process.cwd(),
    environment: environment(),
    execPath: process.env["VSCODE_EXEC_PATH"],
    extensionFolder: (id) => vscode.extensions.getExtension(id)?.extensionUri.fsPath,
    file: file?.fsPath,
    fileFolder,
    folder: folder?.uri.fsPath,
    folderCount: vscode.workspace.workspaceFolders?.length ?? 0,
    folderNamed: (name) =>
      vscode.workspace.workspaceFolders?.filter((named) => named.name === name).at(-1)?.uri.fsPath,
    lineNumber,
    messages: messages(),
    paths: path,
    selectedText,
    setting: (key) => vscode.workspace.getConfiguration(undefined, folder?.uri).get(key),
    userHome: vscode.Uri.file(homedir()).path,
    windows: process.platform === "win32",
  };
};
