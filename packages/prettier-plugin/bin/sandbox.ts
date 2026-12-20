#!/usr/bin/env node
import { extname, join } from "node:path";
import { runScriptInSandbox } from "@misskey-dev/tsa-sandbox/script";

const [, , ...args] = process.argv;

process.exitCode = await runScriptInSandbox(
  import.meta.url,
  join(import.meta.dirname, `format${extname(import.meta.filename)}`),
  args,
);
