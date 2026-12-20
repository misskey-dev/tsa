import * as vscode from "vscode";

export const seedText = (
  editor: vscode.TextEditor | undefined,
  nearestWord: boolean,
): string | undefined => {
  const seeding = vscode.workspace
    .getConfiguration("editor.find")
    .get("seedSearchStringFromSelection");
  if (seeding === undefined || seeding === "never" || editor === undefined) {
    return undefined;
  }
  const { document, selection } = editor;
  if (!selection.isEmpty) {
    return document.getText(selection).replaceAll(/\r\n?/gu, "\n");
  }
  if (
    !nearestWord ||
    vscode.workspace.getConfiguration("search").get("seedWithNearestWord") !== true
  ) {
    return undefined;
  }
  const word = document.getWordRangeAtPosition(selection.start);
  if (word === undefined) {
    return undefined;
  }
  return document.getText(word);
};
