import * as vscode from "vscode";
import type {
  Context,
  ExtensionMessage,
  FindParameters,
  Folder,
  ReplaceConfirmation,
  RowCommand,
  RowResource,
  Saved,
  ScopeRequest,
  Settings,
  Strings,
  UntitledDocument,
  ViewCommand,
  ViewMessage,
} from "./view.ts";
import { EditorHistory, variableContext } from "./variable-context.ts";
import { type Exclusions, exclusions, readsExcludeExceptions, siblingName } from "./excludes.ts";
import { type Files, type WorkspaceFile, WorkspaceFiles, snapshot } from "./files.ts";
import {
  type ListingOptions,
  conditionArguments,
  exceptionArguments,
  includeArguments,
  listFiles,
  sourceArguments,
} from "./ripgrep.ts";
import { type PathFormat, folderSearchPath } from "./patterns.ts";
import { type QueryFolder, type SortOrder, otherFilesKey, queryFolderKey } from "./outline.ts";
import {
  type ResultFile,
  type ResultQuery,
  type ResultSpan,
  searchResultText,
} from "./search-result.ts";
import { type SearchQuery, includedPath, searchQuery } from "./scope.ts";
import { activeIconTheme, iconThemeRoots, languageSuffixes } from "./icon-theme.ts";
import { evaluateVariable, resolveVariables } from "./variables.ts";
import { filesText, hitText } from "./copy.ts";
import { join, posix } from "node:path";
import { partialExtensions, scriptExtensions } from "./sections.ts";
import type { Change } from "./results.ts";
import type { CollapseResults } from "./rows.ts";
import { Decorations } from "./decorations.ts";
import { SourceControl } from "./source-control.ts";
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { message } from "./message.ts";
import { pathToFileURL } from "node:url";
import { seedText } from "./seed.ts";

interface Watched {
  readonly disposables: vscode.Disposable[];
  readonly folder: vscode.WorkspaceFolder;
}

interface Stamp {
  readonly mtime: number;
  readonly size: number;
}

interface Read {
  readonly stamp: Stamp | undefined;
  readonly text: string;
  readonly uri: vscode.Uri;
}

const viewType = "tsa.search";

const sourceExtensions = [...scriptExtensions, ...partialExtensions];

const sources = `**/*.{${sourceExtensions.join(",")}}`;

const listingSettings = [
  "files.exclude",
  "search.exclude",
  "search.followSymlinks",
  "search.ripgrep.maxThreads",
  "search.useGlobalIgnoreFiles",
  "search.useIgnoreFiles",
  "search.useParentIgnoreFiles",
];

const ignoreGlobCase = process.platform !== "linux";

const sourceFile = (path: string): boolean =>
  sourceExtensions.some((extension) => posix.basename(path).endsWith(`.${extension}`));

const resourceExclusions = (resource: vscode.Uri): Exclusions =>
  exclusions(
    ["files", "search"].map(
      (section) =>
        vscode.workspace
          .getConfiguration(section, resource)
          .get<Readonly<Record<string, unknown>>>("exclude") ?? {},
    ),
    readsExcludeExceptions(vscode.version),
  );

const listingOptions = (resource: vscode.Uri): ListingOptions => {
  const search = vscode.workspace.getConfiguration("search", resource);
  return {
    followSymlinks: search.get("followSymlinks") === true,
    ignoreGlobCase,
    threads: numberSetting(search.get<unknown>("ripgrep.maxThreads"), 0),
    useGlobalIgnoreFiles: search.get("useGlobalIgnoreFiles") === true,
    useIgnoreFiles: search.get("useIgnoreFiles") === true,
    useParentIgnoreFiles: search.get("useParentIgnoreFiles") === true,
  };
};

const comparablePath = (path: string, ignoreCase: boolean): string => {
  if (ignoreCase) {
    return path.toLowerCase();
  }
  return path;
};

const nestedFolders = (root: vscode.Uri, ignoreCase: boolean): readonly string[] => {
  const base = `${comparablePath(root.path, ignoreCase)}/`;
  return (vscode.workspace.workspaceFolders ?? []).flatMap(({ uri }) => {
    const path = comparablePath(uri.path, ignoreCase);
    if (uri.scheme !== root.scheme || uri.authority !== root.authority || !path.startsWith(base)) {
      return [];
    }
    return [path.slice(base.length)];
  });
};

const insideFolders = (path: string, folders: readonly string[], ignoreCase: boolean): boolean => {
  const compared = comparablePath(path, ignoreCase);
  return folders.some((folder) => compared === folder || compared.startsWith(`${folder}/`));
};

const location = (root: vscode.Uri, path: string): vscode.Uri =>
  vscode.Uri.joinPath(root, ...path.split("/"));

const slashes = (path: string): string => path.replaceAll("\\", "/");

const basePath = (folder: vscode.Uri, uri: vscode.Uri): string => {
  if (comparablePath(uri.path, ignoreGlobCase) === comparablePath(folder.path, ignoreGlobCase)) {
    return "";
  }
  let prefix = folder.path;
  if (!prefix.endsWith("/")) {
    prefix += "/";
  }
  return uri.path.slice(prefix.length);
};

const queryUri = (path: string): vscode.Uri => {
  const uri = vscode.Uri.file(path);
  const folder = vscode.workspace.getWorkspaceFolder(uri);
  if (folder === undefined) {
    return uri;
  }
  const base = basePath(folder.uri, uri);
  if (base === "") {
    return folder.uri;
  }
  return vscode.Uri.joinPath(folder.uri, ...base.split("/"));
};

const queryFolder = (uri: vscode.Uri): QueryFolder => {
  const folder = vscode.workspace.getWorkspaceFolder(uri);
  if (folder === undefined) {
    return { base: slashes(uri.fsPath), folder: otherFilesKey };
  }
  return { base: basePath(folder.uri, uri), folder: folder.uri.toString() };
};

const fileFolders = (uri: vscode.Uri): readonly QueryFolder[] => {
  const folder = vscode.workspace.getWorkspaceFolder(uri);
  if (folder !== undefined) {
    return [{ base: "", folder: folder.uri.toString() }];
  }
  if (!uri.path.startsWith("/")) {
    return [];
  }
  return [{ base: posix.dirname(slashes(uri.fsPath)), folder: otherFilesKey }];
};

const distinctFolders = (queried: readonly QueryFolder[]): readonly QueryFolder[] => [
  ...new Map(queried.map((each) => [queryFolderKey(each), each])).values(),
];

const parent = (uri: vscode.Uri): vscode.Uri => vscode.Uri.joinPath(uri, "..");

const missing = (error: unknown): boolean =>
  error instanceof vscode.FileSystemError && error.code === "FileNotFound";

const directoryExists = async (uri: vscode.Uri): Promise<boolean> => {
  try {
    return ((await vscode.workspace.fs.stat(uri)).type & vscode.FileType.Directory) !== 0;
  } catch (error) {
    if (missing(error)) {
      return false;
    }
    throw error;
  }
};

const listing = async (directory: vscode.Uri): Promise<ReadonlySet<string>> => {
  try {
    return new Set((await vscode.workspace.fs.readDirectory(directory)).map(([name]) => name));
  } catch (error) {
    if (missing(error)) {
      return new Set();
    }
    throw error;
  }
};

const searchable = async (
  command: string,
  root: vscode.Uri,
  nested: readonly string[],
): Promise<readonly vscode.Uri[]> => {
  const { conditions, exceptions, patterns } = resourceExclusions(root);
  const options = listingOptions(root);
  const list = (args: readonly string[]): Promise<ReadonlySet<string>> =>
    listFiles(command, root.fsPath, args);
  let exceptionListing: Promise<ReadonlySet<string>> = Promise.resolve(new Set());
  if (exceptions.length > 0) {
    exceptionListing = list(exceptionArguments(exceptions, options));
  }
  const [found, excepted, checks] = await Promise.all([
    list(sourceArguments(sources, patterns, options)),
    exceptionListing,
    Promise.all(
      conditions.map(async ({ pattern, when }) => ({
        matched: await list(conditionArguments(pattern, patterns, options)),
        when,
      })),
    ),
  ]);
  const outside = (path: string): boolean => !insideFolders(path, nested, options.ignoreGlobCase);
  const listings = new Map<string, Promise<ReadonlySet<string>>>();
  const siblings = (directory: vscode.Uri): Promise<ReadonlySet<string>> => {
    const key = directory.toString();
    const known = listings.get(key);
    if (known !== undefined) {
      return known;
    }
    const listed = listing(directory);
    listings.set(key, listed);
    return listed;
  };
  const kept = await Promise.all(
    [...found].filter(outside).map(async (path) => {
      const matched = checks.filter((check) => check.matched.has(path));
      if (matched.length === 0 || excepted.has(path)) {
        return [path];
      }
      const names = await siblings(parent(location(root, path)));
      const filename = posix.basename(path);
      if (matched.some(({ when }) => names.has(siblingName(when, filename)))) {
        return [];
      }
      return [path];
    }),
  );
  const added = [...excepted].filter(
    (path) => !found.has(path) && sourceFile(path) && outside(path),
  );
  return [...kept.flat(), ...added].map((path) => location(root, path));
};

const openDocument = (key: string): vscode.TextDocument | undefined =>
  vscode.workspace.textDocuments.find((document) => document.uri.toString() === key);

const untitledScheme = "untitled";

const sourceSuffix = (language: string): string | undefined =>
  languageSuffixes(language)
    .map((suffix) => suffix.toLowerCase())
    .find((suffix) => sourceExtensions.some((extension) => suffix === `.${extension}`));

const documentFilename = (uri: vscode.Uri): string | undefined => {
  if (uri.scheme === "file" && sourceFile(uri.path)) {
    return uri.toString();
  }
  const document = openDocument(uri.toString());
  if (uri.scheme !== untitledScheme || document === undefined) {
    return undefined;
  }
  const suffix = sourceSuffix(document.languageId);
  if (suffix === undefined) {
    return undefined;
  }
  return `${uri.path}${suffix}`;
};

const searchableUri = (uri: vscode.Uri): boolean => documentFilename(uri) !== undefined;

const untitledDocuments = (): readonly UntitledDocument[] => {
  const names = new Map(
    vscode.window.tabGroups.all
      .flatMap(({ tabs }) => tabs)
      .flatMap(({ input, label }): [string, string][] => {
        if (input instanceof vscode.TabInputText && input.uri.scheme === untitledScheme) {
          return [[input.uri.toString(), label]];
        }
        return [];
      }),
  );
  return vscode.workspace.textDocuments.flatMap(({ languageId, uri }) => {
    const name = names.get(uri.toString());
    if (name === undefined) {
      return [];
    }
    return [{ language: languageId, name, path: uri.toString() }];
  });
};

const readCurrent = async (uri: vscode.Uri): Promise<Read | undefined> => {
  const document = openDocument(uri.toString());
  if (document !== undefined) {
    return { stamp: undefined, text: document.getText(), uri };
  }
  if (vscode.workspace.fs.isWritableFileSystem(uri.scheme) === undefined) {
    return undefined;
  }
  try {
    const { mtime, size } = await vscode.workspace.fs.stat(uri);
    const text = await vscode.workspace.decode(await vscode.workspace.fs.readFile(uri), { uri });
    return { stamp: { mtime, size }, text, uri };
  } catch (error) {
    if (missing(error)) {
      return undefined;
    }
    throw error;
  }
};

const readAll = async (uris: readonly vscode.Uri[]): Promise<readonly Read[]> =>
  (
    await Promise.all(
      uris.map(async (uri) => {
        const read = await readCurrent(uri);
        if (read === undefined) {
          return [];
        }
        return [read];
      }),
    )
  ).flat();

interface ScopeEntry {
  readonly id: number;
  readonly request: ScopeRequest;
}

interface Allowed {
  readonly extras: ReadonlySet<string>;
  readonly folders: readonly QueryFolder[];
  readonly missing: string | undefined;
  readonly outside: readonly string[];
  readonly paths: ReadonlySet<string> | null;
}

const previewScheme = "tsa-replace-preview";

const previewUri = (uri: vscode.Uri): vscode.Uri =>
  uri.with({ query: uri.toString(), scheme: previewScheme });

const openEditorPaths = (): ReadonlySet<string> =>
  new Set(
    vscode.window.tabGroups.all
      .flatMap(({ tabs }) => tabs)
      .flatMap(({ input }) => {
        if (
          input instanceof vscode.TabInputText ||
          input instanceof vscode.TabInputCustom ||
          input instanceof vscode.TabInputNotebook
        ) {
          return [input.uri.toString()];
        }
        if (
          input instanceof vscode.TabInputTextDiff ||
          input instanceof vscode.TabInputNotebookDiff
        ) {
          return [input.modified.toString()];
        }
        return [];
      }),
  );

const openEditorDocuments = (): readonly vscode.Uri[] => {
  const tabs = openEditorPaths();
  return vscode.workspace.textDocuments.flatMap(({ uri }) => {
    if (tabs.has(uri.toString()) && searchableUri(uri)) {
      return [uri];
    }
    return [];
  });
};

const openedSignature = (): string =>
  JSON.stringify([
    [...openEditorPaths()].toSorted(),
    openEditorDocuments()
      .map((uri) => uri.toString())
      .toSorted(),
  ]);

const queryUris = (query: SearchQuery, useExcludes: boolean): ((uri: vscode.Uri) => boolean) => {
  const included = includedPath(query, {
    exclusions: (root) => {
      if (!useExcludes) {
        return undefined;
      }
      return resourceExclusions(vscode.Uri.file(root));
    },
    ignoreCase: ignoreGlobCase,
  });
  return (uri) => included(uri.fsPath);
};

const missingFrom = (paths: ReadonlySet<string>, held: ReadonlySet<string>): ReadonlySet<string> =>
  new Set([...paths].filter((path) => !held.has(path)));

const unrestricted = ({
  exclude,
  include,
  onlyChangedFiles,
  onlyOpenEditors,
  useExcludes,
}: ScopeRequest): boolean =>
  include.trim() === "" &&
  exclude.trim() === "" &&
  useExcludes &&
  !onlyChangedFiles &&
  !onlyOpenEditors;

const applied = (text: string, change: Change): string => {
  let result = "";
  let position = 0;
  for (const hit of change.hits.toSorted((one, other) => one.start - other.start)) {
    result += text.slice(position, hit.start) + hit.replacement;
    position = hit.end;
  }
  return result + text.slice(position);
};

export class Search {
  #folders = new Map<string, Watched>();

  #files = new WorkspaceFiles<vscode.Uri>();

  #post: (posted: ExtensionMessage) => void;

  #changes = Promise.resolve();

  #disposables: vscode.Disposable[] = [];

  #scheduled = new Set<Watched>();

  #ripgrep: Promise<string> | undefined = undefined;

  #searchable = new Map<string, ReadonlySet<string>>();

  #stamps = new Map<string, Stamp>();

  #extras = new Set<string>();

  #scope: ScopeEntry | undefined = undefined;

  #opened = openedSignature();

  #outside = new Map<string, vscode.Disposable>();

  #rescoping = false;

  #untitled = JSON.stringify(untitledDocuments());

  #sourceControl: SourceControl;

  #previews = new Map<string, Change>();

  #previewChanged = new vscode.EventEmitter<vscode.Uri>();

  #decorations: Decorations;

  constructor(post: (posted: ExtensionMessage) => void) {
    this.#post = post;
    this.#sourceControl = new SourceControl(() => {
      this.#decorations.gitChanged();
      this.#post({ available: this.#sourceControl.available(), type: "changedFiles" });
      if (this.#scope?.request.onlyChangedFiles === true) {
        void this.#change(() => this.#applyScope());
      }
    });
    this.#decorations = new Decorations(this.#sourceControl, (files) => {
      this.#post({ files, type: "decorations" });
    });
  }

  start(): Promise<void> {
    if (this.#disposables.length === 0) {
      this.#listen();
      this.#decorations.start();
      this.#sourceControl.start().catch(() => undefined);
    }
    return this.#change(() => this.#refresh());
  }

  decorate(paths: readonly string[]): void {
    this.#decorations.watch(paths);
  }

  resetDecorations(): void {
    this.#decorations.reset();
  }

  changedFilesAvailable(): boolean {
    return this.#sourceControl.available();
  }

  #change(operation: () => Promise<void>): Promise<void> {
    this.#changes = this.#changes.then(operation).catch((error) => {
      this.#post({ error: String(error), type: "error" });
    });
    return this.#changes;
  }

  #listen(): void {
    this.#disposables.push(
      this.#sourceControl,
      this.#decorations,
      this.#previewChanged,
      vscode.workspace.registerTextDocumentContentProvider(previewScheme, {
        onDidChange: this.#previewChanged.event,
        provideTextDocumentContent: (uri) => this.#previewText(uri),
      }),
      vscode.workspace.onDidChangeWorkspaceFolders(({ removed }) => {
        void this.#change(async () => {
          for (const folder of removed) {
            this.#stop(folder);
          }
          const remaining = [...this.#folders.values()];
          await this.#refresh();
          for (const watched of remaining) {
            this.#schedule(watched);
          }
        });
      }),
      vscode.workspace.onDidChangeConfiguration((event) => {
        for (const watched of this.#folders.values()) {
          if (
            listingSettings.some((setting) =>
              event.affectsConfiguration(setting, watched.folder.uri),
            )
          ) {
            this.#schedule(watched);
          }
        }
      }),
      vscode.workspace.onDidChangeTextDocument(({ document }) => {
        this.#update(document.uri, document.getText());
      }),
      vscode.workspace.onDidCloseTextDocument(({ uri }) => {
        if (this.#files.has(uri.toString())) {
          void this.#change(() => this.#reread(uri));
        }
        this.#openedChanged();
      }),
      vscode.workspace.onDidOpenTextDocument((document) => {
        this.#refile(document);
        this.#openedChanged();
      }),
      vscode.window.tabGroups.onDidChangeTabs(() => {
        this.#openedChanged();
      }),
    );
  }

  #refile(document: vscode.TextDocument): void {
    const file = this.#files.get(document.uri.toString());
    const filename = documentFilename(document.uri);
    if (file !== undefined && filename !== undefined && file.filename !== filename) {
      this.#send([this.#open(file.folder, document.uri, document.getText())], []);
    }
  }

  #openedChanged(): void {
    const documents = untitledDocuments();
    const untitled = JSON.stringify(documents);
    if (untitled !== this.#untitled) {
      this.#untitled = untitled;
      this.#post({ documents, type: "untitled" });
    }
    const opened = openedSignature();
    if (opened !== this.#opened) {
      this.#opened = opened;
      void this.#change(() => this.#applyScope());
    }
  }

  async #refresh(): Promise<void> {
    await Promise.all(
      (vscode.workspace.workspaceFolders ?? [])
        .filter((folder) => !this.#folders.has(folder.uri.toString()))
        .map((folder) => this.#addFolder(folder)),
    );
    await this.#applyScope();
  }

  #ripgrepCommand(): Promise<string> {
    if (this.#ripgrep === undefined) {
      const file = join("@vscode", "ripgrep-universal", "lib", "index.js");
      let entry = join(vscode.env.appRoot, "node_modules.asar", file);
      if (!existsSync(entry)) {
        entry = join(vscode.env.appRoot, "node_modules", file);
      }
      this.#ripgrep = import(pathToFileURL(entry).href).then(
        ({ rgPath }: { readonly rgPath: string }) =>
          rgPath.replace(/\bnode_modules\.asar\b/u, "node_modules.asar.unpacked"),
      );
    }
    return this.#ripgrep;
  }

  async #addFolder(folder: vscode.WorkspaceFolder): Promise<void> {
    const watched: Watched = { disposables: [], folder };
    this.#folders.set(folder.uri.toString(), watched);
    const watcher = vscode.workspace.createFileSystemWatcher(
      new vscode.RelativePattern(folder, "**"),
    );
    const touched = (uri: vscode.Uri): void => {
      this.#touch(uri, () => {
        this.#schedule(watched);
      });
    };
    watched.disposables.push(
      watcher,
      watcher.onDidCreate(touched),
      watcher.onDidChange(touched),
      watcher.onDidDelete((uri) => {
        this.#send([], this.#files.closeTree(uri.toString()));
        this.#schedule(watched);
      }),
    );
    await this.#rescan(watched);
  }

  #touch(uri: vscode.Uri, rescan: () => void): void {
    if (this.#files.has(uri.toString())) {
      void this.#change(() => this.#reread(uri));
    } else {
      rescan();
    }
  }

  #schedule(watched: Watched): void {
    const scheduled = this.#scheduled.size > 0;
    this.#scheduled.add(watched);
    if (!scheduled) {
      void this.#change(async () => {
        const folders = [...this.#scheduled];
        this.#scheduled.clear();
        await Promise.all(folders.map((each) => this.#rescan(each)));
        await this.#applyScope();
      });
    }
  }

  async #rescan(watched: Watched): Promise<void> {
    const key = watched.folder.uri.toString();
    if (this.#folders.get(key) !== watched) {
      return;
    }
    let uris: readonly vscode.Uri[] = [];
    if (watched.folder.uri.scheme === "file") {
      uris = await searchable(
        await this.#ripgrepCommand(),
        watched.folder.uri,
        nestedFolders(watched.folder.uri, ignoreGlobCase),
      );
    }
    const read = await readAll(uris.filter((uri) => !this.#files.has(uri.toString())));
    if (this.#folders.get(key) !== watched) {
      return;
    }
    const kept = new Set(uris.map((uri) => uri.toString()));
    this.#searchable.set(key, kept);
    const closed = this.#files
      .entries()
      .filter(({ folder, path }) => folder === key && !kept.has(path) && !this.#extras.has(path))
      .map(({ path }) => path);
    for (const path of closed) {
      this.#files.delete(path);
    }
    this.#send(
      read
        .filter(({ uri }) => !this.#files.has(uri.toString()))
        .map((each) => {
          this.#stamp(each);
          return this.#open(key, each.uri, each.text);
        }),
      closed,
    );
  }

  #stamp({ stamp, uri }: Read): void {
    if (stamp === undefined) {
      this.#stamps.delete(uri.toString());
    } else {
      this.#stamps.set(uri.toString(), stamp);
    }
  }

  async #reread(uri: vscode.Uri): Promise<void> {
    const read = await readCurrent(uri);
    if (read !== undefined) {
      this.#stamp(read);
      this.#update(uri, read.text);
    }
  }

  async #rereadStale(): Promise<void> {
    for (const path of [...this.#stamps.keys()]) {
      if (!this.#files.has(path)) {
        this.#stamps.delete(path);
      }
    }
    const stale = await Promise.all(
      this.#files.entries().map(async ({ location: uri, path }) => {
        const stamp = this.#stamps.get(path);
        if (stamp === undefined) {
          return [];
        }
        try {
          const { mtime, size } = await vscode.workspace.fs.stat(uri);
          if (mtime === stamp.mtime && size === stamp.size) {
            return [];
          }
        } catch (error) {
          if (!missing(error)) {
            throw error;
          }
        }
        return [uri];
      }),
    );
    await Promise.all(stale.flat().map((uri) => this.#reread(uri)));
  }

  async #recheck(): Promise<void> {
    await Promise.all([...this.#folders.values()].map((watched) => this.#rescan(watched)));
    await this.#rereadStale();
    await this.#applyScope();
  }

  recheck(): Promise<void> {
    return this.#change(() => this.#recheck());
  }

  #stop(folder: vscode.WorkspaceFolder): void {
    const key = folder.uri.toString();
    const watched = this.#folders.get(key);
    if (watched === undefined) {
      return;
    }
    this.#folders.delete(key);
    this.#searchable.delete(key);
    for (const disposable of watched.disposables.splice(0)) {
      disposable.dispose();
    }
    const closed = this.#files.closeFolder(key);
    for (const path of closed) {
      this.#extras.delete(path);
    }
    this.#send([], closed);
  }

  #open(folder: string, uri: vscode.Uri, text: string): WorkspaceFile<vscode.Uri> {
    let relative = vscode.workspace.asRelativePath(uri, false);
    if (folder === otherFilesKey && process.platform === "win32") {
      relative = uri.fsPath.replaceAll("\\", "/");
    }
    return this.#files.open({
      filename: documentFilename(uri) ?? uri.toString(),
      folder,
      location: uri,
      path: uri.toString(),
      relative,
      root: folder,
      text,
    });
  }

  #send(opened: readonly WorkspaceFile<vscode.Uri>[], closed: readonly string[]): void {
    if (opened.length > 0 || closed.length > 0) {
      this.#post({ closed, complete: false, opened: opened.map(snapshot), type: "files" });
    }
  }

  #update(uri: vscode.Uri, text: string): void {
    const file = this.#files.update(uri.toString(), text);
    if (file !== undefined) {
      this.#send([file], []);
    }
  }

  resultFiles(
    files: readonly { readonly hits: readonly ResultSpan[]; readonly path: string }[],
  ): readonly ResultFile[] {
    return files.flatMap(({ hits, path }) => {
      const file = this.#files.get(path);
      if (file === undefined) {
        return [];
      }
      return [{ hits, label: resultLabel(file.location, file.relative), text: file.text }];
    });
  }

  files(): Files {
    return this.#files.files();
  }

  scope(id: number, request: ScopeRequest): Promise<void> {
    const entry = { id, request };
    this.#scope = entry;
    return this.#change(async () => {
      if (this.#scope === entry) {
        await this.#recheck();
      }
    });
  }

  async #applyScope(): Promise<void> {
    const entry = this.#scope;
    if (entry === undefined) {
      return;
    }
    let allowed: Allowed = {
      extras: new Set(),
      folders: [],
      missing: undefined,
      outside: [],
      paths: null,
    };
    try {
      allowed = await this.#allowed(entry.request);
    } catch (error) {
      allowed = {
        extras: new Set(),
        folders: [],
        missing: message(error),
        outside: [],
        paths: new Set(),
      };
    }
    if (this.#scope !== entry) {
      return;
    }
    this.#watchOutside(allowed.outside);
    await this.#loadExtras(allowed.extras);
    let paths: readonly string[] | null = null;
    if (allowed.paths !== null) {
      paths = Array.from(allowed.paths);
    }
    this.#post({
      folders: allowed.folders,
      id: entry.id,
      missing: allowed.missing,
      paths,
      type: "scope",
    });
  }

  #watchOutside(paths: readonly string[]): void {
    const wanted = new Set(paths);
    for (const [path, watcher] of [...this.#outside]) {
      if (!wanted.has(path)) {
        watcher.dispose();
        this.#outside.delete(path);
      }
    }
    for (const path of wanted) {
      if (!this.#outside.has(path)) {
        this.#outside.set(path, this.#outsideWatcher(path));
      }
    }
  }

  #outsideWatcher(path: string): vscode.Disposable {
    const watcher = vscode.workspace.createFileSystemWatcher(
      new vscode.RelativePattern(vscode.Uri.file(path), "**"),
    );
    const touched = (uri: vscode.Uri): void => {
      this.#touch(uri, () => {
        this.#rescope();
      });
    };
    return vscode.Disposable.from(
      watcher,
      watcher.onDidCreate(touched),
      watcher.onDidChange(touched),
      watcher.onDidDelete(() => {
        this.#rescope();
      }),
    );
  }

  #rescope(): void {
    if (this.#rescoping) {
      return;
    }
    this.#rescoping = true;
    void this.#change(async () => {
      this.#rescoping = false;
      await this.#applyScope();
    });
  }

  async #allowed(request: ScopeRequest): Promise<Allowed> {
    const folders = vscode.workspace.workspaceFolders ?? [];
    const options = {
      home: homedir(),
      roots: folders.map(({ name, uri }) => ({ name, path: uri.fsPath })),
      single: folders.length === 1 && vscode.workspace.workspaceFile === undefined,
    };
    const query = searchQuery(request.include, request.exclude, options);
    if ("missing" in query) {
      return {
        extras: new Set(),
        folders: [],
        missing: vscode.l10n.t("Workspace folder does not exist: {0}", query.missing),
        outside: [],
        paths: new Set(),
      };
    }
    const included = queryUris(query, request.useExcludes);
    const loaded = this.#loaded();
    if (request.onlyOpenEditors || request.onlyChangedFiles) {
      let candidates = openEditorPaths();
      if (!request.onlyOpenEditors) {
        candidates = this.#sourceControl.paths();
      }
      const paths = new Set(
        [...candidates].filter((key) => {
          const uri = vscode.Uri.parse(key);
          return (
            searchableUri(uri) &&
            included(uri) &&
            (loaded.has(key) ||
              !request.useExcludes ||
              openDocument(key) !== undefined ||
              vscode.workspace.getWorkspaceFolder(uri) === undefined)
          );
        }),
      );
      return {
        extras: missingFrom(paths, loaded),
        folders: distinctFolders([...paths].flatMap((path) => fileFolders(vscode.Uri.parse(path)))),
        missing: undefined,
        outside: [],
        paths,
      };
    }
    const opened = new Set(
      openEditorDocuments()
        .filter(included)
        .map((uri) => uri.toString()),
    );
    const queried = query.folders.map(({ root }) => queryUri(root));
    const shown = distinctFolders(queried.map(queryFolder));
    if (unrestricted(request)) {
      return {
        extras: missingFrom(opened, loaded),
        folders: shown,
        missing: undefined,
        outside: [],
        paths: null,
      };
    }
    const paths = new Set([...(await this.#listed(request, query)), ...opened]);
    return {
      extras: missingFrom(paths, loaded),
      folders: shown,
      missing: undefined,
      outside: queried
        .filter((uri) => vscode.workspace.getWorkspaceFolder(uri) === undefined)
        .map((uri) => uri.fsPath),
      paths,
    };
  }

  async #listingFilter(
    command: string,
    root: vscode.Uri,
    useExcludes: boolean,
  ): Promise<(path: string, key: string) => boolean> {
    const key = root.toString();
    const folder = vscode.workspace.workspaceFolders?.find(({ uri }) => uri.toString() === key);
    if (folder === undefined && useExcludes) {
      const kept = new Set((await searchable(command, root, [])).map((uri) => uri.toString()));
      return (_path, listed) => kept.has(listed);
    }
    if (folder === undefined) {
      return (path) => sourceFile(path);
    }
    if (useExcludes) {
      const loaded = this.#searchable.get(key) ?? new Set();
      return (_path, listed) => loaded.has(listed);
    }
    const nested = nestedFolders(root, ignoreGlobCase);
    return (path) => sourceFile(path) && !insideFolders(path, nested, ignoreGlobCase);
  }

  async #listed(request: ScopeRequest, query: SearchQuery): Promise<ReadonlySet<string>> {
    const command = await this.#ripgrepCommand();
    const listed = await Promise.all(
      query.folders.map(async (queried) => {
        const root = queryUri(queried.root);
        const present = await directoryExists(root);
        if (!present) {
          return [];
        }
        const [found, kept] = await Promise.all([
          listFiles(
            command,
            root.fsPath,
            includeArguments(
              [...new Set([...(queried.includes ?? []), ...query.includes])],
              [...new Set([...query.excludes, ...queried.excludes])],
              listingOptions(root),
            ),
          ),
          this.#listingFilter(command, root, request.useExcludes),
        ]);
        return [...found].flatMap((path) => {
          const key = location(root, path).toString();
          if (kept(path, key)) {
            return [key];
          }
          return [];
        });
      }),
    );
    return new Set(listed.flat());
  }

  #loaded(): ReadonlySet<string> {
    return new Set(Array.from(this.#searchable.values()).flatMap((paths) => Array.from(paths)));
  }

  async #loadExtras(wanted: ReadonlySet<string>): Promise<void> {
    const loaded = this.#loaded();
    const dropped = [...this.#extras].filter((path) => !wanted.has(path));
    for (const path of dropped) {
      this.#extras.delete(path);
    }
    const closed = dropped.filter((path) => !loaded.has(path));
    for (const path of closed) {
      this.#files.delete(path);
    }
    const added = [...wanted].filter((path) => !this.#extras.has(path));
    for (const path of added) {
      this.#extras.add(path);
    }
    const read = await readAll(added.map((path) => vscode.Uri.parse(path)));
    const opened = read.flatMap((each) => {
      if (!this.#extras.has(each.uri.toString())) {
        return [];
      }
      let key = otherFilesKey;
      const folder = vscode.workspace.getWorkspaceFolder(each.uri);
      if (folder !== undefined) {
        key = folder.uri.toString();
      }
      this.#stamp(each);
      return [this.#open(key, each.uri, each.text)];
    });
    this.#send(opened, closed);
  }

  async reveal(
    path: string,
    selection: { readonly end: number; readonly start: number },
    options: {
      readonly pinned: boolean;
      readonly preferFile: boolean;
      readonly preserveFocus: boolean;
      readonly side: boolean;
    },
    preview: Change | undefined,
  ): Promise<void> {
    const file = this.#files.get(path);
    if (file === undefined) {
      return;
    }
    let column = undefined;
    if (options.side) {
      column = vscode.ViewColumn.Beside;
    }
    const document = await vscode.workspace.openTextDocument(file.location);
    const range = new vscode.Range(
      document.positionAt(selection.start),
      document.positionAt(selection.end),
    );
    if (
      preview !== undefined &&
      vscode.workspace.getConfiguration("search").get("useReplacePreview") !== false &&
      !(options.preferFile && activeFile(file.location))
    ) {
      const target = previewUri(file.location);
      this.#previews.set(target.toString(), preview);
      this.#previewChanged.fire(target);
      const name = posix.basename(file.location.path);
      await vscode.commands.executeCommand(
        "vscode.diff",
        file.location,
        target,
        vscode.l10n.t("{0} ↔ {1} (Replace Preview)", name, name),
        {
          preserveFocus: options.preserveFocus,
          preview: !options.pinned,
          selection: new vscode.Range(0, 0, 0, 0),
          viewColumn: column,
        },
      );
      const shown = openDocument(target.toString());
      if (shown !== undefined && shown.languageId !== document.languageId) {
        await vscode.languages.setTextDocumentLanguage(shown, document.languageId);
      }
      const line = new vscode.Range(range.start.line, 0, range.start.line, 0);
      for (const editor of vscode.window.visibleTextEditors) {
        if (editor.document.uri.toString() === target.toString()) {
          editor.revealRange(line, vscode.TextEditorRevealType.InCenter);
        }
      }
      return;
    }
    await vscode.window.showTextDocument(document, {
      preserveFocus: options.preserveFocus,
      preview: !options.pinned,
      selection: range,
      viewColumn: column,
    });
  }

  updatePreview(change: Change): void {
    const file = this.#files.get(change.path);
    if (file === undefined) {
      return;
    }
    const target = previewUri(file.location);
    if (this.#previews.has(target.toString())) {
      this.#previews.set(target.toString(), change);
      this.#previewChanged.fire(target);
    }
  }

  #previewText(uri: vscode.Uri): string {
    const change = this.#previews.get(uri.toString());
    const file = this.#files.get(uri.query);
    if (change === undefined || file === undefined) {
      return "";
    }
    if (file.version !== change.version) {
      return file.text;
    }
    return applied(file.text, change);
  }

  async replace(changes: readonly Change[]): Promise<boolean> {
    const targets = this.#files.targets(changes);
    const documents = await Promise.all(
      targets.map(({ file }) => vscode.workspace.openTextDocument(file.location)),
    );
    const edit = new vscode.WorkspaceEdit();
    const edited: vscode.TextDocument[] = [];
    for (const [position, { change, file }] of targets.entries()) {
      const document = documents[position];
      if (document !== undefined && document.getText() === file.text && change.hits.length > 0) {
        edited.push(document);
        for (const hit of change.hits) {
          edit.replace(
            file.location,
            new vscode.Range(document.positionAt(hit.start), document.positionAt(hit.end)),
            hit.replacement,
          );
        }
      }
    }
    if (edit.size === 0 || !(await vscode.workspace.applyEdit(edit))) {
      return false;
    }
    await Promise.all(
      edited.filter(({ isUntitled }) => !isUntitled).map((document) => document.save()),
    );
    return true;
  }

  dispose(): void {
    for (const disposable of this.#disposables.splice(0)) {
      disposable.dispose();
    }
    this.#watchOutside([]);
    for (const { folder } of [...this.#folders.values()]) {
      this.#stop(folder);
    }
  }
}

const icons = (): vscode.Uri =>
  vscode.Uri.joinPath(vscode.Uri.file(vscode.env.appRoot), "out", "media");

const page = (webview: vscode.Webview, root: vscode.Uri): string => {
  const asset = (...path: readonly string[]): vscode.Uri =>
    webview.asWebviewUri(vscode.Uri.joinPath(root, ...path));
  const nonce = crypto.randomUUID();
  return `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta
      http-equiv="Content-Security-Policy"
      content="default-src 'none'; font-src ${webview.cspSource}; img-src ${webview.cspSource}; style-src ${webview.cspSource} 'nonce-${nonce}'; script-src ${webview.cspSource} blob: 'wasm-unsafe-eval'; worker-src blob:; connect-src ${webview.cspSource};"
    />
    <style nonce="${nonce}">
      @font-face {
        font-family: codicon;
        src: url("${webview.asWebviewUri(vscode.Uri.joinPath(icons(), "codicon.ttf"))}") format("truetype");
      }
    </style>
    <link rel="stylesheet" href="${asset("media", "view.css")}" />
  </head>
  <body>
    <script type="module" src="${asset("dist", "view.js")}"></script>
  </body>
</html>
`;
};

const emptyContext: Context = {
  collapsible: false,
  focus: false,
  focusedRow: "",
  hasInput: false,
  hasPattern: false,
  hasResults: false,
  inTree: false,
  inputFocus: false,
  listFocus: false,
  replaceActive: false,
  searching: false,
  stickyScrollFocus: false,
};

const applyContext = (context: Context): void => {
  for (const [key, value] of [
    ["tsa.search.collapsible", context.collapsible],
    ["tsa.search.focus", context.focus],
    ["tsa.search.focusedRow", context.focusedRow],
    ["tsa.search.hasInput", context.hasInput],
    ["tsa.search.hasPattern", context.hasPattern],
    ["tsa.search.hasResults", context.hasResults],
    ["tsa.search.inTree", context.inTree],
    ["tsa.search.inputFocus", context.inputFocus],
    ["tsa.search.listFocus", context.listFocus],
    ["tsa.search.replaceActive", context.replaceActive],
    ["tsa.search.searching", context.searching],
    ["tsa.search.stickyScrollFocus", context.stickyScrollFocus],
  ] as const) {
    void vscode.commands.executeCommand("setContext", key, value);
  }
};

const exclusionSettings =
  "@id:files.exclude,search.exclude,search.useParentIgnoreFiles,search.useGlobalIgnoreFiles,search.useIgnoreFiles";

const openExclusionSettings = (): void => {
  if (vscode.workspace.workspaceFolders === undefined) {
    void vscode.commands.executeCommand("workbench.action.openSettings", exclusionSettings);
  } else {
    void vscode.commands.executeCommand(
      "workbench.action.openWorkspaceSettings",
      exclusionSettings,
    );
  }
};

const mac = process.platform === "darwin";

const lineBreak = (): string => {
  if (process.platform === "win32") {
    return "\r\n";
  }
  return "\n";
};

const eol = lineBreak();

const platformValue = <Value>(macValue: Value, value: Value): Value => {
  if (mac) {
    return macValue;
  }
  return value;
};

const searchStrings = (): Strings => ({
  canceled: vscode.l10n.t("Search was canceled before any results could be found - "),
  changedFiles: vscode.l10n.t("Search only in Changed Files (Source Control)"),
  copyToEditor: vscode.l10n.t(
    "{0} ({1})",
    vscode.l10n.t("Copy current search results to an editor"),
    platformValue("⌘Enter", "Alt+Enter"),
  ),
  disable: vscode.l10n.t("disable"),
  dismiss: vscode.l10n.t(
    "{0} ({1})",
    vscode.l10n.t("Dismiss"),
    platformValue("⌘Backspace", "Delete"),
  ),
  enable: vscode.l10n.t("enable"),
  entireWorkspace: vscode.l10n.t("Search in entire workspace"),
  exclude: vscode.l10n.t("files to exclude"),
  excludePlaceholder: vscode.l10n.t("e.g. *.ts, src/**/exclude"),
  excludesDisabled: vscode.l10n.t("exclude settings and ignore files are disabled"),
  fileLabel: vscode.l10n.t(
    "{0} matches in file {1} of folder {2}, Search result",
    "{0}",
    "{1}",
    "{2}",
  ),
  folderLabel: vscode.l10n.t("{0} matches in folder root {1}, Search result", "{0}", "{1}"),
  fromLine: vscode.l10n.t("From line {0}", "{0}"),
  historyHint: vscode.l10n.t(" ({0} for history)", "{0}"),
  historyHintOr: vscode.l10n.t(" or {0} for history", "{0}"),
  hitLabel: vscode.l10n.t("'{0}' at column {1} found {2}", "{0}", "{1}", "{2}"),
  hitReplaceLabel: vscode.l10n.t(
    "'{0}' at column {1} replace {2} with {3}",
    "{0}",
    "{1}",
    "{2}",
    "{3}",
  ),
  include: vscode.l10n.t("files to include"),
  includePlaceholder: vscode.l10n.t("e.g. *.ts, src/**/include"),
  limitHit: vscode.l10n.t(
    "The result set only contains a subset of all matches. Be more specific in your search to narrow down the results.",
  ),
  moreLines: vscode.l10n.t("{0} more lines", "{0}"),
  noFolder: vscode.l10n.t(
    "You have not opened or specified a folder. Only open files are currently searched - ",
  ),
  noResults: vscode.l10n.t(
    "No results found. Review your configured exclusions and check your gitignore files - ",
  ),
  noResultsExcluding: vscode.l10n.t("No results found excluding '{0}' - ", "{0}"),
  noResultsIn: vscode.l10n.t("No results found in '{0}' - ", "{0}"),
  noResultsInExcluding: vscode.l10n.t("No results found in '{0}' excluding '{1}' - ", "{0}", "{1}"),
  noResultsOpen: vscode.l10n.t(
    "No results found in open editors. Review your configured exclusions and check your gitignore files - ",
  ),
  noResultsOpenExcluding: vscode.l10n.t(
    "No results found in open editors excluding '{0}' - ",
    "{0}",
  ),
  noResultsOpenIn: vscode.l10n.t("No results found in open editors matching '{0}' - ", "{0}"),
  noResultsOpenInExcluding: vscode.l10n.t(
    "No results found in open editors matching '{0}' excluding '{1}' - ",
    "{0}",
    "{1}",
  ),
  onlyOpenFiles: vscode.l10n.t("searching only in open files"),
  openEditors: vscode.l10n.t("Search only in Open Editors"),
  openFolder: vscode.l10n.t("Open Folder"),
  openInEditor: vscode.l10n.t("Open in editor"),
  openSettings: vscode.l10n.t("Open Settings"),
  otherFiles: vscode.l10n.t("Other files"),
  otherFilesLabel: vscode.l10n.t("{0} matches outside of the workspace, Search result", "{0}"),
  pattern: vscode.l10n.t("Search"),
  patternAria: vscode.l10n.t("Search: Type Search Term and press Enter to search"),
  replace: vscode.l10n.t(
    "{0} ({1})",
    vscode.l10n.t("Replace"),
    platformValue("⇧⌘1", "Ctrl+Shift+1"),
  ),
  replaceAllAction: vscode.l10n.t(
    "{0} ({1})",
    vscode.l10n.t("Replace All"),
    platformValue("⇧⌘1", "Ctrl+Shift+1"),
  ),
  replaceAllButton: vscode.l10n.t(
    "{0} ({1})",
    vscode.l10n.t("Replace All"),
    platformValue("⌥⌘Enter", "Ctrl+Alt+Enter"),
  ),
  replaceAllDisabled: vscode.l10n.t("Replace All (Submit Search to Enable)"),
  replacement: vscode.l10n.t("Replace"),
  replacementAria: vscode.l10n.t("Replace: Type replace term and press Enter to preview"),
  resultFile: vscode.l10n.t("{0} result in {1} file", "{0}", "{1}"),
  results: vscode.l10n.t("Search"),
  resultsAria: vscode.l10n.t(" - Search: {0}", "{0}"),
  resultsEmpty: vscode.l10n.t("Empty Search"),
  resultsFile: vscode.l10n.t("{0} results in {1} file", "{0}", "{1}"),
  resultsFiles: vscode.l10n.t("{0} results in {1} files", "{0}", "{1}"),
  searchAgain: vscode.l10n.t("Search again"),
  searchAgainAll: vscode.l10n.t("Search again in all files"),
  searchReturned: vscode.l10n.t("Search returned {0} results in {1} files", "{0}", "{1}"),
  toggleDetails: vscode.l10n.t(
    "{0} ({1})",
    vscode.l10n.t("Toggle Search Details"),
    platformValue("⇧⌘J", "Ctrl+Shift+J"),
  ),
  toggleReplace: vscode.l10n.t("Toggle Replace"),
  useExcludes: vscode.l10n.t("Use Exclude Settings and Ignore Files"),
});

const replacementLines = 10;

const activeFile = (uri: vscode.Uri): boolean => {
  const input = vscode.window.tabGroups.activeTabGroup.activeTab?.input;
  return input instanceof vscode.TabInputText && input.uri.toString() === uri.toString();
};

const resultLabel = (uri: vscode.Uri, relative: string): string => {
  const folder = vscode.workspace.getWorkspaceFolder(uri);
  if (folder === undefined) {
    return uri.fsPath;
  }
  if ((vscode.workspace.workspaceFolders?.length ?? 0) > 1) {
    return `${folder.name} • ${relative}`;
  }
  return relative;
};

const countLine = (count: number, files: number): string => {
  if (count === 0) {
    return vscode.l10n.t("No Results");
  }
  let results = vscode.l10n.t("1 result");
  if (count > 1) {
    results = vscode.l10n.t("{0} results", count);
  }
  let fileCount = vscode.l10n.t("1 file");
  if (files > 1) {
    fileCount = vscode.l10n.t("{0} files", files);
  }
  return `${results} - ${fileCount}`;
};

export const addCursors = async (uri: vscode.Uri, hits: readonly ResultSpan[]): Promise<void> => {
  await vscode.commands.executeCommand("vscode.open", uri, {
    preserveFocus: false,
    preview: false,
  });
  const editor = vscode.window.activeTextEditor;
  if (
    editor === undefined ||
    editor.document.uri.toString() !== uri.toString() ||
    hits.length === 0
  ) {
    return;
  }
  const { document } = editor;
  editor.selections = hits.map(
    ({ end, start }) => new vscode.Selection(document.positionAt(start), document.positionAt(end)),
  );
};

const openResults = async (query: ResultQuery, files: readonly ResultFile[]): Promise<void> => {
  const document = await vscode.workspace.openTextDocument({
    content: searchResultText(query, files, countLine),
    language: "search-result",
  });
  await vscode.window.showTextDocument(document);
};

const confirmationText = ({ count, files, replacement }: ReplaceConfirmation): string => {
  const lines = replacement.split("\n");
  let shown = replacement;
  if (lines.length > replacementLines) {
    shown = `${lines.slice(0, replacementLines).join("\n")}\n...`;
  }
  if (count === 1 && files === 1) {
    return vscode.l10n.t("Replace {0} occurrence across {1} file with '{2}'?", count, files, shown);
  }
  if (count === 1) {
    return vscode.l10n.t(
      "Replace {0} occurrence across {1} files with '{2}'?",
      count,
      files,
      shown,
    );
  }
  if (files === 1) {
    return vscode.l10n.t(
      "Replace {0} occurrences across {1} file with '{2}'?",
      count,
      files,
      shown,
    );
  }
  return vscode.l10n.t("Replace {0} occurrences across {1} files with '{2}'?", count, files, shown);
};

const replacedText = ({ count, files, replacement }: ReplaceConfirmation): string => {
  if (count === 1 && files === 1) {
    return vscode.l10n.t(
      "Replaced {0} occurrence across {1} file with '{2}'.",
      count,
      files,
      replacement,
    );
  }
  if (count === 1) {
    return vscode.l10n.t(
      "Replaced {0} occurrence across {1} files with '{2}'.",
      count,
      files,
      replacement,
    );
  }
  if (files === 1) {
    return vscode.l10n.t(
      "Replaced {0} occurrences across {1} file with '{2}'.",
      count,
      files,
      replacement,
    );
  }
  return vscode.l10n.t(
    "Replaced {0} occurrences across {1} files with '{2}'.",
    count,
    files,
    replacement,
  );
};

const collapseResults = (value: unknown): CollapseResults => {
  if (value === "alwaysCollapse" || value === "auto") {
    return value;
  }
  return "alwaysExpand";
};

const sortOrders: readonly SortOrder[] = [
  "countAscending",
  "countDescending",
  "default",
  "fileNames",
  "modified",
  "type",
];

const sortOrder = (value: unknown): SortOrder =>
  sortOrders.find((order) => order === value) ?? "default";

const indentGuides = (value: unknown): Settings["indentGuides"] => {
  if (value === "always" || value === "none") {
    return value;
  }
  return "onHover";
};

const clickMode = (value: unknown): Settings["openMode"] => {
  if (value === "doubleClick") {
    return value;
  }
  return "singleClick";
};

const defaultFastScrollSensitivity = 5;

const defaultStickyScrollMaxItemCount = 7;

const macHoverDelay = 1500;

const hoverDelay = 500;

const defaultIndent = 8;

const defaultMaxResults = 20_000;

const defaultDebouncePeriod = 300;

const numberSetting = (value: unknown, fallback: number): number => {
  if (typeof value === "number") {
    return value;
  }
  return fallback;
};

const maximumIndent = 40;

const viewSettings = (): Settings => {
  const search = vscode.workspace.getConfiguration("search");
  const tree = vscode.workspace.getConfiguration("workbench.tree");
  const list = vscode.workspace.getConfiguration("workbench.list");
  const delay = vscode.workspace.getConfiguration("workbench.hover").get<unknown>("delay");
  const indent = tree.get<unknown>("indent");
  let defaultViewMode: Settings["defaultViewMode"] = "list";
  if (search.get("defaultViewMode") === "tree") {
    defaultViewMode = "tree";
  }
  let multiSelectModifier: Settings["multiSelectModifier"] = "ctrlCmd";
  if (list.get("multiSelectModifier") === "alt") {
    multiSelectModifier = "alt";
  }
  let actionsPosition: Settings["actionsPosition"] = "right";
  if (search.get("actionsPosition") === "auto") {
    actionsPosition = "auto";
  }
  return {
    actionsPosition,
    collapseResults: collapseResults(search.get("collapseResults")),
    decorationBadges: search.get("decorations.badges") !== false,
    decorationColors: search.get("decorations.colors") !== false,
    defaultViewMode,
    expandMode: clickMode(tree.get("expandMode")),
    fastScrollSensitivity: numberSetting(
      list.get<unknown>("fastScrollSensitivity"),
      defaultFastScrollSensitivity,
    ),
    horizontalScrolling: list.get("horizontalScrolling") === true,
    hoverDelay: numberSetting(delay, platformValue(macHoverDelay, hoverDelay)),
    indent: Math.min(Math.max(numberSetting(indent, defaultIndent), 0), maximumIndent),
    indentGuides: indentGuides(tree.get("renderIndentGuides")),
    maxResults: numberSetting(search.get<unknown>("maxResults"), defaultMaxResults),
    mouseWheelScrollSensitivity: numberSetting(list.get<unknown>("mouseWheelScrollSensitivity"), 1),
    multiSelectModifier,
    openMode: clickMode(list.get("openMode")),
    scrollByPage: list.get("scrollByPage") === true,
    searchOnType: search.get("searchOnType") !== false,
    searchOnTypeDebouncePeriod: numberSetting(
      search.get<unknown>("searchOnTypeDebouncePeriod"),
      defaultDebouncePeriod,
    ),
    seedOnFocus: search.get("seedOnFocus") === true,
    showLineNumbers: search.get("showLineNumbers") === true,
    smoothScrolling: list.get("smoothScrolling") === true,
    sortOrder: sortOrder(search.get("sortOrder")),
    stickyScroll: tree.get("enableStickyScroll") !== false,
    stickyScrollMaxItemCount: Math.max(
      numberSetting(tree.get<unknown>("stickyScrollMaxItemCount"), defaultStickyScrollMaxItemCount),
      1,
    ),
  };
};

const viewSettingNames = [
  "search.actionsPosition",
  "search.collapseResults",
  "search.decorations.badges",
  "search.decorations.colors",
  "search.defaultViewMode",
  "search.maxResults",
  "search.searchOnType",
  "search.searchOnTypeDebouncePeriod",
  "search.seedOnFocus",
  "search.showLineNumbers",
  "search.sortOrder",
  "workbench.hover.delay",
  "workbench.list.fastScrollSensitivity",
  "workbench.list.horizontalScrolling",
  "workbench.list.mouseWheelScrollSensitivity",
  "workbench.list.multiSelectModifier",
  "workbench.list.openMode",
  "workbench.list.scrollByPage",
  "workbench.list.smoothScrolling",
  "workbench.tree.enableStickyScroll",
  "workbench.tree.expandMode",
  "workbench.tree.indent",
  "workbench.tree.renderIndentGuides",
  "workbench.tree.stickyScrollMaxItemCount",
];

const workspaceFolders = (): readonly Folder[] =>
  (vscode.workspace.workspaceFolders ?? []).map(({ name, uri }) => ({
    key: uri.toString(),
    name,
    path: uri.fsPath,
  }));

const pathFormat = (): PathFormat => {
  if (process.platform === "win32") {
    return { home: undefined, ignoreCase: true, separator: "\\" };
  }
  return {
    home: `${homedir().replace(/\/+$/u, "")}/`,
    ignoreCase: process.platform !== "linux",
    separator: "/",
  };
};

const foldersMessage = (): ExtensionMessage => ({
  folders: workspaceFolders(),
  format: pathFormat(),
  type: "folders",
});

const explorerResources = (resource: unknown, selected: unknown): readonly vscode.Uri[] => {
  if (
    Array.isArray(selected) &&
    selected.length > 0 &&
    selected.every((each): each is vscode.Uri => each instanceof vscode.Uri)
  ) {
    return selected;
  }
  if (resource instanceof vscode.Uri) {
    return [resource];
  }
  return [];
};

const containingFolder = async (resource: vscode.Uri): Promise<readonly vscode.Uri[]> => {
  try {
    const { type } = await vscode.workspace.fs.stat(resource);
    if ((type & vscode.FileType.Directory) === 0) {
      return [vscode.Uri.joinPath(resource, "..")];
    }
    return [resource];
  } catch {
    return [];
  }
};

const searchRoot = (
  resource: vscode.Uri,
  workspace: boolean,
): vscode.WorkspaceFolder | undefined => {
  if (workspace) {
    return vscode.workspace.getWorkspaceFolder(resource);
  }
  return vscode.workspace.workspaceFolders?.[0];
};

export const folderSearchPaths = async (
  resources: readonly vscode.Uri[],
): Promise<readonly string[]> => {
  const workspace = vscode.workspace.workspaceFile !== undefined;
  const names = (vscode.workspace.workspaceFolders ?? []).map(({ name }) => name);
  const containing = (await Promise.all(resources.map(containingFolder))).flat();
  const distinct = new Map(containing.map((each) => [each.toString(), each]));
  return [...distinct.values()].flatMap((each) => {
    const root = searchRoot(each, workspace);
    if (root === undefined) {
      return [];
    }
    const target = folderSearchPath(
      {
        relative: posix.relative(root.uri.path, each.path),
        root: root.name,
        unique: names.filter((name) => name === root.name).length === 1,
      },
      workspace,
      each.fsPath,
    );
    if (target === undefined) {
      return [];
    }
    return [target];
  });
};

const folderUri = (root: string, relative: string): vscode.Uri => {
  if (root === otherFilesKey) {
    return vscode.Uri.file(relative);
  }
  const base = vscode.Uri.parse(root);
  if (relative === "") {
    return base;
  }
  return vscode.Uri.joinPath(base, ...relative.split("/"));
};

const resourceUri = (resource: RowResource): vscode.Uri => {
  if ("path" in resource) {
    return vscode.Uri.parse(resource.path);
  }
  return folderUri(resource.root, resource.relative);
};

const stateKey = "tsa.search.state";

const rowCommands: readonly RowCommand[] = [
  "addCursors",
  "copy",
  "copyAll",
  "copyPath",
  "dismiss",
  "excludeFileType",
  "excludeFolder",
  "expandRecursively",
  "includeFileType",
  "replace",
  "replaceAll",
  "restrictToFolder",
  "reveal",
];

const viewCommands: readonly ViewCommand[] = [
  ...rowCommands,
  "cancel",
  "clearHistory",
  "collapseAll",
  "expandAll",
  "focusList",
  "focusNextSearchResult",
  "focusPreviousSearchResult",
  "focusSearchFromResults",
  "openInEditor",
  "refresh",
  "scrollUp",
  "showHover",
  "toggleQueryDetails",
  "viewAsList",
  "viewAsTree",
];

const findParameters = (resolved: Readonly<Record<string, unknown>>): FindParameters => {
  const parameters: Record<string, boolean | string> = {};
  for (const key of ["filesToExclude", "filesToInclude", "query", "replace"]) {
    const value = resolved[key];
    if (typeof value === "string") {
      parameters[key] = value;
    }
  }
  for (const key of [
    "onlyOpenEditors",
    "showIncludesExcludes",
    "triggerSearch",
    "useExcludeSettingsAndIgnoreFiles",
  ]) {
    const value = resolved[key];
    if (typeof value === "boolean") {
      parameters[key] = value;
    }
  }
  return parameters;
};

export const resolvedArguments = (
  argument: unknown,
  history: EditorHistory,
): Readonly<Record<string, unknown>> => {
  if (typeof argument !== "object" || argument === null) {
    return {};
  }
  const entries = Object.entries(argument);
  if (entries.length === 0) {
    return {};
  }
  const context = variableContext(history);
  return Object.fromEntries(
    entries.map(([key, value]: readonly [string, unknown]) => {
      if (typeof value === "string") {
        return [key, resolveVariables(value, (variable) => evaluateVariable(variable, context))];
      }
      return [key, value];
    }),
  );
};

const revealingCommands: ReadonlySet<ViewCommand> = new Set([
  "focusNextSearchResult",
  "focusPreviousSearchResult",
]);

const rowKey = (argument: unknown): string | undefined => {
  if (typeof argument === "object" && argument !== null && "row" in argument) {
    const { row } = argument;
    if (typeof row === "string") {
      return row;
    }
  }
  return undefined;
};

export const registerSearchView = (context: vscode.ExtensionContext): void => {
  const strings = searchStrings();
  const views = new Set<vscode.WebviewView>();
  const loaded = new Set<vscode.WebviewView>();
  let waiting: ExtensionMessage[] = [];
  let viewFocused = false;
  const broadcast = (posted: ExtensionMessage): void => {
    for (const view of views) {
      void view.webview.postMessage(posted);
    }
  };
  const deliver = (posted: ExtensionMessage): void => {
    if (loaded.size === 0) {
      waiting.push(posted);
    } else {
      broadcast(posted);
    }
  };
  const search = new Search(broadcast);
  const history = new EditorHistory();
  const findInFiles = async (argument: unknown): Promise<void> => {
    const parameters = findParameters(resolvedArguments(argument, history));
    const replace = parameters.replace !== undefined;
    let text: string | undefined = undefined;
    if (parameters.query === undefined && !viewFocused) {
      text = seedText(vscode.window.activeTextEditor, !replace);
    }
    await vscode.commands.executeCommand(`${viewType}.focus`);
    deliver({ parameters, replace, text, type: "find" });
  };
  const workbench = (): ExtensionMessage => {
    const modernUI =
      vscode.workspace.getConfiguration("workbench").get("experimental.modernUI") === true;
    return {
      compact:
        modernUI && vscode.workspace.getConfiguration("window").get("density.layout") === "compact",
      modernUI,
      type: "workbench",
    };
  };
  const painters = new Set<() => Promise<void>>();
  const repaint = (): void => {
    for (const paint of painters) {
      paint().catch((error: unknown) => {
        broadcast({ error: String(error), type: "error" });
      });
    }
  };
  const copy = async (text: string): Promise<void> => {
    if (text !== "") {
      await vscode.env.clipboard.writeText(text);
    }
  };
  const replaceAll = async (
    changes: readonly Change[],
    confirmation: ReplaceConfirmation,
  ): Promise<void> => {
    const replace = vscode.l10n.t("&&Replace");
    const chosen = await vscode.window.showInformationMessage(
      confirmationText(confirmation),
      { modal: true },
      replace,
    );
    if (chosen !== replace) {
      return;
    }
    if (await search.replace(changes)) {
      broadcast({ text: replacedText(confirmation), type: "notice" });
    }
  };
  const received = (view: vscode.WebviewView, posted: ViewMessage): void => {
    if (posted.type === "loaded") {
      search.resetDecorations();
      void view.webview.postMessage({ strings, type: "strings" });
      void view.webview.postMessage(workbench());
      void view.webview.postMessage({ settings: viewSettings(), type: "settings" });
      void view.webview.postMessage(foldersMessage());
      void view.webview.postMessage({ documents: untitledDocuments(), type: "untitled" });
      void view.webview.postMessage({
        available: search.changedFilesAvailable(),
        type: "changedFiles",
      });
      void view.webview.postMessage({
        state: context.workspaceState.get<Saved>(stateKey),
        type: "state",
      });
      void search.start().then(() => view.webview.postMessage(search.files()));
      loaded.add(view);
      for (const queued of waiting) {
        void view.webview.postMessage(queued);
      }
      waiting = [];
    } else if (posted.type === "reveal") {
      void search.reveal(
        posted.path,
        posted,
        {
          pinned: posted.pinned,
          preferFile: posted.preferFile,
          preserveFocus: posted.preserveFocus,
          side: posted.side,
        },
        posted.preview,
      );
    } else if (posted.type === "context") {
      viewFocused = posted.focus;
      applyContext(posted);
    } else if (posted.type === "settings") {
      openExclusionSettings();
    } else if (posted.type === "openFolder") {
      void vscode.commands.executeCommand(
        platformValue("workbench.action.files.openFileFolder", "workbench.action.files.openFolder"),
      );
    } else if (posted.type === "state") {
      void context.workspaceState.update(stateKey, posted.state);
    } else if (posted.type === "scope") {
      void search.scope(posted.id, posted);
    } else if (posted.type === "copy") {
      void copy(
        filesText(
          posted.files.map(({ hits, path }) => ({ hits, label: vscode.Uri.parse(path).fsPath })),
          eol,
        ),
      );
    } else if (posted.type === "copyHit") {
      void copy(hitText(posted.hit, eol));
    } else if (posted.type === "restrict") {
      void folderSearchPaths(
        posted.resources.map(({ relative, root }) => folderUri(root, relative)),
      ).then((paths) =>
        view.webview.postMessage({ include: posted.include, paths, type: "searchInFolders" }),
      );
    } else if (posted.type === "copyPath") {
      void copy(resourceUri(posted.resource).fsPath);
    } else if (posted.type === "addCursors") {
      void addCursors(resourceUri(posted.resource), posted.hits);
    } else if (posted.type === "decorate") {
      search.decorate(posted.paths);
    } else if (posted.type === "openInEditor") {
      void openResults(posted.query, search.resultFiles(posted.files));
    } else if (posted.type === "preview") {
      search.updatePreview(posted.change);
    } else if (posted.type === "seed") {
      const seeded = seedText(vscode.window.activeTextEditor, true);
      if (seeded !== undefined) {
        void view.webview.postMessage({ text: seeded, type: "seed" });
      }
    } else if (posted.type === "revealInExplorer") {
      void vscode.commands.executeCommand("revealInExplorer", vscode.Uri.parse(posted.path));
    } else if (posted.type === "replace") {
      if (posted.confirm === undefined) {
        void search.replace(posted.changes);
      } else {
        void replaceAll(posted.changes, posted.confirm);
      }
    }
  };
  const resolveWebviewView = (view: vscode.WebviewView): void => {
    const root = context.extensionUri;
    const allow = (): void => {
      view.webview.options = {
        enableScripts: true,
        localResourceRoots: [
          vscode.Uri.joinPath(root, "dist"),
          vscode.Uri.joinPath(root, "media"),
          icons(),
          ...iconThemeRoots(),
        ],
      };
    };
    const paint = async (): Promise<void> => {
      allow();
      await view.webview.postMessage({
        icons: await activeIconTheme(view.webview),
        type: "icons",
      });
    };
    allow();
    painters.add(paint);
    let searched: (() => void) | undefined = undefined;
    const searching = (busy: boolean): void => {
      if (!busy) {
        searched?.();
        searched = undefined;
      } else if (searched === undefined) {
        const done = new Promise<void>((resolve) => {
          searched = resolve;
        });
        void vscode.window.withProgress({ location: { viewId: viewType } }, () => done);
      }
    };
    views.add(view);
    view.onDidChangeVisibility(() => {
      if (view.visible) {
        void search.recheck();
      }
    });
    view.onDidDispose(() => {
      views.delete(view);
      loaded.delete(view);
      viewFocused = false;
      painters.delete(paint);
      searching(false);
      applyContext(emptyContext);
    });
    view.webview.onDidReceiveMessage((posted: ViewMessage) => {
      if (posted.type === "searching") {
        searching(posted.searching);
      } else if (posted.type === "loaded") {
        received(view, posted);
        paint().catch((error: unknown) => {
          void view.webview.postMessage({ error: String(error), type: "error" });
        });
      } else {
        received(view, posted);
      }
    });
    view.webview.html = page(view.webview, root);
  };
  context.subscriptions.push(
    search,
    vscode.workspace.onDidChangeConfiguration((event) => {
      if (event.affectsConfiguration("workbench.iconTheme")) {
        repaint();
      }
      if (
        event.affectsConfiguration("workbench.experimental.modernUI") ||
        event.affectsConfiguration("window.density.layout")
      ) {
        broadcast(workbench());
      }
      if (viewSettingNames.some((name) => event.affectsConfiguration(name))) {
        broadcast({ settings: viewSettings(), type: "settings" });
      }
    }),
    vscode.workspace.onDidChangeWorkspaceFolders(() => {
      broadcast(foldersMessage());
    }),
    vscode.window.onDidChangeActiveColorTheme(repaint),
    vscode.extensions.onDidChange(repaint),
    vscode.commands.registerCommand("tsa.search.clear", () => {
      broadcast({ type: "clear" });
    }),
    vscode.commands.registerCommand("tsa.search.ignoreKey", () => undefined),
    history,
    vscode.commands.registerCommand("tsa.search.findInFiles", (argument: unknown) => {
      void findInFiles(argument);
    }),
    vscode.commands.registerCommand(
      "tsa.search.findInFolder",
      async (resource: unknown, selected: unknown) => {
        const resources = explorerResources(resource, selected);
        const paths = await folderSearchPaths(resources);
        await vscode.commands.executeCommand(`${viewType}.focus`);
        if (resources.length > 0) {
          deliver({ include: true, paths, type: "searchInFolders" });
        }
      },
    ),
    vscode.commands.registerCommand("tsa.search.findInWorkspace", async () => {
      await vscode.commands.executeCommand(`${viewType}.focus`);
      deliver({ include: true, paths: [], type: "searchInFolders" });
    }),
    vscode.commands.registerCommand("tsa.search.replaceInFiles", async () => {
      let text: string | undefined = undefined;
      if (!viewFocused) {
        text = seedText(vscode.window.activeTextEditor, false);
      }
      await vscode.commands.executeCommand(`${viewType}.focus`);
      deliver({ parameters: undefined, replace: true, text, type: "find" });
    }),
    ...viewCommands.map((command) =>
      vscode.commands.registerCommand(`tsa.search.${command}`, async (argument: unknown) => {
        if (command === "focusList") {
          await vscode.commands.executeCommand(`${viewType}.focus`);
          deliver({ command, row: rowKey(argument), type: "command" });
          return;
        }
        if (revealingCommands.has(command)) {
          for (const view of views) {
            if (!view.visible) {
              view.show(true);
            }
          }
        }
        broadcast({ command, row: rowKey(argument), type: "command" });
      }),
    ),
    vscode.window.registerWebviewViewProvider(
      viewType,
      { resolveWebviewView },
      { webviewOptions: { retainContextWhenHidden: true } },
    ),
  );
};
