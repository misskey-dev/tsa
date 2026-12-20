#!/usr/bin/env node
import { FrameReader, frameBody, isObject } from "../src/json-rpc.ts";
import {
  type StartedScript,
  packageDirectories,
  startScriptInSandbox,
} from "@misskey-dev/tsa-sandbox/script";
import { extname, join } from "node:path";

const script = join(import.meta.dirname, `content-mapper${extname(import.meta.filename)}`);
const reads = await packageDirectories(import.meta.url);

interface Child {
  readonly started: StartedScript;
  readonly next: () => Promise<string | undefined>;
}

const start = async (): Promise<Child> => {
  const started = await startScriptInSandbox(reads, script);
  started.child.stderr!.pipe(process.stderr);
  const reader = new FrameReader();
  const bodies: string[] = [];
  const waiting: ((body: string | undefined) => void)[] = [];
  started.child.stdout!.on("data", (chunk: Uint8Array) => {
    for (const body of reader.push(chunk)) {
      const resolve = waiting.shift();
      if (resolve === undefined) {
        bodies.push(body);
      } else {
        resolve(body);
      }
    }
  });
  started.child.once("close", () => {
    for (const resolve of waiting.splice(0)) {
      resolve(undefined);
    }
  });
  const next = (): Promise<string | undefined> => {
    const body = bodies.shift();
    if (body !== undefined) {
      return Promise.resolve(body);
    }
    return new Promise((resolve) => {
      waiting.push(resolve);
    });
  };
  return { next, started };
};

const parsed = (body: string): unknown => {
  try {
    return JSON.parse(body);
  } catch {
    return undefined;
  }
};

const answered = (message: unknown): boolean =>
  !(isObject(message) && typeof message.method === "string" && !("id" in message));

interface Session {
  readonly child: Child;
  exited: boolean;
  readonly exit: (code: Promise<number>) => void;
}

const forward = async (session: Session, body: string): Promise<void> => {
  if (session.exited) {
    return;
  }
  const message = parsed(body);
  session.child.started.child.stdin!.write(frameBody(body));
  if (answered(message)) {
    const response = await session.child.next();
    if (response === undefined) {
      session.exited = true;
      session.exit(session.child.started.closed);
      return;
    }
    process.stdout.write(frameBody(response));
  }
};

const read = async (session: Session): Promise<number> => {
  const reader = new FrameReader();
  let forwarded = Promise.resolve();
  for await (const chunk of process.stdin) {
    for (const body of reader.push(chunk as Uint8Array)) {
      forwarded = forwarded.then(() => forward(session, body));
    }
  }
  await forwarded;
  session.child.started.child.stdin!.end();
  return session.child.started.closed;
};

const serve = async (): Promise<number> => {
  const { promise: exited, resolve: exit } = Promise.withResolvers<number>();
  const session: Session = { child: await start(), exit, exited: false };
  const code = await Promise.race([read(session), exited]);
  process.stdin.destroy();
  return code;
};

process.exitCode = await serve();
