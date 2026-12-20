import * as vscode from "vscode";
import type { GitChange, GitRepository } from "./source-control.ts";

export interface FileDecoration {
  readonly color: string | undefined;
  readonly letter: string | undefined;
  readonly tooltip: string | undefined;
}

export interface GitRepositories {
  readonly repositories: () => readonly GitRepository[];
  readonly repository: (uri: vscode.Uri) => GitRepository | undefined;
}

export interface DecoratedFile {
  readonly decorations: readonly FileDecoration[];
  readonly path: string;
}

const gitStatus = {
  addedByThem: 13,
  addedByUs: 12,
  bothAdded: 16,
  bothDeleted: 17,
  bothModified: 18,
  deleted: 6,
  deletedByThem: 15,
  deletedByUs: 14,
  ignored: 8,
  indexAdded: 1,
  indexCopied: 4,
  indexDeleted: 2,
  indexModified: 0,
  indexRenamed: 3,
  intentToAdd: 9,
  intentToRename: 10,
  modified: 5,
  typeChanged: 11,
  untracked: 7,
} as const;

const headType = 0;

const problemLimit = 10;

const statusLetter = (status: number): string => {
  switch (status) {
    case gitStatus.indexModified:
    case gitStatus.modified: {
      return "M";
    }
    case gitStatus.indexAdded:
    case gitStatus.intentToAdd: {
      return "A";
    }
    case gitStatus.indexDeleted:
    case gitStatus.deleted: {
      return "D";
    }
    case gitStatus.indexRenamed:
    case gitStatus.intentToRename: {
      return "R";
    }
    case gitStatus.typeChanged: {
      return "T";
    }
    case gitStatus.untracked: {
      return "U";
    }
    case gitStatus.ignored: {
      return "I";
    }
    case gitStatus.indexCopied: {
      return "C";
    }
    default: {
      return "!";
    }
  }
};

const statusColor = (status: number): string => {
  switch (status) {
    case gitStatus.indexModified: {
      return "gitDecoration.stageModifiedResourceForeground";
    }
    case gitStatus.modified:
    case gitStatus.typeChanged: {
      return "gitDecoration.modifiedResourceForeground";
    }
    case gitStatus.indexDeleted: {
      return "gitDecoration.stageDeletedResourceForeground";
    }
    case gitStatus.deleted: {
      return "gitDecoration.deletedResourceForeground";
    }
    case gitStatus.indexAdded:
    case gitStatus.intentToAdd: {
      return "gitDecoration.addedResourceForeground";
    }
    case gitStatus.indexCopied:
    case gitStatus.indexRenamed:
    case gitStatus.intentToRename: {
      return "gitDecoration.renamedResourceForeground";
    }
    case gitStatus.untracked: {
      return "gitDecoration.untrackedResourceForeground";
    }
    case gitStatus.ignored: {
      return "gitDecoration.ignoredResourceForeground";
    }
    default: {
      return "gitDecoration.conflictingResourceForeground";
    }
  }
};

const statusTooltip = (status: number): string => {
  switch (status) {
    case gitStatus.indexModified: {
      return vscode.l10n.t("Index Modified");
    }
    case gitStatus.modified: {
      return vscode.l10n.t("Modified");
    }
    case gitStatus.indexAdded: {
      return vscode.l10n.t("Index Added");
    }
    case gitStatus.indexDeleted: {
      return vscode.l10n.t("Index Deleted");
    }
    case gitStatus.deleted: {
      return vscode.l10n.t("Deleted");
    }
    case gitStatus.indexRenamed: {
      return vscode.l10n.t("Index Renamed");
    }
    case gitStatus.indexCopied: {
      return vscode.l10n.t("Index Copied");
    }
    case gitStatus.untracked: {
      return vscode.l10n.t("Untracked");
    }
    case gitStatus.ignored: {
      return vscode.l10n.t("Ignored");
    }
    case gitStatus.intentToAdd: {
      return vscode.l10n.t("Intent to Add");
    }
    case gitStatus.intentToRename: {
      return vscode.l10n.t("Intent to Rename");
    }
    case gitStatus.typeChanged: {
      return vscode.l10n.t("Type Changed");
    }
    case gitStatus.bothDeleted: {
      return vscode.l10n.t("Conflict: Both Deleted");
    }
    case gitStatus.addedByUs: {
      return vscode.l10n.t("Conflict: Added By Us");
    }
    case gitStatus.deletedByThem: {
      return vscode.l10n.t("Conflict: Deleted By Them");
    }
    case gitStatus.addedByThem: {
      return vscode.l10n.t("Conflict: Added By Them");
    }
    case gitStatus.deletedByUs: {
      return vscode.l10n.t("Conflict: Deleted By Us");
    }
    case gitStatus.bothAdded: {
      return vscode.l10n.t("Conflict: Both Added");
    }
    case gitStatus.bothModified: {
      return vscode.l10n.t("Conflict: Both Modified");
    }
    default: {
      return "";
    }
  }
};

const knownStatus = (status: number): boolean => Object.values<number>(gitStatus).includes(status);

const statusDecoration = (status: number): FileDecoration => ({
  color: statusColor(status),
  letter: statusLetter(status),
  tooltip: statusTooltip(status),
});

const incomingDecoration = ({
  originalUri,
  status,
  uri,
}: GitChange): readonly [string, FileDecoration] => {
  switch (status) {
    case gitStatus.indexAdded: {
      return [
        uri.toString(),
        { color: undefined, letter: "↓A", tooltip: vscode.l10n.t("Incoming Changes (added)") },
      ];
    }
    case gitStatus.deleted: {
      return [
        uri.toString(),
        { color: undefined, letter: "↓D", tooltip: vscode.l10n.t("Incoming Changes (deleted)") },
      ];
    }
    case gitStatus.indexRenamed: {
      return [
        originalUri.toString(),
        { color: undefined, letter: "↓R", tooltip: vscode.l10n.t("Incoming Changes (renamed)") },
      ];
    }
    case gitStatus.modified: {
      return [
        uri.toString(),
        { color: undefined, letter: "↓M", tooltip: vscode.l10n.t("Incoming Changes (modified)") },
      ];
    }
    default: {
      return [
        uri.toString(),
        { color: undefined, letter: "↓~", tooltip: vscode.l10n.t("Incoming Changes") },
      ];
    }
  }
};

const ignoredDecoration: FileDecoration = {
  color: "gitDecoration.ignoredResourceForeground",
  letter: undefined,
  tooltip: undefined,
};

const statusDecorations = (repository: GitRepository): ReadonlyMap<string, FileDecoration> => {
  const { state } = repository;
  const found = new Map<string, FileDecoration>();
  for (const change of [
    ...state.indexChanges,
    ...(state.untrackedChanges ?? []),
    ...state.workingTreeChanges,
    ...state.mergeChanges,
  ]) {
    if (knownStatus(change.status)) {
      const decoration = statusDecoration(change.status);
      found.set(change.originalUri.toString(), decoration);
      if (change.status === gitStatus.indexRenamed || change.status === gitStatus.intentToRename) {
        found.set(change.uri.toString(), decoration);
      }
    }
  }
  return found;
};

interface TrackedRefs {
  readonly local: string;
  readonly remote: string;
  readonly revisions: string;
}

const trackedRefs = (repository: GitRepository): TrackedRefs | undefined => {
  const head = repository.state.HEAD;
  const upstream = head?.upstream;
  if (head?.type !== headType || head.name === undefined || upstream?.commit === undefined) {
    return undefined;
  }
  let remote = `refs/remotes/${upstream.remote}/${upstream.name}`;
  if (upstream.remote === ".") {
    remote = `refs/heads/${upstream.name}`;
  }
  return {
    local: `refs/heads/${head.name}`,
    remote,
    revisions: JSON.stringify([head.commit, upstream.commit]),
  };
};

const incomingDecorations = async (
  repository: GitRepository,
  refs: TrackedRefs,
): Promise<ReadonlyMap<string, FileDecoration>> => {
  try {
    const base = await repository.getMergeBase(refs.local, refs.remote);
    if (base === undefined) {
      return new Map();
    }
    const changes = await repository.diffBetween(base, refs.remote);
    return new Map(changes.map(incomingDecoration));
  } catch {
    return new Map();
  }
};

const problemsShown = (): boolean => {
  const problems = vscode.workspace.getConfiguration("problems");
  return problems.get("visibility") !== false && problems.get("decorations.enabled") !== false;
};

const problemDecoration = (uri: vscode.Uri): FileDecoration | undefined => {
  const found = vscode.languages
    .getDiagnostics(uri)
    .filter(
      ({ severity }) =>
        severity === vscode.DiagnosticSeverity.Error ||
        severity === vscode.DiagnosticSeverity.Warning,
    );
  if (found.length === 0) {
    return undefined;
  }
  let color = "list.warningForeground";
  if (found.some(({ severity }) => severity === vscode.DiagnosticSeverity.Error)) {
    color = "list.errorForeground";
  }
  let letter = `${problemLimit - 1}+`;
  if (found.length < problemLimit) {
    letter = String(found.length);
  }
  let tooltip = vscode.l10n.t("{0} problems in this file", found.length);
  if (found.length === 1) {
    tooltip = vscode.l10n.t("1 problem in this file");
  }
  return { color, letter, tooltip };
};

const gitDecorationsEnabled = (): boolean =>
  vscode.workspace.getConfiguration("git").get("decorations.enabled") === true;

const ignoreFile = /\.gitignore$|\.git\/info\/exclude$/u;

export class Decorations {
  #post: (files: readonly DecoratedFile[]) => void;

  #sourceControl: GitRepositories;

  #watched = new Set<string>();

  #sent = new Map<string, string>();

  #status = new Map<string, FileDecoration>();

  #incoming = new Map<string, ReadonlyMap<string, FileDecoration>>();

  #refs = new Map<string, string>();

  #ignored = new Map<string, boolean>();

  #roots = "";

  #disposables: vscode.Disposable[] = [];

  constructor(sourceControl: GitRepositories, post: (files: readonly DecoratedFile[]) => void) {
    this.#sourceControl = sourceControl;
    this.#post = post;
  }

  start(): void {
    if (this.#disposables.length > 0) {
      return;
    }
    this.#disposables.push(
      vscode.languages.onDidChangeDiagnostics(({ uris }) => {
        this.#send(uris.map((uri) => uri.toString()));
      }),
      vscode.workspace.onDidChangeConfiguration((event) => {
        if (
          event.affectsConfiguration("problems.visibility") ||
          event.affectsConfiguration("problems.decorations.enabled")
        ) {
          this.#send([...this.#watched]);
        }
        if (event.affectsConfiguration("git.decorations.enabled")) {
          this.gitChanged();
        }
      }),
      vscode.workspace.onDidSaveTextDocument(({ uri }) => {
        if (ignoreFile.test(uri.path)) {
          this.#recheckIgnored();
        }
      }),
    );
  }

  watch(paths: readonly string[]): void {
    const next = new Set(paths);
    const added = paths.filter((path) => !this.#watched.has(path));
    for (const path of this.#watched) {
      if (!next.has(path)) {
        this.#sent.delete(path);
      }
    }
    this.#watched = next;
    this.#send(added);
    void this.#checkIgnored(added.filter((path) => !this.#ignored.has(path)));
  }

  reset(): void {
    this.#watched.clear();
    this.#sent.clear();
  }

  gitChanged(): void {
    const repositories = this.#sourceControl.repositories();
    const roots = JSON.stringify(repositories.map(({ rootUri }) => rootUri.toString()).toSorted());
    if (roots !== this.#roots) {
      this.#roots = roots;
      this.#recheckIgnored();
    }
    this.#status = new Map();
    const tracked = new Set<string>();
    if (gitDecorationsEnabled()) {
      for (const repository of repositories) {
        tracked.add(repository.rootUri.toString());
        for (const [key, decoration] of statusDecorations(repository)) {
          this.#status.set(key, decoration);
        }
        this.#trackIncoming(repository);
      }
    }
    for (const root of [...this.#refs.keys()]) {
      if (!tracked.has(root)) {
        this.#incoming.delete(root);
        this.#refs.delete(root);
      }
    }
    this.#send([...this.#watched]);
  }

  dispose(): void {
    for (const disposable of this.#disposables.splice(0)) {
      disposable.dispose();
    }
  }

  #trackIncoming(repository: GitRepository): void {
    const root = repository.rootUri.toString();
    const refs = trackedRefs(repository);
    const key = JSON.stringify(refs ?? null);
    if (this.#refs.get(root) === key) {
      return;
    }
    this.#refs.set(root, key);
    if (refs === undefined) {
      this.#incoming.delete(root);
      return;
    }
    void incomingDecorations(repository, refs).then((found) => {
      if (this.#refs.get(root) === key) {
        this.#incoming.set(root, found);
        this.#send([...this.#watched]);
      }
    });
  }

  #recheckIgnored(): void {
    this.#ignored.clear();
    void this.#checkIgnored([...this.#watched]);
  }

  async #checkIgnored(paths: readonly string[]): Promise<void> {
    const groups = new Map<
      string,
      { readonly paths: string[]; readonly repository: GitRepository }
    >();
    for (const path of paths) {
      const uri = vscode.Uri.parse(path);
      const repository = this.#sourceControl.repository(uri);
      if (uri.scheme === "file" && repository !== undefined) {
        const root = repository.rootUri.toString();
        const group = groups.get(root) ?? { paths: [], repository };
        group.paths.push(path);
        groups.set(root, group);
      }
    }
    await Promise.all(
      [...groups.values()].map(async (group) => {
        let ignored = new Set<string>();
        try {
          ignored = await group.repository.checkIgnore(
            group.paths.map((path) => vscode.Uri.parse(path).fsPath),
          );
        } catch {
          ignored = new Set();
        }
        for (const path of group.paths) {
          this.#ignored.set(path, ignored.has(vscode.Uri.parse(path).fsPath));
        }
        this.#send(group.paths);
      }),
    );
  }

  #decorations(path: string, problems: boolean): readonly FileDecoration[] {
    const incoming = [...this.#incoming.values()]
      .map((found) => found.get(path))
      .filter((found) => found !== undefined);
    const found: (FileDecoration | undefined)[] = [...incoming, this.#status.get(path)];
    if (problems) {
      found.unshift(problemDecoration(vscode.Uri.parse(path)));
    }
    if (this.#ignored.get(path) === true) {
      found.push(ignoredDecoration);
    }
    return found.filter((decoration) => decoration !== undefined);
  }

  #send(paths: readonly string[]): void {
    const changed: DecoratedFile[] = [];
    const problems = problemsShown();
    for (const path of paths) {
      if (this.#watched.has(path)) {
        const decorations = this.#decorations(path, problems);
        const signature = JSON.stringify(decorations);
        if (this.#sent.get(path) !== signature) {
          this.#sent.set(path, signature);
          changed.push({ decorations, path });
        }
      }
    }
    if (changed.length > 0) {
      this.#post(changed);
    }
  }
}
