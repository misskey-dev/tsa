import * as functions from "./runtime-functions.ts";
import { type Connectable, type Runtime, implement } from "@misskey-dev/tsa-runtime";
import type { TypeScript } from "./types.ts";
import { predicates } from "./predicates.ts";

const operations: Runtime<TypeScript> = { ...functions, ...predicates };

export const typescript = (value: Connectable<TypeScript>): void => {
  implement(value, operations);
};
