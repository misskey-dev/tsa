import * as vscode from "vscode";

export interface GitChange {
  readonly originalUri: vscode.Uri;
  readonly status: number;
  readonly uri: vscode.Uri;
}

interface GitUpstream {
  readonly commit?: string;
  readonly name: string;
  readonly remote: string;
}

interface GitBranch {
  readonly commit?: string;
  readonly name?: string;
  readonly type: number;
  readonly upstream?: GitUpstream;
}

interface GitRepositoryState {
  readonly HEAD: GitBranch | undefined;
  readonly indexChanges: readonly GitChange[];
  readonly mergeChanges: readonly GitChange[];
  readonly onDidChange: vscode.Event<void>;
  readonly untrackedChanges?: readonly GitChange[];
  readonly workingTreeChanges: readonly GitChange[];
}

export interface GitRepository {
  readonly checkIgnore: (paths: string[]) => Promise<Set<string>>;
  readonly diffBetween: (ref1: string, ref2: string) => Promise<GitChange[]>;
  readonly getMergeBase: (ref1: string, ref2: string) => Promise<string | undefined>;
  readonly rootUri: vscode.Uri;
  readonly state: GitRepositoryState;
}

interface GitApi {
  readonly getRepository: (uri: vscode.Uri) => GitRepository | null;
  readonly onDidCloseRepository: vscode.Event<GitRepository>;
  readonly onDidOpenRepository: vscode.Event<GitRepository>;
  readonly repositories: readonly GitRepository[];
}

interface GitExtension {
  readonly enabled: boolean;
  readonly getAPI: (version: 1) => GitApi;
  readonly onDidChangeEnablement: vscode.Event<boolean>;
}

const changes = ({ state }: GitRepository): readonly GitChange[] => [
  ...state.indexChanges,
  ...state.workingTreeChanges,
  ...state.mergeChanges,
  ...(state.untrackedChanges ?? []),
];

export class SourceControl {
  #api: GitApi | undefined = undefined;

  #changed: () => void;

  #disposables: vscode.Disposable[] = [];

  #repositories = new Map<GitRepository, vscode.Disposable>();

  constructor(changed: () => void) {
    this.#changed = changed;
  }

  async start(): Promise<void> {
    const extension = vscode.extensions.getExtension<GitExtension>("vscode.git");
    if (extension === undefined || this.#disposables.length > 0) {
      return;
    }
    let exported = extension.exports;
    if (!extension.isActive) {
      exported = await extension.activate();
    }
    if (this.#disposables.length > 0) {
      return;
    }
    this.#disposables.push(
      exported.onDidChangeEnablement((enabled) => {
        if (enabled) {
          this.#attach(exported);
        }
      }),
    );
    if (exported.enabled) {
      this.#attach(exported);
    }
  }

  #attach(exported: GitExtension): void {
    if (this.#api !== undefined) {
      return;
    }
    let api: GitApi | undefined = undefined;
    try {
      api = exported.getAPI(1);
    } catch {
      return;
    }
    this.#api = api;
    this.#disposables.push(
      api.onDidOpenRepository((repository) => {
        this.#watch(repository);
        this.#changed();
      }),
      api.onDidCloseRepository((repository) => {
        this.#repositories.get(repository)?.dispose();
        this.#repositories.delete(repository);
        this.#changed();
      }),
    );
    for (const repository of api.repositories) {
      this.#watch(repository);
    }
    this.#changed();
  }

  #watch(repository: GitRepository): void {
    if (!this.#repositories.has(repository)) {
      this.#repositories.set(
        repository,
        repository.state.onDidChange(() => {
          this.#changed();
        }),
      );
    }
  }

  available(): boolean {
    return (this.#api?.repositories ?? []).some((repository) => changes(repository).length > 0);
  }

  repositories(): readonly GitRepository[] {
    return this.#api?.repositories ?? [];
  }

  repository(uri: vscode.Uri): GitRepository | undefined {
    return this.#api?.getRepository(uri) ?? undefined;
  }

  paths(): ReadonlySet<string> {
    return new Set(
      (this.#api?.repositories ?? []).flatMap(changes).map(({ uri }) => uri.toString()),
    );
  }

  dispose(): void {
    for (const disposable of [...this.#disposables.splice(0), ...this.#repositories.values()]) {
      disposable.dispose();
    }
    this.#repositories.clear();
  }
}
