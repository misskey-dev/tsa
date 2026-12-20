import type { ParseOptions } from "@misskey-dev/tsa-oxc/parser";
import type { SearchLang } from "@misskey-dev/tsa-translator";

export const scriptExtensions = ["js", "mjs", "cjs", "jsx", "ts", "mts", "cts", "tsx"];

export const partialExtensions = ["vue", "astro", "svelte"];

export interface Section {
  readonly start: number;
  readonly end: number;
  readonly lang: SearchLang;
  readonly options: ParseOptions;
}

const unambiguousExtensions = new Set(["js", "jsx", "ts", "tsx"]);

const jsxExtensions = new Set(["jsx", "tsx"]);

const javascriptTypes = new Set([
  "module",
  "text/javascript",
  "application/javascript",
  "text/ecmascript",
  "application/ecmascript",
]);

const scriptOpen = "<script";

const scriptClose = "</script>";

const commentOpen = "<!--";

const commentClose = "-->";

const fence = "---";

const blank = /^\s*$/u;

const tagBoundary = /^[\s>]/u;

const componentScripts = 2;

const frontmatterFences = 2;

const attributePattern =
  /[\s/]*(?<name>[^\s=>/]+)(?:\s*=\s*(?:"(?<double>[^"]*)"|'(?<single>[^']*)'|(?<bare>[^\s"'>/][^\s>/]*)))?/uy;

const commented = (text: string, position: number): boolean => {
  const opened = text.lastIndexOf(commentOpen, position - commentOpen.length);
  if (opened === -1) {
    return false;
  }
  const closed = text.indexOf(commentClose, opened + commentOpen.length);
  return closed === -1 || closed + commentClose.length > position;
};

const scriptTag = (text: string, from: number): number | undefined => {
  for (
    let found = text.indexOf(scriptOpen, from);
    found !== -1;
    found = text.indexOf(scriptOpen, found + scriptOpen.length)
  ) {
    const position = found + scriptOpen.length;
    if (tagBoundary.test(text.slice(position, position + 1)) && !commented(text, position)) {
      return position;
    }
  }
  return undefined;
};

const tagEnd = (text: string, from: number): number | undefined => {
  let angles = 0;
  let braces = 0;
  let quote: string | undefined = undefined;
  for (let index = from; index < text.length; index += 1) {
    const character = text[index];
    if (quote !== undefined) {
      if (character === quote) {
        quote = undefined;
      }
    } else if (character === '"' || character === "'") {
      if (braces === 0) {
        quote = character;
      }
    } else if (character === "{") {
      braces += 1;
    } else if (character === "}") {
      braces = Math.max(braces - 1, 0);
    } else if (braces === 0 && character === "<") {
      angles += 1;
    } else if (braces === 0 && character === ">") {
      if (angles === 0) {
        return index;
      }
      angles -= 1;
    }
  }
  return undefined;
};

const attributes = (tag: string): ReadonlyMap<string, string | true> => {
  const found = new Map<string, string | true>();
  attributePattern.lastIndex = 0;
  for (let match = attributePattern.exec(tag); match !== null; match = attributePattern.exec(tag)) {
    const { bare, double, name = "", single } = match.groups ?? {};
    const key = name.toLowerCase();
    if (!found.has(key)) {
      found.set(key, double ?? single ?? bare ?? true);
    }
  }
  return found;
};

interface Block {
  readonly attributes: ReadonlyMap<string, string | true>;
  readonly start: number;
  readonly end: number;
  readonly next: number;
}

const scriptBlock = (text: string, from: number): Block | undefined => {
  const opened = scriptTag(text, from);
  if (opened === undefined) {
    return undefined;
  }
  const closed = tagEnd(text, opened);
  if (closed === undefined) {
    return undefined;
  }
  const start = closed + 1;
  const found = attributes(text.slice(opened, closed));
  if (text[closed - 1] === "/") {
    return { attributes: found, end: start, next: start, start };
  }
  const end = text.indexOf(scriptClose, start);
  if (end === -1) {
    return undefined;
  }
  return { attributes: found, end, next: end + scriptClose.length, start };
};

const searchLang = (extension: string): SearchLang => {
  if (jsxExtensions.has(extension)) {
    return "tsx";
  }
  return "ts";
};

const scriptOptions = (filename: string, extension: string, module: boolean): ParseOptions => {
  if (module) {
    return { filename: `${filename}.${extension}`, sourceType: "module" };
  }
  return { filename: `${filename}.${extension}` };
};

const vueSections = (text: string, filename: string): readonly Section[] => {
  const found: Section[] = [];
  for (
    let block = scriptBlock(text, 0);
    block !== undefined && found.length < componentScripts;
    block = scriptBlock(text, block.next)
  ) {
    const lang = block.attributes.get("lang");
    let extension = "mjs";
    if (typeof lang === "string") {
      extension = lang;
    }
    if (scriptExtensions.includes(extension)) {
      found.push({
        end: block.end,
        lang: searchLang(extension),
        options: scriptOptions(filename, extension, unambiguousExtensions.has(extension)),
        start: block.start,
      });
    }
  }
  return found;
};

const svelteSections = (text: string, filename: string): readonly Section[] => {
  const found: Section[] = [];
  for (
    let block = scriptBlock(text, 0);
    block !== undefined && found.length < componentScripts;
    block = scriptBlock(text, block.next)
  ) {
    const lang = block.attributes.get("lang");
    let extension = "mjs";
    if (typeof lang === "string" && scriptExtensions.includes(lang)) {
      extension = lang;
    }
    const module =
      unambiguousExtensions.has(extension) ||
      block.attributes.has("module") ||
      block.attributes.get("context") === "module";
    found.push({
      end: block.end,
      lang: searchLang(extension),
      options: scriptOptions(filename, extension, module),
      start: block.start,
    });
  }
  return found;
};

const isFence = (text: string, offset: number): boolean => {
  const lineStart = text.lastIndexOf("\n", offset - 1) + 1;
  let lineEnd = text.indexOf("\n", offset + fence.length);
  if (lineEnd === -1) {
    lineEnd = text.length;
  }
  return (
    blank.test(text.slice(lineStart, offset)) &&
    blank.test(text.slice(offset + fence.length, lineEnd))
  );
};

const fences = (text: string): readonly number[] => {
  const found: number[] = [];
  for (
    let offset = text.indexOf(fence);
    offset !== -1 && found.length < frontmatterFences;
    offset = text.indexOf(fence, offset + fence.length)
  ) {
    if (isFence(text, offset)) {
      found.push(offset);
    }
  }
  return found;
};

const javascriptType = (type: string | true | undefined): boolean => {
  if (typeof type !== "string") {
    return true;
  }
  const [essence = ""] = type.trim().split(";");
  const lowered = essence.trim().toLowerCase();
  return lowered === "" || javascriptTypes.has(lowered);
};

const astroSections = (text: string, filename: string): readonly Section[] => {
  const found: Section[] = [];
  const options = scriptOptions(filename, "ts", false);
  let from = 0;
  const [opening, closing] = fences(text);
  if (opening !== undefined && closing !== undefined && blank.test(text.slice(0, opening))) {
    found.push({ end: closing, lang: "ts", options, start: opening + fence.length });
    from = closing + fence.length;
  }
  for (
    let block = scriptBlock(text, from);
    block !== undefined;
    block = scriptBlock(text, block.next)
  ) {
    if (javascriptType(block.attributes.get("type"))) {
      found.push({ end: block.end, lang: "ts", options, start: block.start });
    }
  }
  return found;
};

export const sections = (text: string, filename: string): readonly Section[] => {
  const extension = filename.slice(filename.lastIndexOf(".") + 1);
  if (extension === "vue") {
    return vueSections(text, filename);
  }
  if (extension === "svelte") {
    return svelteSections(text, filename);
  }
  if (extension === "astro") {
    return astroSections(text, filename);
  }
  return [{ end: text.length, lang: searchLang(extension), options: { filename }, start: 0 }];
};
