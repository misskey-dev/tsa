import { nodeKinds, predicateName } from "@misskey-dev/tsa-runtime";
import type { O } from "./common.ts";
import { plays } from "./kinds.ts";

type Predicates = Pick<O, Extract<keyof O, `is${string}`>>;

const tags = new Set(Object.values(nodeKinds.interfaces).map(({ type }) => type));

export const predicates = Object.fromEntries(
  [...tags].map((tag) => [predicateName(tag), (value: unknown): boolean => plays(value, tag)]),
) as unknown as Predicates;
