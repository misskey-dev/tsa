import type { Comment, Construct, Hole, Node, Span } from "./parser.ts";
import type { estree } from "@misskey-dev/tsa-runtime";

export type { Comment, Construct, Hole, Node, Span };

export interface Site {
  readonly construct: Construct;
  readonly goal: string;
  readonly holes: readonly Hole[];
  readonly comments: readonly Comment[];
  readonly text: string;
}

export type LabelledHole = Hole & { readonly kind: "Wildcard"; readonly label: Node };

export type ValueHole = (Hole & { readonly kind: "Expression" | "Spread" }) | LabelledHole;

export type CaptureHole = Hole & { readonly kind: "Capture" | "SpreadCapture" };

export type SiteFailureKind =
  | "CaptureType"
  | "ElementCount"
  | "HoleTypeForm"
  | "PatternHoleInQuote"
  | "QuoteHoleInPattern"
  | "RestPosition"
  | "SlotMismatch"
  | "SpreadOutsideList"
  | "TypedHoleMismatch"
  | "UnknownGoal"
  | "ValueHoleInPattern";

export interface Code {
  readonly runtime: () => estree.Expression;
  readonly type: (name: string) => estree.TSType;
  readonly hole: (node: Node) => Hole | undefined;
  readonly value: (hole: ValueHole) => estree.Expression;
  readonly capture: (
    hole: CaptureHole,
    value: estree.Expression,
    type: estree.TSType,
    goals?: readonly string[],
  ) => estree.Expression;
  readonly module: (name: string, initializer: estree.Expression) => estree.IdentifierReference;
  readonly fail: (range: Span, kind: SiteFailureKind, argument: string) => never;
}

export class SiteFailure extends Error {
  readonly range: Span;

  readonly kind: SiteFailureKind;

  readonly argument: string;

  constructor(range: Span, kind: SiteFailureKind, argument: string) {
    super();
    this.range = range;
    this.kind = kind;
    this.argument = argument;
  }
}
