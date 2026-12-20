#!/usr/bin/env node
import { FrameReader, createContentMapper, frame } from "../src/content-mapper.ts";

const handle = createContentMapper();
const reader = new FrameReader();

for await (const chunk of process.stdin) {
  for (const body of reader.push(chunk)) {
    const response = handle(body);
    if (response) {
      process.stdout.write(frame(response));
    }
  }
}
