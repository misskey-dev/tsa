import * as vscode from "vscode";
import { type DecoratedFile, Decorations } from "../../packages/vscode/src/decorations.ts";
import type { GitChange, GitRepository } from "../../packages/vscode/src/source-control.ts";
import {
  Search,
  addCursors,
  folderSearchPaths,
  resolvedArguments,
} from "../../packages/vscode/src/search.ts";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { EditorHistory } from "../../packages/vscode/src/variable-context.ts";
import type { UntitledDocument } from "../../packages/vscode/src/view.ts";
import assert from "node:assert/strict";
import { globMatcher } from "../../packages/vscode/src/glob.ts";
import { join } from "node:path";
import { otherFilesKey } from "../../packages/vscode/src/outline.ts";
import { readsExcludeExceptions } from "../../packages/vscode/src/excludes.ts";
import { scheduler } from "node:timers/promises";
import { seedText } from "../../packages/vscode/src/seed.ts";

const settleLimit = 15_000;
const settleInterval = 50;

const settle = async (
  condition: () => boolean,
  what: string,
  deadline = Date.now() + settleLimit,
): Promise<void> => {
  if (condition()) {
    return;
  }
  if (Date.now() > deadline) {
    throw new Error(`timed out: ${what}`);
  }
  await scheduler.wait(settleInterval);
  await settle(condition, what, deadline);
};

const message = (error: unknown): string => {
  if (error instanceof Error) {
    return error.message;
  }
  return String(error);
};

export const run = async (): Promise<void> => {
  const [folder] = vscode.workspace.workspaceFolders ?? [];
  assert.ok(folder, "no workspace folder");
  const root = folder.uri.fsPath;
  const errors: string[] = [];
  let scoped: unknown = undefined;
  let scopeMissing: string | undefined = undefined;
  let untitled: readonly UntitledDocument[] = [];
  const search = new Search((posted) => {
    if (posted.type === "error") {
      errors.push(posted.error);
    }
    if (posted.type === "untitled") {
      untitled = posted.documents;
    }
    if (posted.type === "scope") {
      scoped = posted.folders;
      scopeMissing = posted.missing;
    }
  });
  const relatives = (): readonly string[] =>
    search
      .files()
      .opened.map(({ relative }) => relative)
      .toSorted();
  const file = (relative: string) =>
    search.files().opened.find((each) => each.relative === relative);
  const results: string[] = [];
  const check = async (name: string, body: () => Promise<void> | void): Promise<void> => {
    try {
      await body();
      results.push(`ok   ${name}`);
    } catch (error) {
      results.push(`FAIL ${name}: ${message(error)}`);
    }
  };
  await check("reads the files that the exclude settings leave", async () => {
    await search.start();
    const exceptions: string[] = [];
    if (readsExcludeExceptions(vscode.version)) {
      exceptions.push("hidden/keep.ts", "ignored/keep.ts", "node_modules/m/keep.ts");
    }
    assert.deepEqual(relatives(), [
      "a.ts",
      "b.ts",
      "c.js",
      ...exceptions,
      "shown/s.ts",
      "sjis.ts",
      "v.vue",
    ]);
  });
  await check("reads a file in the encoding that the settings give", () => {
    assert.equal(file("sjis.ts")?.text, "const \u540d = 1;\n");
  });
  await check("searches b.js once its sibling b.ts disappears", async () => {
    await vscode.workspace.fs.delete(vscode.Uri.file(join(root, "b.ts")));
    await search.recheck();
    await settle(() => relatives().includes("b.js") && !relatives().includes("b.ts"), "b.js");
  });
  await check("drops b.js again once b.ts comes back", async () => {
    writeFileSync(join(root, "b.ts"), "b;\n");
    await search.recheck();
    await settle(() => relatives().includes("b.ts") && !relatives().includes("b.js"), "b.ts");
  });
  await check("reads a folder that appears with files in it", async () => {
    mkdirSync(join(root, "made", "deep"), { recursive: true });
    writeFileSync(join(root, "made", "x.ts"), "x;\n");
    writeFileSync(join(root, "made", "deep", "y.ts"), "y;\n");
    await search.recheck();
    await settle(
      () => relatives().includes("made/deep/y.ts") && relatives().includes("made/x.ts"),
      "made",
    );
  });
  await check("closes the files of a folder that disappears", async () => {
    rmSync(join(root, "made"), { force: true, recursive: true });
    await search.recheck();
    await settle(() => !relatives().some((each) => each.startsWith("made/")), "made gone");
  });
  await check("reads a moved-in folder", async () => {
    mkdirSync(join(root, "..", "outside", "moved"), { recursive: true });
    writeFileSync(join(root, "..", "outside", "moved", "z.ts"), "z;\n");
    await vscode.workspace.fs.rename(
      vscode.Uri.file(join(root, "..", "outside", "moved")),
      vscode.Uri.file(join(root, "moved")),
    );
    await search.recheck();
    await settle(() => relatives().includes("moved/z.ts"), "moved/z.ts");
  });
  await check("drops the files that .gitignore comes to name", async () => {
    mkdirSync(join(root, "late"), { recursive: true });
    writeFileSync(join(root, "late", "l.ts"), "l;\n");
    await search.recheck();
    await settle(() => relatives().includes("late/l.ts"), "late/l.ts");
    writeFileSync(join(root, ".gitignore"), "ignored/\nlate/\n");
    await search.recheck();
    await settle(() => !relatives().includes("late/l.ts"), "late/l.ts ignored");
  });
  await check("follows a change of the exclude settings", async () => {
    const settings = vscode.workspace.getConfiguration("search");
    await settings.update(
      "exclude",
      { ...settings.get<Record<string, unknown>>("exclude"), "**/c.js": true },
      vscode.ConfigurationTarget.Workspace,
    );
    await settle(() => !relatives().includes("c.js"), "c.js excluded");
  });
  await check("replaces a file only in the version that the view saw", async () => {
    const before = file("a.ts");
    assert.ok(before);
    const hit = { end: 18, replacement: "2", start: 17 };
    await search.replace([
      {
        hits: [hit],
        path: before.path,
        version: before.version,
      },
    ]);
    const document = await vscode.workspace.openTextDocument(vscode.Uri.parse(before.path));
    assert.equal(document.getText(), "export const a = 2;\n");
    await settle(() => (file("a.ts")?.version ?? 0) > before.version, "a.ts version");
    assert.equal(file("a.ts")?.text, "export const a = 2;\n");
    await search.replace([
      {
        hits: [{ end: 18, replacement: "3", start: 17 }],
        path: before.path,
        version: before.version,
      },
    ]);
    assert.equal(document.getText(), "export const a = 2;\n");
  });
  await check("decorates files the way the search view of VS Code does", async () => {
    const uri = (name: string): vscode.Uri => vscode.Uri.file(join(root, "decorated", name));
    const change = (name: string, status: number, original = name): GitChange => ({
      originalUri: uri(original),
      status,
      uri: uri(name),
    });
    const status = {
      bothModified: 18,
      indexModified: 0,
      indexRenamed: 3,
      modified: 5,
      untracked: 7,
    };
    const repository: GitRepository = {
      checkIgnore: (paths) =>
        Promise.resolve(new Set(paths.filter((path) => path.endsWith("ignored.ts")))),
      diffBetween: () => Promise.resolve([change("parse.ts", status.modified)]),
      getMergeBase: () => Promise.resolve("base"),
      rootUri: folder.uri,
      state: {
        HEAD: {
          commit: "local",
          name: "main",
          type: 0,
          upstream: { commit: "remote", name: "main", remote: "origin" },
        },
        indexChanges: [
          change("print.ts", status.indexModified),
          change("new.ts", status.indexRenamed, "old.ts"),
        ],
        mergeChanges: [change("conflict.ts", status.bothModified)],
        onDidChange: new vscode.EventEmitter<void>().event,
        untrackedChanges: [change("extra.ts", status.untracked)],
        workingTreeChanges: [
          change("parse.ts", status.modified),
          change("conflict.ts", status.modified),
        ],
      },
    };
    const latest = new Map<string, DecoratedFile["decorations"]>();
    const decorations = new Decorations(
      { repositories: () => [repository], repository: () => repository },
      (files) => {
        for (const { decorations: found, path } of files) {
          latest.set(path, found);
        }
      },
    );
    const problems = vscode.languages.createDiagnosticCollection("decorations");
    const problem = (severity: vscode.DiagnosticSeverity): vscode.Diagnostic =>
      new vscode.Diagnostic(new vscode.Range(0, 0, 0, 1), "problem", severity);
    problems.set(
      uri("print.ts"),
      Array.from({ length: 12 }, () => problem(vscode.DiagnosticSeverity.Error)),
    );
    problems.set(uri("extra.ts"), [
      problem(vscode.DiagnosticSeverity.Warning),
      problem(vscode.DiagnosticSeverity.Information),
    ]);
    decorations.start();
    decorations.gitChanged();
    const names = [
      "print.ts",
      "extra.ts",
      "parse.ts",
      "old.ts",
      "new.ts",
      "conflict.ts",
      "ignored.ts",
    ];
    decorations.watch(names.map((name) => uri(name).toString()));
    const found = (name: string): DecoratedFile["decorations"] | undefined =>
      latest.get(uri(name).toString());
    await settle(
      () => found("parse.ts")?.[1] !== undefined && found("ignored.ts")?.[0] !== undefined,
      "decorations",
    );
    const color = (
      id: string | undefined,
      letter: string | undefined,
      tooltip: string | undefined,
    ) => ({ color: id, letter, tooltip });
    assert.deepEqual(found("print.ts"), [
      color("list.errorForeground", "9+", "12 problems in this file"),
      color("gitDecoration.stageModifiedResourceForeground", "M", "Index Modified"),
    ]);
    assert.deepEqual(found("extra.ts"), [
      color("list.warningForeground", "1", "1 problem in this file"),
      color("gitDecoration.untrackedResourceForeground", "U", "Untracked"),
    ]);
    assert.deepEqual(found("parse.ts"), [
      color(undefined, "↓M", "Incoming Changes (modified)"),
      color("gitDecoration.modifiedResourceForeground", "M", "Modified"),
    ]);
    for (const name of ["old.ts", "new.ts"]) {
      assert.deepEqual(found(name), [
        color("gitDecoration.renamedResourceForeground", "R", "Index Renamed"),
      ]);
    }
    assert.deepEqual(found("conflict.ts"), [
      color("gitDecoration.conflictingResourceForeground", "!", "Conflict: Both Modified"),
    ]);
    assert.deepEqual(found("ignored.ts"), [
      color("gitDecoration.ignoredResourceForeground", undefined, undefined),
    ]);
    problems.dispose();
    decorations.dispose();
  });
  await check("seeds the search the way the search view of VS Code does", async () => {
    const content = "const first = 1;\r\nconst second = 2;\r\n";
    const document = await vscode.workspace.openTextDocument({ content, language: "typescript" });
    const at = (text: string): vscode.Position => document.positionAt(content.indexOf(text));
    const editor = await vscode.window.showTextDocument(document);
    const searchSettings = vscode.workspace.getConfiguration("search");
    const findSettings = vscode.workspace.getConfiguration("editor.find");
    editor.selection = new vscode.Selection(at("first"), at(" = 2"));
    assert.equal(seedText(editor, true), "first = 1;\nconst second");
    assert.equal(seedText(editor, false), "first = 1;\nconst second");
    editor.selection = new vscode.Selection(at("cond"), at("cond"));
    assert.equal(seedText(editor, true), undefined);
    await searchSettings.update("seedWithNearestWord", true, vscode.ConfigurationTarget.Global);
    assert.equal(seedText(editor, true), "second");
    assert.equal(seedText(editor, false), undefined);
    await findSettings.update(
      "seedSearchStringFromSelection",
      "never",
      vscode.ConfigurationTarget.Global,
    );
    assert.equal(seedText(editor, true), undefined);
    await findSettings.update(
      "seedSearchStringFromSelection",
      undefined,
      vscode.ConfigurationTarget.Global,
    );
    await searchSettings.update(
      "seedWithNearestWord",
      undefined,
      vscode.ConfigurationTarget.Global,
    );
    assert.equal(seedText(undefined, true), undefined);
    await vscode.commands.executeCommand("workbench.action.revertAndCloseActiveEditor");
  });
  await check(
    "adds a cursor at every match the way Add Cursors at Search Results does",
    async () => {
      const path = join(root, "cursors.ts");
      const content = "const first = 1;\nconst second = 2;\n";
      writeFileSync(path, content);
      const uri = vscode.Uri.file(path);
      const hits = ["first", "second"].map((name) => ({
        end: content.indexOf(name) + name.length,
        start: content.indexOf(name),
      }));
      await addCursors(uri, hits);
      const editor = vscode.window.activeTextEditor;
      assert.ok(editor);
      assert.equal(editor.document.uri.toString(), uri.toString());
      assert.equal(vscode.window.tabGroups.activeTabGroup.activeTab?.isPreview, false);
      assert.deepEqual(
        editor.selections.map(({ active, anchor }) => [
          editor.document.offsetAt(anchor),
          editor.document.offsetAt(active),
        ]),
        hits.map(({ end, start }) => [start, end]),
      );
      await vscode.commands.executeCommand("workbench.action.closeActiveEditor");
      rmSync(path);
    },
  );
  await check("resolves the Find in Files arguments the way VS Code does", async () => {
    const history = new EditorHistory();
    const path = join(root, "variables.ts");
    const content = "const first = 1;\n";
    writeFileSync(path, content);
    const editor = await vscode.window.showTextDocument(vscode.Uri.file(path));
    const at = (text: string): vscode.Position => editor.document.positionAt(content.indexOf(text));
    editor.selection = new vscode.Selection(at("first"), at(" = 1"));
    assert.deepEqual(
      resolvedArguments(
        {
          filesToInclude: `\${relativeFile}`,
          query: `\${selectedText}`,
          replace: `\${lineNumber}:\${columnNumber}`,
          triggerSearch: true,
        },
        history,
      ),
      { filesToInclude: "variables.ts", query: "first", replace: "1:12", triggerSearch: true },
    );
    await vscode.commands.executeCommand("workbench.action.closeAllEditors");
    assert.deepEqual(resolvedArguments({ query: `\${workspaceFolder}` }, history), { query: root });
    assert.throws(() => resolvedArguments({ query: `\${file}` }, history), {
      message: `Variable \${file} can not be resolved. Please open an editor.`,
    });
    history.dispose();
    rmSync(path);
  });
  await check("restricts the search the way Find in Folder of VS Code does", async () => {
    const at = (relative: string): vscode.Uri => vscode.Uri.file(join(root, relative));
    assert.deepEqual(
      await folderSearchPaths([
        at("shown/s.ts"),
        at("shown"),
        at("hidden"),
        at("missing.ts"),
        vscode.Uri.file(root),
      ]),
      ["./shown", "./hidden"],
    );
  });
  await check("matches globs the way the language selectors of VS Code do", async () => {
    const document = await vscode.workspace.openTextDocument(
      vscode.Uri.file(join(root, "shown", "s.ts")),
    );
    const patterns = [
      "**/shown/**",
      "**/shown/s.ts",
      "**/*.ts",
      "**/s.{ts,js}",
      "**/[s]hown/**",
      "**/[!x]hown/*",
      "**/sh?wn/**",
      "**/sh*n/**",
      "**/sh**n/**",
      "shown/**",
      "**/SHOWN/**",
      "**/shown/",
      "**/{shown,hidden}/**",
      "**/{shown/s,x}.ts",
      "**",
      "*",
      "**/s.ts/**",
      "**/[[]shown/**",
      " **/s.ts ",
    ];
    for (const pattern of patterns) {
      assert.equal(
        globMatcher(pattern, false)(document.uri.fsPath),
        vscode.languages.match({ pattern }, document) > 0,
        pattern,
      );
    }
    for (const pattern of ["shown/*.ts", "*.ts", "**/s.ts", "shown/**", "s*/s.ts"]) {
      assert.equal(
        globMatcher(pattern, false)("shown/s.ts"),
        vscode.languages.match({ pattern: new vscode.RelativePattern(folder, pattern) }, document) >
          0,
        pattern,
      );
    }
  });
  await check("searches an open editor outside the workspace the way VS Code does", async () => {
    const outside = join(root, "..", "outside", "open.ts");
    writeFileSync(outside, "o;\n");
    const request = {
      exclude: "",
      include: "",
      onlyChangedFiles: false,
      onlyOpenEditors: false,
      useExcludes: true,
    };
    await search.scope(1, request);
    await vscode.window.showTextDocument(vscode.Uri.file(outside));
    await settle(() => file(outside)?.root === otherFilesKey, "open.ts opened");
    await search.scope(1, { ...request, include: "./shown" });
    await settle(() => file(outside) === undefined, "open.ts restricted");
    await search.scope(1, { ...request, include: "*.ts" });
    await settle(() => file(outside)?.root === otherFilesKey, "open.ts included");
    await vscode.commands.executeCommand("workbench.action.closeAllEditors");
    await settle(() => file(outside) === undefined, "open.ts closed");
  });
  await check(
    "searches a folder outside the workspace that the files to include name the way VS Code does",
    async () => {
      const far = join(root, "..", "outside", "far");
      const deep = join(far, "deep", "f.ts");
      const made = join(far, "n.ts");
      mkdirSync(join(far, "deep"), { recursive: true });
      writeFileSync(deep, "f;\n");
      writeFileSync(join(far, "skip.txt"), "s;\n");
      const request = {
        exclude: "",
        include: far,
        onlyChangedFiles: false,
        onlyOpenEditors: false,
        useExcludes: true,
      };
      const outsideFolder = (path: string) => ({ base: path, folder: otherFilesKey });
      const workspaceFolder = (base: string) => ({ base, folder: folder.uri.toString() });
      await search.scope(1, request);
      await settle(() => file(deep)?.root === otherFilesKey, "far listed");
      assert.deepEqual(scoped, [outsideFolder(far)]);
      assert.equal(file(join(far, "skip.txt")), undefined);
      writeFileSync(deep, "g;\n");
      writeFileSync(made, "n;\n");
      await search.scope(1, request);
      assert.equal(file(deep)?.text, "g;\n");
      assert.ok(file(made));
      const none = join(root, "..", "outside", "none");
      await search.scope(1, { ...request, include: `${none}, ${far}` });
      assert.deepEqual(
        [scoped, scopeMissing],
        [[outsideFolder(none), outsideFolder(far)], undefined],
      );
      assert.ok(file(made));
      await search.scope(1, { ...request, include: "../outside/far/deep" });
      await settle(() => file(made) === undefined, "far narrowed");
      assert.deepEqual(scoped, [outsideFolder(join(far, "deep"))]);
      assert.ok(file(deep));
      await search.scope(1, { ...request, include: `${far}, ${join(root, "shown")}, ./shown` });
      assert.deepEqual(scoped, [outsideFolder(far), workspaceFolder("shown"), workspaceFolder("")]);
      assert.ok(file("shown/s.ts"));
      await search.scope(1, { ...request, include: "" });
      await settle(() => file(deep) === undefined, "far dropped");
      assert.deepEqual(scoped, [workspaceFolder("")]);
    },
  );
  await check("searches an untitled editor the way VS Code does", async () => {
    const request = {
      exclude: "",
      include: "",
      onlyChangedFiles: false,
      onlyOpenEditors: false,
      useExcludes: true,
    };
    await search.scope(1, request);
    const created = await vscode.workspace.openTextDocument({
      content: "const u = <u />;\n",
      language: "typescriptreact",
    });
    await vscode.window.showTextDocument(created);
    const key = created.uri.toString();
    const opened = () => search.files().opened.find((each) => each.path === key);
    const named = () => untitled.find(({ path }) => path === key);
    await settle(() => opened()?.filename === `${created.uri.path}.tsx`, "untitled opened");
    assert.deepEqual([opened()?.root, opened()?.relative], [otherFilesKey, created.uri.path]);
    await settle(() => named() !== undefined, "untitled named");
    assert.deepEqual(named(), { language: "typescriptreact", name: "const u = <u />;", path: key });
    const document = await vscode.languages.setTextDocumentLanguage(created, "typescript");
    await settle(() => opened()?.filename === `${created.uri.path}.ts`, "untitled retyped");
    await settle(() => named()?.language === "typescript", "untitled renamed");
    await search.scope(1, { ...request, include: "./shown" });
    await settle(() => opened() === undefined, "untitled restricted");
    await search.scope(1, { ...request, include: created.uri.path });
    await settle(() => opened() !== undefined, "untitled included");
    await search.scope(1, { ...request, onlyOpenEditors: true });
    assert.deepEqual(scoped, []);
    assert.ok(opened());
    const before = opened();
    assert.ok(before);
    const change = {
      hits: [{ end: 7, replacement: "v", start: 6 }],
      path: key,
      version: before.version,
    };
    await search.reveal(
      key,
      { end: 7, start: 6 },
      { pinned: false, preferFile: false, preserveFocus: false, side: false },
      change,
    );
    const preview = vscode.workspace.textDocuments.find(({ uri }) => uri.query === key);
    assert.deepEqual(
      [preview?.languageId, preview?.getText()],
      ["typescript", "const v = <u />;\n"],
    );
    assert.ok(await search.replace([change]));
    assert.deepEqual([document.getText(), document.isUntitled], ["const v = <u />;\n", true]);
    await vscode.commands.executeCommand("workbench.action.closeActiveEditor");
    await vscode.languages.setTextDocumentLanguage(document, "plaintext");
    await settle(() => opened() === undefined, "untitled dropped");
    await vscode.window.showTextDocument(document);
    await vscode.commands.executeCommand("workbench.action.revertAndCloseActiveEditor");
    await settle(() => named() === undefined, "untitled closed");
  });
  search.dispose();
  for (const line of results) {
    console.log(line);
  }
  assert.deepEqual(errors, []);
  assert.ok(
    results.every((line) => line.startsWith("ok")),
    "some checks failed",
  );
};
