import type { Change } from "./results.ts";
import type { ExtensionMessage } from "./view.ts";
import type { Snapshot } from "./worker.ts";

export interface WorkspaceFile<Location> extends Snapshot {
  readonly folder: string;
  readonly location: Location;
}

export interface Target<Location> {
  readonly change: Change;
  readonly file: WorkspaceFile<Location>;
}

export type Files = Extract<ExtensionMessage, { readonly type: "files" }>;

export const snapshot = ({
  filename,
  path,
  relative,
  root,
  text,
  version,
}: Snapshot): Snapshot => ({
  filename,
  path,
  relative,
  root,
  text,
  version,
});

export class WorkspaceFiles<Location> {
  #texts = new Map<string, WorkspaceFile<Location>>();

  #version = 0;

  has(path: string): boolean {
    return this.#texts.has(path);
  }

  get(path: string): WorkspaceFile<Location> | undefined {
    return this.#texts.get(path);
  }

  open(file: Omit<WorkspaceFile<Location>, "version">): WorkspaceFile<Location> {
    this.#version += 1;
    const opened: WorkspaceFile<Location> = {
      filename: file.filename,
      folder: file.folder,
      location: file.location,
      path: file.path,
      relative: file.relative,
      root: file.root,
      text: file.text,
      version: this.#version,
    };
    this.#texts.set(opened.path, opened);
    return opened;
  }

  update(path: string, text: string): WorkspaceFile<Location> | undefined {
    const file = this.#texts.get(path);
    if (file === undefined || file.text === text) {
      return undefined;
    }
    return this.open({
      filename: file.filename,
      folder: file.folder,
      location: file.location,
      path,
      relative: file.relative,
      root: file.root,
      text,
    });
  }

  delete(path: string): boolean {
    return this.#texts.delete(path);
  }

  closeFolder(folder: string): readonly string[] {
    const closed: string[] = [];
    for (const [path, file] of this.#texts) {
      if (file.folder === folder) {
        this.#texts.delete(path);
        closed.push(path);
      }
    }
    return closed;
  }

  entries(): readonly WorkspaceFile<Location>[] {
    return [...this.#texts.values()];
  }

  closeTree(path: string): readonly string[] {
    const prefix = `${path}/`;
    const closed: string[] = [];
    for (const key of this.#texts.keys()) {
      if (key === path || key.startsWith(prefix)) {
        this.#texts.delete(key);
        closed.push(key);
      }
    }
    return closed;
  }

  files(): Files {
    return {
      closed: [],
      complete: true,
      opened: [...this.#texts.values()].map(snapshot),
      type: "files",
    };
  }

  targets(changes: readonly Change[]): readonly Target<Location>[] {
    return changes.flatMap((change) => {
      const file = this.#texts.get(change.path);
      if (file === undefined || file.version !== change.version) {
        return [];
      }
      return [{ change, file }];
    });
  }
}
