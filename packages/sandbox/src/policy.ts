import type { FileHandle } from "node:fs/promises";

export interface Policy {
  readonly children?: boolean;
  readonly environment?: Readonly<Record<string, string>>;
  readonly executables: readonly string[];
  readonly libraries?: readonly string[];
  readonly path?: readonly string[];
  readonly reads?: readonly string[];
  readonly services?: readonly Service[];
  readonly sockets?: boolean;
  readonly temporary?: boolean;
  readonly userClients?: readonly string[];
  readonly writes?: readonly Write[];
}

export interface Service {
  readonly name: string;
  readonly register?: boolean;
  readonly suffix?: string;
}

export interface Write {
  readonly path: string;
  readonly suffix?: string;
}

export interface Sandbox {
  readonly argv: readonly string[];
  readonly environment?: Readonly<Record<string, string>>;
  readonly files?: readonly FileHandle[];
}

export const mark = "TSA_SANDBOXED";
