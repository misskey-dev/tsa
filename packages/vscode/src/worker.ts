import { type Arms, finder } from "./find.ts";
import { type Preview, lineStarts, preview } from "./preview.ts";
import type { SearchLang } from "@misskey-dev/tsa-translator";
import { load } from "#tsa";
import { message } from "./message.ts";

export interface Snapshot {
  readonly filename: string;
  readonly path: string;
  readonly relative: string;
  readonly root: string;
  readonly text: string;
  readonly version: number;
}

export interface Batch {
  readonly files: readonly Snapshot[];
  readonly module: WebAssembly.Module;
  readonly searches: ReadonlyMap<SearchLang, string>;
}

export interface FileReport {
  readonly error?: string;
  readonly hits: readonly Preview[];
  readonly path: string;
  readonly relative: string;
  readonly root: string;
  readonly version: number;
}

export interface Done {
  readonly done: true;
  readonly error?: string;
}

export type WorkerMessage = Done | FileReport;

const post = (posted: WorkerMessage): void => {
  postMessage(posted);
};

const imported = async ([lang, url]: readonly [SearchLang, string]): Promise<
  readonly [SearchLang, Arms]
> => {
  const { default: factory }: { readonly default: Arms } = await import(url);
  return [lang, factory];
};

const serve = async ({ files, module, searches }: Batch): Promise<void> => {
  load(module);
  const find = finder(new Map(await Promise.all([...searches].map(imported))));
  for (const { filename, path, relative, root, text, version } of files) {
    try {
      const { error, hits } = find(text, filename);
      if (error !== undefined || hits.length > 0) {
        const starts = lineStarts(text);
        post({
          error,
          hits: hits.map((hit) => preview(text, starts, hit)),
          path,
          relative,
          root,
          version,
        });
      }
    } catch (error) {
      post({ error: message(error), hits: [], path, relative, root, version });
    }
  }
};

addEventListener(
  "message",
  ({ data }: MessageEvent<Batch>) => {
    serve(data).then(
      () => {
        post({ done: true });
      },
      (error: unknown) => {
        post({ done: true, error: message(error) });
      },
    );
  },
  { once: true },
);
