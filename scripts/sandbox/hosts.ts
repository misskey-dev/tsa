import { type Policy, output, searchPath, which } from "@misskey-dev/tsa-sandbox";
import { dirname } from "node:path";
import { realpath } from "node:fs/promises";

type CargoHost = Pick<Policy, "environment" | "executables" | "path" | "reads" | "temporary">;

type NestedSandbox = Pick<Policy, "executables" | "path" | "temporary">;

interface VscodeSystem {
  readonly arguments: readonly string[];
  readonly policy: Pick<Policy, "libraries" | "reads" | "services" | "userClients">;
}

const cargoHosts: Partial<Record<NodeJS.Platform, () => Promise<CargoHost>>> = {
  darwin: async () => {
    const [cc, sdk] = await Promise.all([
      output("xcrun", ["--find", "cc"]),
      output("xcrun", ["--show-sdk-path"]),
    ]);
    const commands = dirname(cc.trimEnd());
    const sysroot = await realpath(sdk.trimEnd());
    return {
      environment: { SDKROOT: sysroot },
      executables: [await realpath(dirname(commands))],
      path: [commands],
      reads: ["/private/etc/ssl/openssl.cnf", sysroot],
    };
  },
  linux: async () => {
    const [cc, ld] = await Promise.all([which("cc"), which("ld")]);
    const [collect2, libc, libgcc] = await Promise.all(
      [
        ["-print-prog-name=collect2"],
        ["-print-file-name=libc.so"],
        ["-print-libgcc-file-name"],
      ].map(async (args) => realpath((await output(cc, args)).trimEnd())),
    );
    return {
      executables: [await realpath(cc), dirname(collect2!), await realpath(ld)],
      path: [dirname(cc)],
      reads: [dirname(libc!), dirname(libgcc!)],
      temporary: true,
    };
  },
  win32: () => Promise.resolve({ executables: [] }),
};

export const cargoHost = (): Promise<CargoHost> => {
  const host = cargoHosts[process.platform];
  if (host === undefined) {
    throw new Error(process.platform);
  }
  return host();
};

const nestedSandboxes: Partial<Record<NodeJS.Platform, () => Promise<NestedSandbox>>> = {
  darwin: () => Promise.resolve({ executables: [] }),
  linux: async () => {
    const setpriv = await searchPath("setpriv");
    if (setpriv === undefined) {
      return { executables: [] };
    }
    return { executables: [await realpath(setpriv)], path: [dirname(setpriv)], temporary: true };
  },
};

export const nestedSandbox = (): Promise<NestedSandbox> => {
  const nested = nestedSandboxes[process.platform];
  if (nested === undefined) {
    return Promise.resolve({ executables: [] });
  }
  return nested();
};

const vscodeSystems: Partial<Record<NodeJS.Platform, (executable: string) => VscodeSystem>> = {
  darwin: () => ({
    arguments: [],
    policy: {
      reads: ["/System/Library", "/usr/lib"],
      services: [
        { name: "com.apple.FSEvents" },
        { name: "com.apple.coreservices.launchservicesd" },
        { name: "com.apple.windowserver.active" },
        {
          name: "com.microsoft.VSCode.MachPortRendezvousServer.",
          register: true,
          suffix: "[0-9]+",
        },
      ],
      userClients: ["RootDomainUserClient"],
    },
  }),
  linux: (executable) => ({
    arguments: [
      "--disable-dev-shm-usage",
      "--no-sandbox",
      "--no-zygote",
      "--ozone-platform=headless",
      "--password-store=basic",
    ],
    policy: { libraries: [executable], reads: ["/etc/fonts", "/proc", "/usr/lib", "/usr/share"] },
  }),
};

export const vscodeSystem = (executable: string): VscodeSystem =>
  vscodeSystems[process.platform]?.(executable) ?? { arguments: [], policy: {} };
