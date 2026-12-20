import type { Batch, FileReport, Snapshot, WorkerMessage } from "./worker.ts";
import { type Failure, type Translations, translations } from "./translations.ts";
import { type Query, sameMatches } from "./results.ts";
import { eventMessage, message } from "./message.ts";
import type { SearchLang } from "@misskey-dev/tsa-translator";
import { load } from "#tsa";
import { sections } from "./sections.ts";

export type HostCommand =
  | {
      readonly type: "files";
      readonly closed: readonly string[];
      readonly complete: boolean;
      readonly opened: readonly Snapshot[];
    }
  | { readonly type: "cancel" }
  | { readonly type: "load"; readonly engine: string; readonly module: WebAssembly.Module }
  | {
      readonly type: "query";
      readonly generation: number;
      readonly limit: number;
      readonly pattern: string;
      readonly replacement: string | null;
    }
  | { readonly type: "scope"; readonly paths: readonly string[] | null };

export type HostMessage =
  | { readonly type: "reset"; readonly id: number; readonly refresh: boolean }
  | { readonly type: "failures"; readonly id: number; readonly failures: readonly Failure[] }
  | { readonly type: "error"; readonly id: number; readonly error: string }
  | {
      readonly type: "done";
      readonly id: number;
      readonly canceled: boolean;
      readonly limitHit: boolean;
    }
  | (FileReport & { readonly type: "file"; readonly id: number });

interface Loaded {
  readonly engine: string;
  readonly module: WebAssembly.Module;
}

const texts = new Map<string, Snapshot>();
const langs = new Map<string, ReadonlySet<SearchLang>>();
const workers = new Set<Worker>();
let query: Query = { generation: 0, pattern: "", replacement: null };
let limit = 0;
let counted = 0;
let limited = false;
let scope: ReadonlySet<string> | undefined = undefined;
let searched: Query | undefined = undefined;
let loaded: Loaded | undefined = undefined;
let listed = false;
let urls: readonly string[] = [];
let current = 0;
let scheduled = false;

const post = (posted: HostMessage): void => {
  postMessage(posted);
};

const stop = (): void => {
  for (const worker of workers) {
    worker.terminate();
  }
  workers.clear();
  for (const url of urls) {
    URL.revokeObjectURL(url);
  }
  urls = [];
};

const finish = (id: number): void => {
  if (workers.size === 0) {
    post({ canceled: false, id, limitHit: false, type: "done" });
  }
};

const report = (id: number, file: FileReport): void => {
  if (limited) {
    return;
  }
  if (counted + file.hits.length <= limit) {
    counted += file.hits.length;
    post({ ...file, id, type: "file" });
    return;
  }
  limited = true;
  const hits = file.hits.slice(0, Math.max(limit - counted, 0));
  counted += hits.length;
  if (hits.length > 0) {
    post({ ...file, hits, id, type: "file" });
  }
  stop();
  post({ canceled: false, id, limitHit: true, type: "done" });
};

const retire = (id: number, worker: Worker): void => {
  worker.terminate();
  if (workers.delete(worker)) {
    finish(id);
  }
};

const spawn = (id: number, engine: string, batch: Batch): void => {
  const worker = new Worker(engine, { type: "module" });
  workers.add(worker);
  worker.addEventListener("message", ({ data }: MessageEvent<WorkerMessage>) => {
    if (!("done" in data)) {
      report(id, data);
      return;
    }
    if (data.error !== undefined) {
      post({ error: data.error, id, type: "error" });
    }
    retire(id, worker);
  });
  worker.addEventListener("error", (event) => {
    post({ error: eventMessage(event), id, type: "error" });
    retire(id, worker);
  });
  worker.postMessage(batch);
};

const translated = (
  id: number,
  pattern: string,
  replacement: string | null,
  needed: ReadonlySet<SearchLang>,
): Translations | undefined => {
  try {
    return translations(pattern, replacement, needed);
  } catch (error) {
    post({ error: message(error), id, type: "error" });
    return undefined;
  }
};

const run = (): void => {
  stop();
  current += 1;
  const id = current;
  const { pattern, replacement } = query;
  const refresh = sameMatches(searched, query);
  searched = query;
  counted = 0;
  limited = false;
  post({ id, refresh, type: "reset" });
  if (loaded === undefined || pattern.trim() === "") {
    finish(id);
    return;
  }
  if (!listed) {
    return;
  }
  const needed = new Set<SearchLang>();
  for (const found of langs.values()) {
    for (const lang of found) {
      needed.add(lang);
    }
  }
  const result = translated(id, pattern, replacement, needed);
  if (result === undefined) {
    finish(id);
    return;
  }
  const { codes, failures } = result;
  if (failures.length > 0) {
    post({ failures, id, type: "failures" });
  }
  const searches = new Map<SearchLang, string>();
  for (const [lang, code] of codes) {
    searches.set(lang, URL.createObjectURL(new Blob([code], { type: "text/javascript" })));
  }
  urls = [...searches.values()];
  const files = [...texts.values()].filter(
    ({ path }) =>
      (scope === undefined || scope.has(path)) &&
      [...(langs.get(path) ?? [])].some((lang) => searches.has(lang)),
  );
  const count = Math.min(navigator.hardwareConcurrency, files.length);
  for (let index = 0; index < count; index += 1) {
    spawn(id, loaded.engine, {
      files: files.filter((_file, position) => position % count === index),
      module: loaded.module,
      searches,
    });
  }
  finish(id);
};

const schedule = (): void => {
  if (scheduled || loaded === undefined) {
    return;
  }
  scheduled = true;
  setTimeout(() => {
    scheduled = false;
    run();
  });
};

addEventListener("message", ({ data }: MessageEvent<HostCommand>) => {
  if (data.type === "load") {
    load(data.module);
    loaded = {
      engine: URL.createObjectURL(new Blob([data.engine], { type: "text/javascript" })),
      module: data.module,
    };
  } else if (data.type === "files") {
    const opened = new Set(data.opened.map(({ path }) => path));
    const closed = [...data.closed];
    if (data.complete) {
      closed.push(...[...texts.keys()].filter((path) => !opened.has(path)));
      listed = true;
    }
    for (const path of closed) {
      texts.delete(path);
      langs.delete(path);
    }
    for (const file of data.opened) {
      if (texts.get(file.path)?.version !== file.version) {
        texts.set(file.path, file);
        langs.set(file.path, new Set(sections(file.text, file.filename).map(({ lang }) => lang)));
      }
    }
  } else if (data.type === "cancel") {
    if (workers.size > 0) {
      stop();
      post({ canceled: true, id: current, limitHit: false, type: "done" });
    }
    return;
  } else if (data.type === "scope") {
    scope = undefined;
    if (data.paths !== null) {
      scope = new Set(data.paths);
    }
  } else {
    query = { generation: data.generation, pattern: data.pattern, replacement: data.replacement };
    ({ limit } = data);
  }
  schedule();
});
