import * as estree from "prettier/plugins/estree";
import { type AstPath, type Doc, type ParserOptions, type Printer, doc, util } from "prettier";
import { type Tree, isTree } from "./parse.ts";
import { declarations, lineSeparatedGoals, verbatimGoals } from "./goals.ts";
import { Defect } from "@misskey-dev/tsa-runtime";

const { breakParent, group, hardline, ifBreak, indent, join, label, line } = doc.builders;

export type Print = Parameters<Printer<Tree>["print"]>[2];

type Options = ParserOptions<Tree>;

interface Element {
  readonly node: Tree | null;
  readonly doc: Doc;
}

export const estreePrinter = estree.printers.estree as Required<Printer<Tree>>;

const typeScriptOptions = new WeakMap<Options, Options>();

export const asTypeScript = (options: Options): Options => {
  let found = typeScriptOptions.get(options);
  if (found === undefined) {
    found = { ...options, filepath: "tsa.ts" };
    typeScriptOptions.set(options, found);
  }
  return found;
};

const isEmpty = (printed: Doc): boolean =>
  printed === "" || (Array.isArray(printed) && printed.every((part) => isEmpty(part)));

const isLine = (part: Doc): boolean =>
  typeof part === "object" &&
  !Array.isArray(part) &&
  part.type === "line" &&
  part.hard !== true &&
  part.soft !== true;

const printVerbatim = (node: Tree, text: string): Doc => {
  const body = text.slice((node.opening as number) + 1, node.end - 1).trim();
  if (node.goal === "Hashbang") {
    return ["{ ", body, hardline, "}"];
  }
  if (body === "") {
    return "{}";
  }
  return ["{ ", doc.utils.replaceEndOfLine(body), " }"];
};

const printDangling = (path: AstPath<Tree>, options: Options): Doc => {
  const parts: Doc[] = [];
  if (path.node.comments !== undefined) {
    path.call(
      (comments) =>
        comments.each((comment) => {
          const value = comment.node;
          if (value.marker === "body") {
            value.printed = true;
            const printed = estreePrinter.printComment(comment, options);
            if (value.type === "Line") {
              parts.push([printed, breakParent]);
            } else {
              parts.push(printed);
            }
          }
        }),
      "comments",
    );
  }
  if (parts.length === 0) {
    return "{}";
  }
  return group(["{", indent([line, join(line, parts)]), line, "}"]);
};

const printEach = (path: AstPath<Tree>, print: Print): readonly Element[] => {
  const key = path.node.tsaKey as string;
  const value = (path.node.host as Tree)[key];
  if (!Array.isArray(value)) {
    return [{ doc: print(["host", key]), node: value as Tree }];
  }
  return (value as readonly (Tree | null)[]).map((node, index) => {
    if (node === null) {
      return { doc: "", node };
    }
    if (node.type === "EmptyStatement") {
      return { doc: ";", node };
    }
    return { doc: print(["host", key, index]), node };
  });
};

const printFlag = (flag: unknown, text: string): Doc => {
  if (flag === true) {
    return text;
  }
  return "";
};

const finish = (goal: string, { node, doc: printed }: Element): Doc => {
  if (node === null) {
    return printed;
  }
  if (goal === "ExportDefaultDeclarationKind" && !declarations.has(node.type)) {
    return [printed, ";"];
  }
  if (goal === "TSEmptyBodyFunctionExpression") {
    return [printFlag(node.async, "async "), printFlag(node.generator, "*"), printed];
  }
  return printed;
};

const printNamedSpecifiers = (grouped: Doc[]): Doc[] => {
  if (grouped.length === 0) {
    return [];
  }
  return [group(["{", indent([line, join([",", line], grouped)]), line, "}"])];
};

const printSpecifiers = (elements: readonly Element[], docs: readonly Doc[]): Doc => {
  const named = (element: Element): boolean => element.node?.type === "ImportSpecifier";
  const standalone = docs.filter((_, index) => !named(elements[index]));
  const grouped = docs.filter((_, index) => named(elements[index]));
  return join(", ", [...standalone, ...printNamedSpecifiers(grouped)]);
};

const printLineBreak = (previous: Element, text: string): Doc => {
  if (util.isNextLineEmpty(text, previous.node!.end)) {
    return [hardline, hardline];
  }
  return line;
};

const printLines = (elements: readonly Element[], docs: readonly Doc[], text: string): Doc =>
  docs.map((printed, index) => {
    if (index === 0) {
      return printed;
    }
    return [printLineBreak(elements[index - 1]!, text), printed];
  });

const printCommas = (list: boolean, elements: readonly Element[], docs: Doc[]): Doc => {
  const last = elements.at(-1)!.node;
  let trailing: Doc = "";
  if (list) {
    if (last === null) {
      trailing = ",";
    } else if (last.type !== "RestElement") {
      trailing = ifBreak(",", "");
    }
  }
  return [join([",", line], docs), trailing];
};

const keptElements = (node: Tree, printed: readonly Element[]): readonly Element[] => {
  if (node.goal === "Statement" && node.list === true) {
    return printed.filter((element) => element.node?.type !== "EmptyStatement");
  }
  return printed;
};

const printContents = (
  node: Tree,
  elements: readonly Element[],
  docs: Doc[],
  text: string,
): Doc => {
  if (node.goal === "ImportDeclarationSpecifier") {
    return printSpecifiers(elements, docs);
  }
  if (lineSeparatedGoals.has(node.goal as string)) {
    return printLines(elements, docs, text);
  }
  return printCommas(node.list === true, elements, docs);
};

const printElements = (path: AstPath<Tree>, print: Print, options: Options): Doc => {
  const text = options.originalText;
  const { node } = path;
  const goal = node.goal as string;
  const elements = keptElements(node, printEach(path, print));
  const docs = elements.map((element) => finish(goal, element));
  if (elements.every((element, index) => element.node !== null && isEmpty(docs[index]))) {
    return printDangling(path, options);
  }
  const first = elements[0]?.node?.start ?? (node.opening as number);
  return group(["{", indent([line, printContents(node, elements, docs, text)]), line, "}"], {
    shouldBreak: util.hasNewlineInRange(text, node.opening as number, first),
  });
};

const printBody = (path: AstPath<Tree>, print: Print, options: Options): Doc => {
  if (verbatimGoals.has(path.node.goal as string)) {
    return printVerbatim(path.node, options.originalText);
  }
  return printElements(path, print, options);
};

export const printConstruct = (path: AstPath<Tree>, options: Options, print: Print): Doc => {
  const parts: Doc[] = ["#"];
  if (path.node.tsaType !== null) {
    parts.push(["<", print("tsaType"), ">"]);
  }
  parts.push(printBody(path, print, options));
  return label({ embed: true, hug: true }, parts);
};

const printHoleContent = (path: AstPath<Tree>, print: Print): Doc => {
  const { node } = path;
  switch (node.kind) {
    case "Expression":
      return print(["content", "expression"]);
    case "Spread":
      return ["...", print(["content", "argument"])];
    case "Capture":
      return [node.declaration as string, " ", print("binding")];
    case "SpreadCapture":
      return ["...", node.declaration as string, " ", print("binding")];
    case "Wildcard":
      return "void";
    default:
      return "...";
  }
};

const printDecorators = (path: AstPath<Tree>, print: Print): Doc => {
  const { decorators } = path.node;
  if (!Array.isArray(decorators) || decorators.length === 0) {
    return "";
  }
  const printed = decorators.map((_, index) => print(["decorators", index]));
  return [join(" ", printed), " "];
};

export const printHole = (path: AstPath<Tree>, print: Print): Doc => {
  const { node } = path;
  const parts: Doc[] = [printDecorators(path, print), "#"];
  if (node.tsaType !== null) {
    parts.push(["<", print("tsaType"), ">"]);
  }
  parts.push("(");
  if (isTree(node.tsaLabel)) {
    parts.push(print("tsaLabel"), ": ");
  }
  parts.push(printHoleContent(path, print), ")");
  if (node.optional === true) {
    parts.push("?");
  }
  if (isTree(node.typeAnnotation)) {
    parts.push(print("typeAnnotation"));
  }
  return parts;
};

const operatorDistance = 2;

export const printBinary = (
  path: AstPath<Tree>,
  options: Options,
  print: Print,
  args: unknown,
): Doc => {
  const matched = new Set<Doc>();
  const intercept: Print = (selector, selectorArgs) => {
    const printed = print(selector, selectorArgs);
    if (path.node.tsaMatch === true && selector === "right") {
      matched.add(printed);
    }
    return printed;
  };
  const printed = estreePrinter.print(path, asTypeScript(options), intercept, args);
  doc.utils.traverseDoc(printed, (part) => {
    if (!Array.isArray(part)) {
      return;
    }
    for (const [index, item] of part.entries()) {
      if (matched.has(item) && part[index - operatorDistance] === "<" && isLine(part[index - 1]!)) {
        part[index - operatorDistance] = "#=";
        part[index - 1] = " ";
        matched.delete(item);
      }
    }
  });
  if (matched.size > 0) {
    throw new Defect();
  }
  return printed;
};

export const quotes = (body: Tree): boolean =>
  body.type === "TsaConstruct" ||
  (body.type === "ArrowFunctionExpression" && quotes(body.body as Tree));

export const isLoneHole = (types: unknown): boolean => {
  if (!Array.isArray(types) || types.length !== 1) {
    return false;
  }
  const [type] = types as readonly Tree[];
  return type!.type === "TsaHole" || Array.isArray(type!.tsaHolePath);
};

export const attachInsideConstruct = (context: Tree): boolean => {
  const comment = context.comment as Tree;
  const enclosing = context.enclosingNode as Tree | undefined;
  if (
    enclosing?.type !== "TsaConstruct" ||
    comment.start < (enclosing.opening as number) ||
    context.precedingNode !== enclosing.tsaType
  ) {
    return false;
  }
  if (context.followingNode === undefined) {
    util.addDanglingComment(enclosing, comment, "body");
  } else {
    util.addLeadingComment(context.followingNode, comment);
  }
  return true;
};
