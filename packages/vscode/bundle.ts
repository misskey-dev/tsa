import entries, { dist, notices } from "./rolldown.config.ts";
import { build } from "rolldown";
import { join } from "node:path";
import { writeFile } from "node:fs/promises";

await Promise.all(
  (await notices(await build([...entries]))).map(({ fileName, source }) =>
    writeFile(join(dist, fileName), source),
  ),
);
