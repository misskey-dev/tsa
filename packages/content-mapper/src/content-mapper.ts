import { type Derived, type Directive, type Mapping, derive } from "@misskey-dev/tsa-translator";
import {
  type TsaDiagnostic,
  diagnose,
  diagnosticSource,
  unusedExpectDirective,
} from "@misskey-dev/tsa-translator/diagnostics";
import { Defect } from "@misskey-dev/tsa-runtime";
import { isObject } from "./json-rpc.ts";

export { frame, FrameReader } from "./json-rpc.ts";
export { MalformedHeader } from "./malformed-header.ts";

type Id = number | string | null;

type PositionEncoding = "utf-8" | "utf-16";

type Response = { readonly jsonrpc: "2.0"; readonly id: Id } & (
  | { readonly result: unknown }
  | { readonly error: { readonly code: number; readonly message: string; readonly data?: unknown } }
);

type Offsets = (offset: number) => number;

const supplementaryStart = 0x10000;

const utf8Ranges = [
  { end: 0x80, length: 1 },
  { end: 0x800, length: 2 },
  { end: supplementaryStart, length: 3 },
  { end: Infinity, length: 4 },
];

const utf8Length = (point: number): number => {
  for (const range of utf8Ranges) {
    if (point < range.end) {
      return range.length;
    }
  }
  throw new Defect();
};

const utf8Offsets = (text: string): Offsets => {
  const offsets = new Uint32Array(text.length + 1);
  let bytes = 0;
  for (let index = 0; index < text.length; index++) {
    offsets[index] = bytes;
    const point = text.codePointAt(index)!;
    if (point >= supplementaryStart) {
      offsets[++index] = bytes;
    }
    bytes += utf8Length(point);
  }
  offsets[text.length] = bytes;
  return (offset) => offsets[offset]!;
};

const encodedOffsets = (encoding: PositionEncoding, text: string): Offsets => {
  if (encoding === "utf-8") {
    return utf8Offsets(text);
  }
  return (offset) => offset;
};

const segments = (mappings: readonly Mapping[], original: Offsets, virtual: Offsets): number[][] =>
  mappings.map((mapping) => {
    const virtualStart = virtual(mapping.generated);
    const originalStart = original(mapping.source);
    const segment = [
      virtualStart,
      virtual(mapping.generated + mapping.generatedLength) - virtualStart,
      originalStart,
      original(mapping.source + mapping.sourceLength) - originalStart,
    ];
    if (mapping.verbatim) {
      return [...segment, 0];
    }
    return [...segment, 1, 0];
  });

const diagnostics = (reported: readonly TsaDiagnostic[], original: Offsets) =>
  reported
    .filter((diagnostic) => !diagnostic.semantic)
    .map((diagnostic) => {
      const start = original(diagnostic.start);
      return {
        code: diagnostic.code,
        length: original(diagnostic.end) - start,
        messageText: diagnostic.message,
        start,
      };
    });

const ignorePolicy = 0;
const expectPolicy = 1;

const directivePolicy = (directive: Directive): number[] => {
  if (directive.expect && directive.ranges.length <= 1) {
    return [expectPolicy, 0];
  }
  return [ignorePolicy];
};

const sourceDirectives = (derived: Derived, original: Offsets, virtual: Offsets): number[][] =>
  derived.directives.flatMap((directive) => {
    const start = original(directive.start);
    const comment = [start, original(directive.end) - start];
    const policy = directivePolicy(directive);
    if (directive.ranges.length === 0 && directive.expect) {
      return [[...comment, 0, 0, ...policy]];
    }
    return directive.ranges.map((range) => [
      ...comment,
      virtual(range.start),
      virtual(range.end),
      ...policy,
    ]);
  });

const semanticDirectives = (
  reported: readonly TsaDiagnostic[],
  original: Offsets,
  end: number,
): number[][] =>
  reported
    .filter((diagnostic) => diagnostic.semantic)
    .map((diagnostic, index) => {
      const start = original(diagnostic.start);
      return [start, original(diagnostic.end) - start, end, end, expectPolicy, index + 1];
    });

const ignoredDirectives = (derived: Derived, virtual: Offsets): number[][] =>
  derived.ignored.map((range) => [-1, 0, virtual(range.start), virtual(range.end), ignorePolicy]);

const uncheckedDirectives = (derived: Derived, original: Offsets, virtual: Offsets): number[][] => {
  const ranges = [
    ...derived.directives.flatMap((directive) => directive.ranges),
    ...derived.ignored,
  ];
  const covered = (mapping: Mapping): boolean =>
    ranges.some((range) => range.start <= mapping.generated && mapping.generated < range.end);
  return derived.mappings
    .filter((mapping) => !mapping.checked && !covered(mapping))
    .map((mapping) => {
      const originalStart = original(mapping.source);
      return [
        originalStart,
        original(mapping.source + mapping.sourceLength) - originalStart,
        virtual(mapping.generated),
        virtual(mapping.generated + mapping.generatedLength),
        ignorePolicy,
      ];
    });
};

const virtualOrder = (left: readonly number[], right: readonly number[]): number =>
  left[2]! - right[2]! || left[3]! - right[3]!;

const withDirectives = <T extends object>(
  result: T,
  derived: Derived,
  reported: readonly TsaDiagnostic[],
  original: Offsets,
  virtual: Offsets,
): T => {
  const directives = [
    ...sourceDirectives(derived, original, virtual),
    ...uncheckedDirectives(derived, original, virtual),
    ...ignoredDirectives(derived, virtual),
    ...semanticDirectives(reported, original, virtual(derived.code.length)),
  ].toSorted(virtualOrder);
  if (directives.length === 0) {
    return result;
  }
  return {
    ...result,
    diagnosticDirectives: {
      directives,
      unusedExpectDirectiveDiagnostics: [
        { code: unusedExpectDirective.code, messageText: unusedExpectDirective.message },
        ...reported
          .filter((diagnostic) => diagnostic.semantic)
          .map((diagnostic) => ({ code: diagnostic.code, messageText: diagnostic.message })),
      ],
    },
  };
};

class InvalidParams extends Error {}

const transformed = (params: unknown, encoding: PositionEncoding) => {
  if (
    !isObject(params) ||
    typeof params.content !== "string" ||
    typeof params.fileName !== "string"
  ) {
    throw new InvalidParams();
  }
  const { content } = params;
  const derived = derive(content, { check: true });
  const original = encodedOffsets(encoding, content);
  const virtual = encodedOffsets(encoding, derived.code);
  const reported = diagnose(content, derived);
  const canonical = {
    diagnostics: diagnostics(reported, original),
    extension: ".ts",
    mappings: segments(derived.mappings, original, virtual),
    text: derived.code,
  };
  return withDirectives(canonical, derived, reported, original, virtual);
};

const offeredEncodings = (params: unknown): readonly unknown[] => {
  if (isObject(params) && Array.isArray(params.positionEncodings)) {
    return params.positionEncodings as unknown[];
  }
  return [];
};

const negotiated = (params: unknown): PositionEncoding => {
  const offered = offeredEncodings(params);
  const chosen = (["utf-16", "utf-8"] as const).find((candidate) => offered.includes(candidate));
  if (!chosen) {
    throw new InvalidParams();
  }
  return chosen;
};

const parseError = -32700;
const invalidRequest = -32600;
const methodNotFound = -32601;
const invalidParams = -32602;
const internalError = -32603;
const serverNotInitialized = -32002;

const failure = (id: Id, code: number, message: string): Response => ({
  error: { code, message },
  id,
  jsonrpc: "2.0",
});

interface Session {
  encoding: PositionEncoding | undefined;
}

const dispatch = (session: Session, method: string, params: unknown, id: Id): Response => {
  if (method === "initialize") {
    session.encoding = negotiated(params);
    return { id, jsonrpc: "2.0", result: { diagnosticSource, positionEncoding: session.encoding } };
  }
  if (!session.encoding) {
    return failure(id, serverNotInitialized, "Server not initialized");
  }
  switch (method) {
    case "openProject":
      return { id, jsonrpc: "2.0", result: {} };
    case "closeProject":
      return { id, jsonrpc: "2.0", result: null };
    case "transform":
      return { id, jsonrpc: "2.0", result: transformed(params, session.encoding) };
    default:
      return failure(id, methodNotFound, "Method not found");
  }
};

export const createContentMapper = (): ((body: string) => Response | undefined) => {
  const session: Session = { encoding: undefined };
  return (body) => {
    let request: unknown = undefined;
    try {
      request = JSON.parse(body);
    } catch {
      return failure(null, parseError, "Parse error");
    }
    if (!isObject(request) || typeof request.method !== "string") {
      return failure(null, invalidRequest, "Invalid Request");
    }
    if (!("id" in request)) {
      return;
    }
    const id = request.id as Id;
    try {
      return dispatch(session, request.method, request.params, id);
    } catch (error) {
      if (error instanceof InvalidParams) {
        return failure(id, invalidParams, "Invalid params");
      }
      if (error instanceof Defect) {
        return failure(id, internalError, "Internal error");
      }
      throw error;
    }
  };
};
