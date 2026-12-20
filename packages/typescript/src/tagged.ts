import { kindTag } from "@misskey-dev/tsa-runtime";
import { valueKinds } from "./kinds.ts";

export const tagIn = (value: unknown, types: ReadonlySet<unknown>): boolean =>
  valueKinds(value).some((kind) => types.has(kindTag(kind)));
