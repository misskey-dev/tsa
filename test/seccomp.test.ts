import { audits, seccompProgram } from "../packages/sandbox/src/linux.ts";
import { describe, expect, it } from "vitest";
import { numbers, syscallRules } from "../packages/sandbox/src/syscalls.ts";
import type { Policy } from "@misskey-dev/tsa-sandbox";
import { endianness } from "node:os";

type Program = NonNullable<ReturnType<typeof seccompProgram>>;

interface Call {
  readonly arch: number;
  readonly number: number;
  readonly args?: readonly number[];
}

const seccompDataSize = 64;
const archOffset = 4;
const argumentsOffset = 16;
const argumentSize = 8;

const loadWord = 0x20;
const andConstant = 0x54;
const jumpEqual = 0x15;
const jumpSet = 0x45;
const returnConstant = 0x06;

const allow = 0x7f_ff_00_00;
const eperm = 0x00_05_00_01;
const enosys = 0x00_05_00_26;
const kill = 0x80_00_00_00;

const jump = (taken: boolean, jt: number, jf: number): number => {
  if (taken) {
    return jt;
  }
  return jf;
};

const evaluate = (program: Program, { arch, number, args = [] }: Call): number => {
  const little = endianness() === "LE";
  const data = new DataView(new ArrayBuffer(seccompDataSize));
  data.setUint32(0, number, little);
  data.setUint32(archOffset, arch, little);
  args.forEach((value, index) => {
    data.setBigUint64(argumentsOffset + index * argumentSize, BigInt(value), little);
  });
  let accumulator = 0;
  for (let counter = 0; counter < program.length; counter += 1) {
    const [code, jt, jf, k] = program[counter]!;
    switch (code) {
      case loadWord: {
        accumulator = data.getUint32(k, little);
        break;
      }
      case andConstant: {
        accumulator = (accumulator & k) >>> 0;
        break;
      }
      case jumpEqual: {
        counter += jump(accumulator === k, jt, jf);
        break;
      }
      case jumpSet: {
        counter += jump((accumulator & k) !== 0, jt, jf);
        break;
      }
      case returnConstant: {
        return k;
      }
      default: {
        throw new Error(String(code));
      }
    }
  }
  throw new Error("end");
};

const base: Policy = { executables: [] };
const children: Policy = { children: true, executables: [] };
const sockets: Policy = { executables: [], sockets: true };
const writes: Policy = { executables: [], writes: [{ path: "/w" }] };

const unix = 1;
const inet = 2;
const netlink = 16;
const stream = 1;
const datagram = 2;
const closeOnExec = 0x8_00_00;
const signalChild = 17;
const newUser = 0x10_00_00_00;
const thread = 0x3d_0f_00;
const vfork = 0x41_00;
const terminalInput = 0x54_12;
const terminalLinux = 0x54_1c;
const terminalAttributes = 0x54_01;

const others = { arm64: "x64", x64: "arm64" } as const;

describe.each(["arm64", "x64"] as const)("the seccomp program for %s", (name) => {
  const arch = audits[name]!;
  const table = numbers[name]!;
  const result = (policy: Policy, number: number, args?: readonly number[]): number =>
    evaluate(seccompProgram(policy, name)!, { arch, args, number });

  it("kills a call from another architecture", () => {
    const other = audits[others[name]]!;
    expect(evaluate(seccompProgram(base, name)!, { arch: other, number: table.read! })).toBe(kill);
  });

  it("allows the calls of its groups and refuses others with ENOSYS", () => {
    expect(result(base, table.read!)).toBe(allow);
    expect(result(base, Math.max(...Object.values(table)) + 1)).toBe(enosys);
  });

  it("refuses a new namespace and a new process without children", () => {
    expect(result(children, table.clone!, [newUser | signalChild])).toBe(eperm);
    expect(result(base, table.clone!, [thread])).toBe(allow);
    expect(result(base, table.clone!, [signalChild])).toBe(eperm);
    expect(result(base, table.clone!, [vfork | signalChild])).toBe(eperm);
    expect(result(children, table.clone!, [signalChild])).toBe(allow);
    expect(result(base, table.wait4!)).toBe(enosys);
    expect(result(children, table.wait4!)).toBe(allow);
  });

  it("allows only unix stream sockets with sockets", () => {
    expect(result(base, table.socket!, [unix, stream])).toBe(enosys);
    expect(result(base, table.bind!)).toBe(enosys);
    expect(result(sockets, table.socket!, [unix, stream | closeOnExec])).toBe(allow);
    expect(result(sockets, table.socket!, [unix, datagram])).toBe(eperm);
    expect(result(sockets, table.socket!, [inet, stream])).toBe(eperm);
    expect(result(sockets, table.socket!, [netlink, datagram])).toBe(eperm);
    expect(result(sockets, table.bind!)).toBe(allow);
  });

  it("allows only unix socket pairs", () => {
    expect(result(base, table.socketpair!, [unix, datagram])).toBe(allow);
    expect(result(base, table.socketpair!, [inet, stream])).toBe(eperm);
  });

  it("refuses to inject terminal input", () => {
    expect(result(base, table.ioctl!, [0, terminalInput])).toBe(eperm);
    expect(result(base, table.ioctl!, [0, terminalLinux])).toBe(eperm);
    expect(result(base, table.ioctl!, [0, terminalAttributes])).toBe(allow);
  });

  it("allows resource limits of its own process only", () => {
    expect(result(base, table.prlimit64!, [0])).toBe(allow);
    expect(result(base, table.prlimit64!, [1])).toBe(eperm);
  });

  it("allows changing modes only with writes", () => {
    expect(result(base, table.fchmodat!)).toBe(enosys);
    expect(result(writes, table.fchmodat!)).toBe(allow);
  });
});

it("never allows connect", () => {
  const policy: Policy = {
    children: true,
    executables: [],
    sockets: true,
    writes: [{ path: "/w" }],
  };
  expect([...syscallRules(policy).keys()]).not.toContain("connect");
});
