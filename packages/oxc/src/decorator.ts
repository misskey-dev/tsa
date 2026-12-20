import * as functions from "./functions.ts";
import { type Connectable, type Runtime, type Types, implement } from "@misskey-dev/tsa-runtime";
import { withoutParentheses } from "./parentheses.ts";

type Connected = Connectable<Types>;

export interface Options {
  readonly preserveParens?: boolean;
}

const connection =
  (operations: Runtime<Types>) =>
  (value: Connected): void => {
    implement(value, operations);
  };

const preserving = connection(functions);

const omitting = connection({ ...functions, ...withoutParentheses });

export function oxc(options: Options): (value: Connected) => void;
export function oxc(value: Connected): void;
export function oxc(target: Connected | Options): ((value: Connected) => void) | undefined {
  if (typeof target === "function") {
    preserving(target);
    return undefined;
  }
  if (target.preserveParens === false) {
    return omitting;
  }
  return preserving;
}
