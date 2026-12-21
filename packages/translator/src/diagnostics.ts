import { Defect, nodeKinds } from "@misskey-dev/tsa-runtime";
import type { Diagnostic, ParseError, Span } from "./parser.ts";
import type { Derived } from "./derive.ts";

export interface TsaDiagnostic {
  readonly start: number;
  readonly end: number;
  readonly message: string;
  readonly code: number;
  readonly semantic: boolean;
}

export const diagnosticSource = "tsa";

export const unusedExpectDirective = {
  code: 36,
  message: "Unused '@ts-expect-error' directive.",
} as const;

const syntaxCode = 1;

const errorDiagnostics: Readonly<
  Record<
    string,
    {
      readonly code: number;
      readonly message: (argument: string, module: string) => string;
      readonly semantic?: true;
    }
  >
> = {
  AtomInType: {
    code: 5,
    message: (argument) => `'${argument}' cannot be used between '#<' and '>'.`,
  },
  AtomNotParsed: {
    code: 11,
    message: (argument) => `'${argument}' was not parsed.`,
  },
  CapturePlacement: {
    code: 18,
    message: () =>
      "'#= #<T>{...}' that binds names can only be used in an 'if' condition, alone or joined with '&&'.",
  },
  CaptureType: {
    code: 34,
    message: (argument) =>
      `Cannot infer the node type of '${argument}'. Write it, as in '#<Expression>(const x)'.`,
  },
  DuplicateCapture: {
    code: 23,
    message: (argument) => `Cannot redeclare block-scoped variable '${argument}'.`,
  },
  ElementCount: {
    code: 7,
    message: (argument) => `Expected exactly one '${argument}'. Use '${argument}[]' for a list.`,
  },
  ExtentMismatch: {
    code: 10,
    message: () => "Cannot determine where '#' ends.",
  },
  HoleOutsideBody: {
    code: 2,
    message: (argument) => `'${argument}' can only be used inside '#<T>{...}'.`,
  },
  HoleTypeForm: {
    code: 12,
    message: (argument) =>
      `'${argument}' is not a node type or a list of one, such as 'Expression' or 'Expression[]'.`,
  },
  NameCollision: {
    code: 30,
    message: (argument) =>
      `The emitted code needs the name '${argument}', which this file already declares.`,
  },
  NoDefaultExport: {
    code: 38,
    message: (_argument, module) => `Module '${module}' has no default export.`,
    semantic: true,
  },
  NoExportedMember: {
    code: 37,
    message: (argument, module) => `Module '${module}' has no exported member '${argument}'.`,
    semantic: true,
  },
  PatternHoleInQuote: {
    code: 8,
    message: (argument) => `'${argument}' can only be used in '#= #<T>{...}'.`,
  },
  QuoteHoleInPattern: {
    code: 9,
    message: (argument) => `'${argument}' cannot be used in '#= #<T>{...}'.`,
  },
  QuoteInsideBody: {
    code: 3,
    message: () => "'#<T>{...}' cannot be used directly inside another '#<T>{...}'.",
  },
  QuoteOutsideExpression: {
    code: 4,
    message: () => "'#<T>{...}' can only be used as an expression.",
  },
  QuoteOutsideMember: {
    code: 26,
    message: () => "'#<T>{...}' can only be used in the body or initializer of a class member.",
  },
  RestPosition: {
    code: 16,
    message: (argument) => `'${argument}' must be the last element of its list.`,
  },
  SlotMismatch: {
    code: 14,
    message: (argument) => `'${argument}' does not correspond to a single node.`,
  },
  SpreadOutsideList: {
    code: 15,
    message: (argument) =>
      `'${argument}' can only be used in a list, such as call arguments or array elements.`,
  },
  TypedHoleMismatch: {
    code: 13,
    message: (argument) => `'${argument}' cannot appear here.`,
  },
  UninferredGoal: {
    code: 40,
    message: () => "Cannot infer the node type of '#{...}'. Write it, as in '#<Expression>{...}'.",
  },
  UnknownGoal: {
    code: 6,
    message: (argument) => `Cannot find node type '${argument}'.`,
  },
  Unreadable: {
    code: 39,
    message: (argument) => `'${argument}' cannot be read as a single node.`,
  },
  UnsupportedGoal: {
    code: 24,
    message: (argument) => `'${argument}' is not supported in '#<T>{...}'.`,
  },
  ValueHoleInDeclare: {
    code: 33,
    message: () => "'#(...)' in '@declare(...)' can only stand for a module name.",
  },
  ValueHoleInPattern: {
    code: 35,
    message: (argument) => `'${argument}' cannot be compared with a value here.`,
  },
};

export const errorDiagnostic = (
  kind: string,
  range: Span,
  argument: string,
  module = "",
): TsaDiagnostic => {
  if (!Object.hasOwn(errorDiagnostics, kind)) {
    throw new Defect();
  }
  const described = errorDiagnostics[kind];
  return {
    code: described.code,
    end: range.end,
    message: described.message(argument, module),
    semantic: described.semantic ?? false,
    start: range.start,
  };
};

const syntaxDiagnostic = (diagnostic: Diagnostic): TsaDiagnostic => {
  const [label] = diagnostic.labels;
  return {
    code: syntaxCode,
    end: label?.end ?? 0,
    message: diagnostic.message,
    semantic: false,
    start: label?.start ?? 0,
  };
};

const names: Readonly<Record<string, readonly (string | null)[]>> = nodeKinds.names;

const errorKind = (error: ParseError): string => {
  if (
    error.kind === "UnknownGoal" &&
    error.name !== null &&
    (names[error.name.name] ?? []).some((member) => member !== null)
  ) {
    return "UnsupportedGoal";
  }
  return error.kind;
};

const errorArgument = (error: ParseError): Span => {
  if (error.kind === "ElementCount" && error.name !== null) {
    return error.name;
  }
  return error;
};

export const diagnose = (source: string, derived: Derived): readonly TsaDiagnostic[] => [
  ...derived.diagnostics.map((diagnostic) => syntaxDiagnostic(diagnostic)),
  ...derived.errors.map((error) => {
    const { start, end } = errorArgument(error);
    return errorDiagnostic(errorKind(error), error, source.slice(start, end));
  }),
  ...derived.failures.map((failure) =>
    errorDiagnostic(failure.kind, failure, failure.argument, failure.module),
  ),
];
