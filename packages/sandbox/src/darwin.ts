import { type Policy, type Sandbox, mark } from "./policy.ts";
import { fileURLToPath } from "node:url";

const pattern = (text: string, rest = ""): string =>
  `^${text.replaceAll(/[$()*+.?[\\\]^{|}]/gu, "\\$&")}${rest}$`;

const flag = (name: string, enabled?: boolean): readonly string[] => {
  if (enabled) {
    return [`${name}=1`];
  }
  return [];
};

export const darwin = (policy: Policy, command: readonly string[]): Sandbox => {
  if (process.env[mark] !== undefined) {
    return { argv: command };
  }
  const services = policy.services ?? [];
  const definitions = [
    ...flag("CHILDREN", policy.children),
    ...flag("SOCKETS", policy.sockets),
    ...policy.executables.map((file, index) => `EXEC${index}=${file}`),
    ...(policy.reads ?? []).map((path, index) => `READ${index}=${path}`),
    ...services.map(({ name, suffix }, index) => `LOOKUP${index}=${pattern(name, suffix)}`),
    ...services
      .filter(({ register }) => register)
      .map(({ name, suffix }, index) => `REGISTER${index}=${pattern(name, suffix)}`),
    ...(policy.userClients ?? []).map((name, index) => `USERCLIENT${index}=${name}`),
    ...(policy.writes ?? []).flatMap(({ path, suffix }, index) => [
      `WRITE${index}=${pattern(path, suffix)}`,
      `WRITEPATH${index}=${path}`,
    ]),
  ];
  return {
    argv: [
      "sandbox-exec",
      ...definitions.toSorted().flatMap((definition) => ["-D", definition]),
      "-f",
      fileURLToPath(import.meta.resolve("@misskey-dev/tsa-sandbox/sandbox.sb")),
      ...command,
    ],
    environment: { [mark]: "1" },
  };
};
