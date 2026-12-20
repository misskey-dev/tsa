import { declarations, printed } from "./node-types/declarations.ts";
import { dirname, join } from "node:path";
import { nodeKinds } from "./node-types/kinds.ts";
import { operations } from "./node-types/operations.ts";
import { writeFile } from "node:fs/promises";

export { nodeKinds, operations };

export const target = join(
  import.meta.dirname,
  "..",
  "packages",
  "runtime",
  "src",
  "node-types.ts",
);

export const kindsTarget = join(dirname(target), "node-kinds.ts");

export const operationsTarget = join(dirname(target), "operations.ts");

export const oxcOperationsTarget = join(
  import.meta.dirname,
  "..",
  "packages",
  "oxc",
  "src",
  "generated",
  "operations.ts",
);

export const oxcTypesTarget = join(dirname(oxcOperationsTarget), "types.ts");

export const nodeTypes = async (): Promise<string> =>
  printed("node-types.ts", await declarations());

if (import.meta.main) {
  await writeFile(target, await nodeTypes());
  await writeFile(kindsTarget, await nodeKinds());
  const generated = await operations();
  await writeFile(operationsTarget, generated.types);
  await writeFile(oxcOperationsTarget, generated.oxc);
  await writeFile(oxcTypesTarget, generated.names);
}
