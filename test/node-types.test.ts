import { describe, expect, it } from "vitest";
import {
  kindsTarget,
  nodeKinds,
  nodeTypes,
  operations,
  operationsTarget,
  oxcOperationsTarget,
  oxcTypesTarget,
  target,
} from "../scripts/node-types.ts";
import { readFile } from "node:fs/promises";

describe("node types", () => {
  it("are the generator's output for the installed oxc types", async () => {
    expect(await readFile(target, "utf8")).toBe(await nodeTypes());
    expect(await readFile(kindsTarget, "utf8")).toBe(await nodeKinds());
    const generated = await operations();
    expect(await readFile(operationsTarget, "utf8")).toBe(generated.types);
    expect(await readFile(oxcOperationsTarget, "utf8")).toBe(generated.oxc);
    expect(await readFile(oxcTypesTarget, "utf8")).toBe(generated.names);
  });
});
