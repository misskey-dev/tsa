import { NotTranslatable } from "./error.ts";
import { readFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import { translateFile } from "./load.ts";

interface Location {
  readonly file: string;
  readonly line?: number;
  readonly column?: number;
  readonly lineText?: string;
}

interface Message {
  readonly text: string;
  readonly location: Location;
  readonly detail?: unknown;
}

type Loaded = { readonly contents: string; readonly loader: "js" } | { readonly errors: Message[] };

interface Build {
  onLoad: (
    options: { readonly filter: RegExp; readonly namespace: string },
    callback: (args: { readonly path: string }) => Promise<Loaded>,
  ) => void;
}

const lineBreak = /\r\n?|[\n\u2028\u2029]/u;

export const tsa = () => ({
  name: "tsa",
  setup(build: Build) {
    build.onLoad({ filter: /\.tsa$/, namespace: "file" }, async (args) => {
      const source = await readFile(args.path, "utf8");
      let code: string | undefined = undefined;
      try {
        code = translateFile(source, args.path);
      } catch (error) {
        if (!(error instanceof NotTranslatable)) {
          throw error;
        }
        const lines = source.split(lineBreak);
        return {
          errors: error.diagnostics.map((diagnostic) => {
            const lineText = lines[diagnostic.line - 1] ?? "";
            return {
              location: {
                column: new TextEncoder().encode(lineText.slice(0, diagnostic.column - 1)).length,
                file: args.path,
                line: diagnostic.line,
                lineText,
              },
              text: diagnostic.message,
            };
          }),
        };
      }
      try {
        return { contents: stripTypeScriptTypes(code), loader: "js" };
      } catch (error) {
        if (!(error instanceof SyntaxError)) {
          throw error;
        }
        return {
          errors: [{ detail: error, location: { file: args.path }, text: error.message }],
        };
      }
    });
  },
});
