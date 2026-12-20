import { type Condition, numbers, syscallRules } from "./syscalls.ts";
import { type FileHandle, mkdir, mkdtemp, open, rm, stat, writeFile } from "node:fs/promises";
import { type Policy, type Sandbox, type Write, mark } from "./policy.ts";
import { endianness, tmpdir } from "node:os";
import { output, searchPath } from "./command.ts";
import { join } from "node:path";
import { once } from "node:events";
import { spawn } from "node:child_process";

type Instruction = readonly [code: number, jt: number, jf: number, k: number];

type Target = "fail" | "next" | "pass";

type Test = readonly [code: number, onTrue: Target, onFalse: Target, k: number];

export const audits: Partial<Record<NodeJS.Architecture, number>> = {
  arm64: 0xc00000b7,
  x64: 0xc000003e,
};

const bpfLd = 0x00;
const bpfW = 0x00;
const bpfAbs = 0x20;
const bpfAlu = 0x04;
const bpfAnd = 0x50;
const bpfJmp = 0x05;
const bpfJeq = 0x10;
const bpfJset = 0x40;
const bpfK = 0x00;
const bpfRet = 0x06;

const seccompDataNr = 0;
const seccompDataArch = 4;
const seccompDataArgs = 16;
const seccompDataArgSize = 8;
const seccompDataHighWord = 4;

const seccompRetKillProcess = 0x80000000;
const seccompRetErrno = 0x00050000;
const seccompRetAllow = 0x7fff0000;
const eperm = 1;
const enosys = 38;

const sockFilterSize = 8;
const sockFilterCode = 0;
const sockFilterJt = 2;
const sockFilterJf = 3;
const sockFilterK = 4;

const load = (offset: number): Instruction => [bpfLd | bpfW | bpfAbs, 0, 0, offset];

const allow: Instruction = [bpfRet | bpfK, 0, 0, seccompRetAllow];

const deny: Instruction = [bpfRet | bpfK, 0, 0, seccompRetErrno | eperm];

const argumentLowWord = (index: number): number => {
  const offset = seccompDataArgs + index * seccompDataArgSize;
  if (endianness() === "LE") {
    return offset;
  }
  return offset + seccompDataHighWord;
};

const tests = (condition: Condition): readonly Test[] => {
  const jeq = bpfJmp | bpfJeq | bpfK;
  const jset = bpfJmp | bpfJset | bpfK;
  if ("anySet" in condition) {
    return [[jset, "next", "fail", condition.anySet]];
  }
  if ("noneSet" in condition) {
    return [[jset, "fail", "next", condition.noneSet]];
  }
  if ("noneOf" in condition) {
    return condition.noneOf.map((value): Test => [jeq, "fail", "next", value]);
  }
  return condition.oneOf.map((value, index): Test => {
    if (index === condition.oneOf.length - 1) {
      return [jeq, "pass", "fail", value];
    }
    return [jeq, "pass", "next", value];
  });
};

const resolved = (
  [code, onTrue, onFalse, k]: Test,
  remaining: number,
  afterward: number,
): Instruction => {
  const offset = (target: Target): number => {
    if (target === "next") {
      return 0;
    }
    if (target === "pass") {
      return remaining;
    }
    return remaining + afterward;
  };
  return [code, offset(onTrue), offset(onFalse), k];
};

const masked = (condition: Condition): readonly Instruction[] => {
  if (!("mask" in condition) || condition.mask === undefined) {
    return [];
  }
  return [[bpfAlu | bpfAnd | bpfK, 0, 0, condition.mask]];
};

const checked = (conditions: readonly Condition[]): readonly Instruction[] => {
  const blocks = conditions.map((condition) => ({
    prefix: [load(argumentLowWord(condition.argument)), ...masked(condition)],
    steps: tests(condition),
  }));
  const program: Instruction[] = [];
  blocks.forEach(({ prefix, steps }, index) => {
    const afterward = blocks
      .slice(index + 1)
      .reduce((total, block) => total + block.prefix.length + block.steps.length, 1);
    program.push(
      ...prefix,
      ...steps.map((test, position) => resolved(test, steps.length - 1 - position, afterward)),
    );
  });
  program.push(allow, deny);
  return program;
};

const syscallInstructions = (
  number: number,
  conditions: readonly Condition[],
): readonly Instruction[] => {
  const jeq = bpfJmp | bpfJeq | bpfK;
  if (conditions.length === 0) {
    return [[jeq, 0, 1, number], allow];
  }
  const block = checked(conditions);
  return [[jeq, 0, block.length, number], ...block];
};

export const seccompProgram = (
  policy: Policy,
  arch: NodeJS.Architecture = process.arch,
): readonly Instruction[] | undefined => {
  const audit = audits[arch];
  const table = numbers[arch];
  if (audit === undefined || table === undefined) {
    return undefined;
  }
  return [
    load(seccompDataArch),
    [bpfJmp | bpfJeq | bpfK, 1, 0, audit],
    [bpfRet | bpfK, 0, 0, seccompRetKillProcess],
    load(seccompDataNr),
    ...[...syscallRules(policy)]
      .flatMap(([name, conditions]) => {
        const number = table[name];
        if (number === undefined) {
          return [];
        }
        return [{ conditions, number }];
      })
      .toSorted((left, right) => left.number - right.number)
      .flatMap(({ number, conditions }) => syscallInstructions(number, conditions)),
    [bpfRet | bpfK, 0, 0, seccompRetErrno | enosys],
  ];
};

const permissive: readonly Instruction[] = [allow];

const encode = (program: readonly Instruction[]): Uint8Array => {
  const bytes = new Uint8Array(program.length * sockFilterSize);
  const view = new DataView(bytes.buffer);
  const little = endianness() === "LE";
  program.forEach(([code, jt, jf, k], index) => {
    const start = index * sockFilterSize;
    view.setUint16(start + sockFilterCode, code, little);
    view.setUint8(start + sockFilterJt, jt);
    view.setUint8(start + sockFilterJf, jf);
    view.setUint32(start + sockFilterK, k, little);
  });
  return bytes;
};

const elfHeaderSize = 64;
const ePhoff = 0x20;
const ePhentsize = 0x36;
const ePhnum = 0x38;

const pType = 0;
const pOffset = 0x08;
const pFilesz = 0x20;

const ptDynamic = 2;
const ptInterp = 3;

const elf = async (file: string): Promise<{ dynamic: boolean; interpreter?: string }> => {
  const handle = await open(file);
  try {
    const { buffer: header } = await handle.read(Buffer.alloc(elfHeaderSize), 0, elfHeaderSize, 0);
    const size = header.readUInt16LE(ePhentsize);
    const count = header.readUInt16LE(ePhnum);
    const { buffer: headers } = await handle.read(
      Buffer.alloc(size * count),
      0,
      size * count,
      Number(header.readBigUInt64LE(ePhoff)),
    );
    let dynamic = false;
    let interpreterHeader: number | undefined = undefined;
    for (let offset = 0; offset < headers.length; offset += size) {
      const type = headers.readUInt32LE(offset + pType);
      if (type === ptDynamic) {
        dynamic = true;
      }
      if (type === ptInterp) {
        interpreterHeader = offset;
      }
    }
    if (interpreterHeader === undefined) {
      return { dynamic };
    }
    const length = Number(headers.readBigUInt64LE(interpreterHeader + pFilesz));
    const { buffer } = await handle.read(
      Buffer.alloc(length),
      0,
      length,
      Number(headers.readBigUInt64LE(interpreterHeader + pOffset)),
    );
    return { dynamic, interpreter: buffer.toString("latin1", 0, length - 1) };
  } finally {
    await handle.close();
  }
};

const libraries = async (
  files: readonly string[],
): Promise<{ interpreters: ReadonlySet<string>; shared: ReadonlySet<string> }> => {
  const own = await elf(process.execPath);
  const linked = await Promise.all(
    files.map(async (file) => {
      const { dynamic, interpreter = own.interpreter } = await elf(file);
      if (!dynamic) {
        return;
      }
      if (interpreter === undefined) {
        throw new Error(file);
      }
      const listing = await output(interpreter, ["--list", file]);
      const shared = [...listing.matchAll(/^\t\S+ => (?<path>\/\S+) \(0x[0-9a-f]+\)$/gmu)].map(
        ({ groups }) => groups!.path,
      );
      return { interpreter, shared };
    }),
  );
  const entries = linked.filter((entry) => entry !== undefined);
  return {
    interpreters: new Set(entries.map(({ interpreter }) => interpreter)),
    shared: new Set(entries.flatMap(({ shared }) => shared)),
  };
};

const directories = (
  paths: readonly string[],
): Promise<readonly { directory: boolean; path: string }[]> =>
  Promise.all(paths.map(async (path) => ({ directory: (await stat(path)).isDirectory(), path })));

const existingPaths = async (paths: readonly string[]): Promise<readonly string[]> => {
  const found = await Promise.all(
    paths.map(async (path) => {
      try {
        await stat(path);
        return [path];
      } catch (error) {
        if (error instanceof Error && "code" in error && error.code === "ENOENT") {
          return [];
        }
        throw error;
      }
    }),
  );
  return found.flat();
};

const directoryAccess = (directory: boolean): string => {
  if (directory) {
    return ",read-dir";
  }
  return "";
};

const socketAccess = (sockets?: boolean): string => {
  if (sockets) {
    return ",make-sock";
  }
  return "";
};

const writeRule = ({ path, suffix }: Write, sockets?: boolean): string => {
  if (suffix === undefined) {
    return `read-file,write-file,truncate:${path}`;
  }
  return `read-file,read-dir,write-file,truncate,make-reg,make-dir,make-sym${socketAccess(sockets)},remove-file,remove-dir,refer:${path}`;
};

const landlockRules = async (policy: Policy): Promise<string[]> => {
  const executables = await directories(policy.executables);
  const { interpreters, shared } = await libraries([
    ...executables.filter(({ directory }) => !directory).map(({ path }) => path),
    ...(policy.libraries ?? []),
  ]);
  return [
    ...[...interpreters].map((path) => `execute,read-file:${path}`),
    ...executables.map(
      ({ path, directory }) => `execute,read-file${directoryAccess(directory)}:${path}`,
    ),
    ...(
      await directories([
        ...(await existingPaths(["/etc/ssl/openssl.cnf"])),
        ...(policy.reads ?? []),
      ])
    ).map(({ path, directory }) => `read-file${directoryAccess(directory)}:${path}`),
    ...[...shared].map((path) => `read-file:${path}`),
    ...(policy.writes ?? []).map((write) => writeRule(write, policy.sockets)),
  ]
    .map((rule) => `path-beneath:${rule}`)
    .toSorted();
};

const seccompFilter = async (program: readonly Instruction[]): Promise<FileHandle> => {
  const directory = await mkdtemp(join(tmpdir(), "tsa-sandbox-"));
  const path = join(directory, "filter");
  await writeFile(path, encode(program));
  const handle = await open(path);
  await rm(directory, { recursive: true });
  return handle;
};

const landlockArguments = (rules: readonly string[]): readonly string[] => [
  "--landlock-access",
  "fs",
  ...rules.flatMap((rule) => ["--landlock-rule", rule]),
];

const seccompArguments = (descriptor: number): readonly string[] => [
  "--no-new-privs",
  "--seccomp-filter",
  `/dev/fd/${descriptor}`,
];

const probe = async (setpriv: string): Promise<boolean> => {
  const handle = await seccompFilter(permissive);
  const stdio = ["ignore", "ignore", "ignore"] as const;
  try {
    const child = spawn(
      setpriv,
      [
        ...landlockArguments(["path-beneath:execute,read-file,read-dir:/"]),
        ...seccompArguments(stdio.length),
        "--",
        process.execPath,
        "--version",
      ],
      { stdio: [...stdio, handle.fd] },
    );
    return await once(child, "close").then(
      ([code]) => code === 0,
      () => false,
    );
  } finally {
    await handle.close();
  }
};

const probes = new Map<string, Promise<boolean>>();

const confinable = (setpriv: string): Promise<boolean> => {
  if (process.env[mark] !== undefined) {
    return Promise.resolve(true);
  }
  const probed = probes.get(setpriv) ?? probe(setpriv);
  probes.set(setpriv, probed);
  return probed;
};

export const linux = async (
  policy: Policy,
  command: readonly string[],
  descriptor: number,
): Promise<Sandbox | undefined> => {
  const program = seccompProgram(policy);
  const setpriv = await searchPath("setpriv");
  if (program === undefined || setpriv === undefined || !(await confinable(setpriv))) {
    return undefined;
  }
  await Promise.all(
    (policy.writes ?? [])
      .filter(({ suffix }) => suffix !== undefined)
      .map(({ path }) => mkdir(path, { recursive: true })),
  );
  const rules = await landlockRules(policy);
  const handle = await seccompFilter(program);
  return {
    argv: [setpriv, ...landlockArguments(rules), ...seccompArguments(descriptor), "--", ...command],
    environment: { [mark]: "1" },
    files: [handle],
  };
};
