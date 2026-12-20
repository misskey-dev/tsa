import { type LoadFnOutput, registerHooks, stripTypeScriptTypes } from "node:module";
import { fileURLToPath } from "node:url";
import { translateFile } from "./load.ts";

const sourceText = (source: LoadFnOutput["source"]): string => {
  if (typeof source === "string") {
    return source;
  }
  return new TextDecoder().decode(source);
};

registerHooks({
  load(url, context, nextLoad) {
    const location = new URL(url);
    if (location.protocol !== "file:" || !location.pathname.endsWith(".tsa")) {
      return nextLoad(url, context);
    }
    const { source } = nextLoad(url, { ...context, format: "module" });
    const text = sourceText(source);
    return {
      format: "module",
      shortCircuit: true,
      source: stripTypeScriptTypes(translateFile(text, fileURLToPath(location)), {
        sourceUrl: location.href,
      }),
    };
  },
});
