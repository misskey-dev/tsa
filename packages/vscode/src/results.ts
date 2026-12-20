import type { HostCommand, HostMessage } from "./host.ts";
import type { FileReport } from "./worker.ts";
import type { Preview } from "./preview.ts";

export interface Change {
  readonly hits: readonly {
    readonly end: number;
    readonly replacement: string;
    readonly start: number;
  }[];
  readonly path: string;
  readonly version: number;
}

export interface Query {
  readonly generation: number;
  readonly pattern: string;
  readonly replacement: string | null;
}

export interface Totals {
  readonly files: number;
  readonly hits: number;
  readonly replacements: number;
}

export interface SearchResults {
  readonly changes: (paths: readonly string[], hit: Preview | undefined) => readonly Change[];
  readonly dismiss: (path: string, hit: Preview | undefined) => readonly Preview[];
  readonly paths: () => readonly string[];
  readonly reports: () => readonly FileReport[];
  readonly take: (posted: HostMessage) => HostMessage | undefined;
  readonly totals: () => Totals;
}

const empty: Totals = { files: 0, hits: 0, replacements: 0 };

const tally = (totals: Totals, file: FileReport | undefined, sign: number): Totals => {
  if (file === undefined || file.hits.length === 0) {
    return totals;
  }
  const replacements = file.hits.filter(({ replacement }) => replacement !== undefined).length;
  return {
    files: totals.files + sign,
    hits: totals.hits + sign * file.hits.length,
    replacements: totals.replacements + sign * replacements,
  };
};

const lineKey = ({ after, before, match }: Preview): string =>
  JSON.stringify([before, match, after]);

export const searchResults = (): SearchResults => {
  const found = new Map<string, FileReport>();
  const dismissed = new Map<string, Map<string, number>>();
  const stale = new Set<string>();
  let current: number | undefined = undefined;
  let totals = empty;
  const store = (path: string, file: FileReport | undefined): void => {
    totals = tally(totals, found.get(path), -1);
    if (file === undefined) {
      found.delete(path);
    } else {
      found.set(path, file);
    }
    totals = tally(totals, file, 1);
  };
  const remember = (path: string, hits: readonly Preview[]): void => {
    const counts = dismissed.get(path) ?? new Map<string, number>();
    for (const hit of hits) {
      const key = lineKey(hit);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    dismissed.set(path, counts);
  };
  const kept = (file: FileReport): FileReport => {
    const counts = new Map(dismissed.get(file.path));
    const hits = file.hits.filter((hit) => {
      const key = lineKey(hit);
      const count = counts.get(key) ?? 0;
      counts.set(key, count - 1);
      return count <= 0;
    });
    return { ...file, hits };
  };
  return {
    changes: (paths, hit) =>
      paths.flatMap((path) => {
        const file = found.get(path);
        if (file === undefined) {
          return [];
        }
        const hits = file.hits.flatMap((each) => {
          const { end, replacement, start } = each;
          if (replacement === undefined || (hit !== undefined && hit !== each)) {
            return [];
          }
          return [{ end, replacement, start }];
        });
        return [{ hits, path, version: file.version }];
      }),
    dismiss: (path, hit) => {
      const file = found.get(path);
      if (file === undefined) {
        return [];
      }
      const hits = file.hits.filter((each) => hit !== undefined && hit !== each);
      remember(
        path,
        file.hits.filter((each) => !hits.includes(each)),
      );
      if (hits.length === 0) {
        store(path, undefined);
        return [];
      }
      store(path, { ...file, hits });
      return hits;
    },
    paths: () => [...found.keys()],
    reports: () => [...found.values()],
    take: (posted) => {
      if (posted.type === "reset") {
        current = posted.id;
        stale.clear();
        if (posted.refresh) {
          for (const path of found.keys()) {
            stale.add(path);
          }
        } else {
          found.clear();
          dismissed.clear();
          totals = empty;
        }
        return posted;
      }
      if (posted.id !== current) {
        return undefined;
      }
      if (posted.type === "done") {
        for (const path of stale) {
          store(path, undefined);
        }
        stale.clear();
      }
      if (posted.type !== "file") {
        return posted;
      }
      const file = kept(posted);
      if (file.hits.length === 0 && file.error === undefined) {
        return undefined;
      }
      stale.delete(file.path);
      store(file.path, file);
      return { ...file, id: posted.id, type: "file" };
    },
    totals: () => totals,
  };
};

export const sameMatches = (previous: Query | undefined, next: Query): boolean =>
  previous?.pattern === next.pattern && previous.generation === next.generation;

export const queryCommand = (
  pattern: string,
  replacement: string,
  generation: number,
  limit: number,
): Extract<HostCommand, { readonly type: "query" }> => {
  if (replacement === "") {
    return { generation, limit, pattern, replacement: null, type: "query" };
  }
  return { generation, limit, pattern, replacement, type: "query" };
};
