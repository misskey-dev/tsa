import { type Plugin, type Printer, doc } from "prettier";
import { type Tree, parseTsa } from "./parse.ts";
import {
  asTypeScript,
  attachInsideConstruct,
  estreePrinter,
  isLoneHole,
  printBinary,
  printConstruct,
  printHole,
  quotes,
} from "./print.ts";

const { breakParent, label } = doc.builders;

const visitorKeys: Readonly<Record<string, string[]>> = {
  TsaBody: ["body"],
  TsaConstruct: ["tsaType", "host"],
  TsaHole: ["decorators", "tsaType", "content", "binding", "typeAnnotation"],
};

const handleComments = estreePrinter.handleComments as Required<
  NonNullable<Printer<Tree>["handleComments"]>
>;

const memberOperators: Readonly<Record<string, string>> = {
  TSIntersectionType: "& ",
  TSUnionType: "| ",
};

const printer: Printer<Tree> = {
  ...estreePrinter,
  canAttachComment(node, ...rest) {
    return (
      node.tsaHost !== true &&
      (estreePrinter.canAttachComment as (...args: unknown[]) => boolean)(node, ...rest)
    );
  },
  getVisitorKeys(node, nonTraversableKeys) {
    return visitorKeys[node.type] ?? estreePrinter.getVisitorKeys(node, nonTraversableKeys);
  },
  handleComments: {
    ...handleComments,
    endOfLine: (context, ...rest) =>
      attachInsideConstruct(context) || handleComments.endOfLine(context, ...rest),
    ownLine: (context, ...rest) =>
      attachInsideConstruct(context) || handleComments.ownLine(context, ...rest),
    remaining: (context, ...rest) =>
      attachInsideConstruct(context) || handleComments.remaining(context, ...rest),
  },
  print(path, options, print, args) {
    const { node } = path;
    switch (node.type) {
      case "TsaConstruct":
        return printConstruct(path, options, print);
      case "TsaHole":
        return printHole(path, print);
      case "BinaryExpression":
        return printBinary(path, options, print, args);
    }
    if (Array.isArray(node.tsaHolePath)) {
      const printed = print(node.tsaHolePath as (string | number)[]);
      if (node.tsaMember === true && !path.isLast) {
        return [printed, breakParent];
      }
      return printed;
    }
    if (Object.hasOwn(memberOperators, node.type) && isLoneHole(node.types)) {
      return [memberOperators[node.type], print(["types", 0])];
    }
    const printed = estreePrinter.print(path, asTypeScript(options), print, args);
    if (node.type === "ArrowFunctionExpression" && quotes(node.body as Tree)) {
      return label({ embed: true, hug: true }, printed);
    }
    return printed;
  },
};

export const languages: Plugin["languages"] = [
  { extensions: [".tsa"], name: "tsa", parsers: ["tsa"] },
];

export const parsers: Plugin<Tree>["parsers"] = {
  tsa: {
    astFormat: "tsa-estree",
    locEnd: (node) => node.end,
    locStart: (node) => node.start,
    parse: parseTsa,
  },
};

export const printers: Plugin<Tree>["printers"] = { "tsa-estree": printer };

export const defaultOptions: Plugin["defaultOptions"] = { printWidth: 100 };
