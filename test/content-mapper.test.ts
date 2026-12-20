import {
  FrameReader,
  MalformedHeader,
  createContentMapper,
  frame,
} from "@misskey-dev/tsa-content-mapper";
import { expect, it } from "vitest";
import { join } from "node:path";
import manifest from "../packages/content-mapper/package.json" with { type: "json" };
import { once } from "node:events";
import { spawn } from "node:child_process";

const root = join(import.meta.dirname, "..");
const nodeOptions = manifest.typescript.contentMapper.exec.slice(1, -1);
const encoder = new TextEncoder();
const allFeatures = 1048575;
const verbatim = 0;
const atom = 1;
const alias = 2;

const fileName = join(root, "test", "a.tsa");
const source =
  'import { Tsa } from "@misskey-dev/tsa-runtime";\nexport class Rule extends Tsa {\n  x(n: unknown) {\n    return n #= #<Expression>{ f(#(void)) };\n  }\n  y(x: unknown) {\n    return #<Expression>{ g(#(x)) };\n  }\n}\n';

type Segment = readonly [number, number, number, number, number, number?];

interface MappedOutput {
  readonly text: string;
  readonly extension: string;
  readonly mappings: readonly Segment[];
  readonly diagnosticDirectives?: { readonly directives: readonly (readonly number[])[] };
}

type TransformResult = MappedOutput & {
  readonly diagnostics: readonly {
    readonly messageText: string;
    readonly start: number;
    readonly length: number;
    readonly code: number;
  }[];
};

const session = (encoding: "utf-8" | "utf-16") => {
  const handle = createContentMapper();
  let id = 0;
  const call = (method: string, params: unknown) =>
    handle(JSON.stringify({ id: ++id, jsonrpc: "2.0", method, params }));
  const initialized = call("initialize", { positionEncodings: [encoding] });
  const transform = (content: string) => {
    const response = call("transform", { content, fileName, projectHandle: "1" });
    if (!response || !("result" in response)) {
      throw new Error(JSON.stringify(response));
    }
    return response.result as TransformResult;
  };
  return { call, initialized, transform };
};

const firstChunkLength = 7;

const withoutSandbox =
  'data:text/javascript,Object.defineProperty(process,"platform",{value:"openbsd"})';

const launch = async (messages: readonly unknown[], flags: readonly string[] = []) => {
  const child = spawn(
    process.execPath,
    [...nodeOptions, ...flags, join(root, "packages", "content-mapper", "bin", "sandbox.ts")],
    { cwd: root, stdio: ["pipe", "pipe", "inherit"] },
  );
  const reader = new FrameReader();
  const bodies: string[] = [];
  child.stdout.on("data", (chunk: Uint8Array) => bodies.push(...reader.push(chunk)));
  const bytes = messages.map((message) => frame(message));
  child.stdin.write(bytes[0]!.subarray(0, firstChunkLength));
  child.stdin.write(bytes[0]!.subarray(firstChunkLength));
  for (const message of bytes.slice(1)) {
    child.stdin.write(message);
  }
  child.stdin.end();
  const [code] = await once(child, "close");
  return {
    code,
    responses: bodies.map((body) => JSON.parse(body) as { id: number; result: unknown }),
  };
};

const launchTimeout = 60000;

const units = (text: string, encoding: "utf-8" | "utf-16"): Uint8Array | Uint16Array => {
  if (encoding === "utf-8") {
    return encoder.encode(text);
  }
  const bytes = Buffer.from(text, "utf16le");
  return Uint16Array.from({ length: text.length }, (_, index) =>
    bytes.readUInt16LE(index * Uint16Array.BYTES_PER_ELEMENT),
  );
};

const validate = (result: MappedOutput, original: string, encoding: "utf-8" | "utf-16"): void => {
  const virtual = units(result.text, encoding);
  const sourceUnits = units(original, encoding);
  let previous = 0;
  for (const [
    virtualStart,
    virtualLength,
    originalStart,
    originalLength,
    kind,
    features,
  ] of result.mappings) {
    expect(virtualStart).toBeGreaterThanOrEqual(previous);
    expect(virtualStart + virtualLength).toBeLessThanOrEqual(virtual.length);
    previous = virtualStart + virtualLength;
    expect(originalStart + originalLength).toBeLessThanOrEqual(sourceUnits.length);
    expect([verbatim, atom, alias]).toContain(kind);
    if (kind === verbatim) {
      expect(virtualLength).toBe(originalLength);
      expect([...virtual.subarray(virtualStart, virtualStart + virtualLength)]).toEqual([
        ...sourceUnits.subarray(originalStart, originalStart + originalLength),
      ]);
    }
    expect((features ?? allFeatures) & ~allFeatures).toBe(0);
  }
  let reached = 0;
  for (const [, , virtualStart = 0, virtualEnd = 0] of result.diagnosticDirectives?.directives ??
    []) {
    expect(virtualStart).toBeGreaterThanOrEqual(reached);
    expect(virtualEnd).toBeGreaterThanOrEqual(virtualStart);
    expect(virtualEnd).toBeLessThanOrEqual(virtual.length);
    reached = virtualEnd;
  }
};

const pushWithoutContentLength = (): string[] =>
  new FrameReader().push(encoder.encode("Content-Type: x\r\n\r\n{}"));

it("answers initialize with the offered encoding and its diagnostic source", () => {
  expect(session("utf-16").initialized).toEqual({
    id: 1,
    jsonrpc: "2.0",
    result: { diagnosticSource: "tsa", positionEncoding: "utf-16" },
  });
  expect(session("utf-8").initialized).toEqual({
    id: 1,
    jsonrpc: "2.0",
    result: { diagnosticSource: "tsa", positionEncoding: "utf-8" },
  });
});

it("returns a span map that passes the host's validation", () => {
  for (const encoding of ["utf-16", "utf-8"] as const) {
    const text = `const あ = 1;\n${source}`;
    const result = session(encoding).transform(text);
    expect(result.extension).toBe(".ts");
    expect(result.diagnostics).toEqual([]);
    expect(result.diagnosticDirectives?.directives.length).toBeGreaterThan(0);
    for (const [originalStart, originalLength, , , policy] of result.diagnosticDirectives
      ?.directives ?? []) {
      expect([originalStart, originalLength, policy]).toEqual([-1, 0, 0]);
    }
    validate(result, text, encoding);
  }
});

it("reports tsa errors at the original text in the selected encoding", () => {
  const text =
    'import { Tsa } from "@misskey-dev/tsa-runtime";\nconst あ = 1;\nexport class Rule extends Tsa {\n  r() {\n    return #<Expression>{ f(#(const y)) };\n  }\n}\n';
  const at = text.indexOf("#(const y)");
  expect(session("utf-16").transform(text).diagnostics).toEqual([
    {
      code: 8,
      length: 10,
      messageText: "'#(const y)' can only be used in '#= #<T>{...}'.",
      start: at,
    },
  ]);
  expect(session("utf-8").transform(text).diagnostics).toEqual([
    {
      code: 8,
      length: 10,
      messageText: "'#(const y)' can only be used in '#= #<T>{...}'.",
      start: encoder.encode(text.slice(0, at)).length,
    },
  ]);
});

it("passes a file with syntax errors through and ignores the checker's diagnostics on it", () => {
  const text = "export const s = #<Expression>{ 1 ;\n";
  const result = session("utf-16").transform(text);
  expect(result.text).toBe(text);
  expect(result.diagnostics.length).toBeGreaterThan(0);
  expect(result.diagnosticDirectives?.directives).toEqual([[0, text.length, 0, text.length, 0]]);
});

it("ignores the checker's diagnostics on the text that replaces a misplaced atom", () => {
  const misplaced = "#<Expression>{ 1 }";
  const text = `export const a = 1;\nexport const t: ${misplaced} = a;\n`;
  const result = session("utf-16").transform(text);
  const at = text.indexOf(misplaced);
  const replaced = "o";
  expect(result.text).toBe(`export const a = 1;\nexport const t: ${replaced} = a;\n`);
  expect(result.diagnostics).toEqual([
    {
      code: 4,
      length: misplaced.length,
      messageText: "'#<T>{...}' can only be used as an expression.",
      start: at,
    },
  ]);
  expect(result.diagnosticDirectives?.directives).toEqual([
    [at, misplaced.length, at, at + replaced.length, 0],
  ]);
  validate(result, text, "utf-16");
});

it("answers unknown methods and ignores notifications", () => {
  const { call } = session("utf-16");
  expect(call("shutdown", null)).toEqual({
    error: { code: -32601, message: "Method not found" },
    id: 2,
    jsonrpc: "2.0",
  });
  const handle = createContentMapper();
  expect(
    handle(JSON.stringify({ jsonrpc: "2.0", method: "initialized", params: {} })),
  ).toBeUndefined();
});

it("answers a transform before initialize as not initialized", () => {
  const handle = createContentMapper();
  expect(
    handle(
      JSON.stringify({
        id: 1,
        jsonrpc: "2.0",
        method: "transform",
        params: { content: source, fileName, projectHandle: "1" },
      }),
    ),
  ).toEqual({
    error: { code: -32002, message: "Server not initialized" },
    id: 1,
    jsonrpc: "2.0",
  });
});

it("refuses a header without Content-Length", () => {
  expect(pushWithoutContentLength).toThrow(MalformedHeader);
  expect(pushWithoutContentLength).toThrow(new MalformedHeader("Content-Type: x"));
});

const messages = [
  { id: 1, jsonrpc: "2.0", method: "initialize", params: { positionEncodings: ["utf-16"] } },
  {
    id: 2,
    jsonrpc: "2.0",
    method: "openProject",
    params: { compilerOptions: {}, configFileName: "", projectHandle: "1" },
  },
  {
    id: 3,
    jsonrpc: "2.0",
    method: "transform",
    params: { content: source, fileName, projectHandle: "1" },
  },
  { id: 4, jsonrpc: "2.0", method: "closeProject", params: { projectHandle: "1" } },
];

it(
  "speaks Content-Length framed JSON-RPC over stdio and exits when stdin closes",
  async () => {
    const { code, responses } = await launch(messages);
    expect(code).toBe(0);
    expect(responses.map((response) => response.id)).toEqual(messages.map((message) => message.id));
    expect(responses[1]!.result).toEqual({});
    expect(responses[3]!.result).toBeNull();
    const result = responses[2]!.result as TransformResult;
    expect(result.diagnostics).toEqual([]);
    expect(result.text).toContain("const e = this[a];");
    validate(result, source, "utf-16");
  },
  launchTimeout,
);

it(
  "speaks JSON-RPC where no sandbox is available",
  async () => {
    const { code, responses } = await launch(messages, ["--import", withoutSandbox]);
    expect(code).toBe(0);
    expect(responses.map((response) => response.id)).toEqual(messages.map((message) => message.id));
    expect((responses[2]!.result as TransformResult).text).toContain("const e = this[a];");
  },
  launchTimeout,
);
