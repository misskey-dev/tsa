#!/usr/bin/env node
import * as plugin from "../src/plugin.ts";
import { type Options, format } from "prettier";
import { argv, stdin, stdout } from "node:process";
import { text } from "node:stream/consumers";

const [, , given = "{}"] = argv;
const options: Options = JSON.parse(given);
const source = await text(stdin);
const formatted = async (): Promise<string> => {
  try {
    return await format(source, { ...options, parser: "tsa", plugins: [plugin] });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return source;
    }
    throw error;
  }
};
stdout.write(await formatted());
