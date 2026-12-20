import type * as Cases from "./cases/misskey-js-generator.tsa";
import { expect, it } from "vitest";
import { instantiate, shape, statements } from "./derive-oxc.ts";
import { InvalidTerminal } from "@misskey-dev/tsa-runtime";
import { print } from "../packages/oxc/src/oxc.ts";
import source from "./cases/misskey-js-generator.tsa?raw";

const generator = instantiate(source, "Generator") as InstanceType<typeof Cases.Generator>;

it("writes schema aliases", () => {
  expect(shape(generator.schemaEntities("./types.js", ["Note", "User"]))).toEqual(
    shape(
      statements(
        'import { components } from "./types.js";\nexport type Note = components["schemas"]["Note"];\nexport type User = components["schemas"]["User"];',
      ),
    ),
  );
});

const failure = (run: () => unknown): readonly [unknown, string] | undefined => {
  try {
    run();
  } catch (error) {
    return [(error as Error).constructor, (error as Error).message];
  }
  return undefined;
};

it("rejects schema names that are not identifiers instead of writing broken code", () => {
  expect(failure(() => generator.schemaEntities("./types.js", ["Note-Like"]))).toEqual([
    InvalidTerminal,
    "'Note-Like' is not a valid BindingIdentifier.",
  ]);
  expect(failure(() => generator.schemaEntities("./types.js", ["default"]))).toEqual([
    InvalidTerminal,
    "'default' is not a valid BindingIdentifier.",
  ]);
});

it("keeps literal content intact", () => {
  expect(
    shape(
      generator.entities("./it's.js", [
        {
          kind: "request",
          mediaType: "application/json",
          name: "NotesCreateRequest",
          operationId: "notes'create",
        },
      ]),
    ),
  ).toEqual(
    shape(
      statements(
        'import { operations } from "./it\'s.js";\nexport type EmptyRequest = Record<string, unknown> | undefined;\nexport type EmptyResponse = Record<string, unknown> | undefined;\nexport type NotesCreateRequest = operations["notes\'create"]["requestBody"]["content"]["application/json"];',
      ),
    ),
  );
});

it("writes the endpoint map and request media types", () => {
  const out = generator.endpoints(
    "./entities.js",
    ["EmptyRequest", "EmptyResponse", "DriveFilesCreateRequest"],
    [
      {
        path: "drive/files/create",
        request: "DriveFilesCreateRequest",
        response: "EmptyResponse",
      },
    ],
    [{ mediaType: "multipart/form-data", path: "drive/files/create" }],
  );
  expect(shape(out)).toEqual(
    shape(
      statements(
        'import type { EmptyRequest, EmptyResponse, DriveFilesCreateRequest } from "./entities.js";\nexport type Endpoints = { "drive/files/create": { req: DriveFilesCreateRequest; res: EmptyResponse } };\nexport const endpointReqTypes = { "drive/files/create": "multipart/form-data" } as const satisfies { [K in keyof Endpoints]?: | "multipart/form-data" };',
      ),
    ),
  );
  expect(print(out)).toContain(
    'import type { EmptyRequest, EmptyResponse, DriveFilesCreateRequest } from "./entities.js";',
  );
});
