import { stripTypeScriptTypes } from "node:module";
import { translateFile } from "./load.ts";

export const tsa = () => ({
  enforce: "pre" as const,
  name: "tsa",
  transform(code: string, id: string) {
    if (!id.endsWith(".tsa")) {
      return null;
    }
    return { code: stripTypeScriptTypes(translateFile(code, id)), moduleType: "js" };
  },
});
