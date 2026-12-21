import { describe, expect, it } from "vitest";
import { join } from "node:path";
import { once } from "node:events";
import { spawn } from "node:child_process";
import { text } from "node:stream/consumers";

const root = join(import.meta.dirname, "..");

const run = async (fixture: string) => {
  const child = spawn(
    process.execPath,
    [
      join(root, "node_modules", "@typescript", "native", "bin", "tsc"),
      "-p",
      join("test", "fixtures", fixture),
      "--runExternalCode",
    ],
    { cwd: root, stdio: ["ignore", "pipe", "ignore"], timeout: 60000 },
  );
  const [stdout, [status]] = await Promise.all([text(child.stdout), once(child, "exit")]);
  const lines = stdout.split("\n").filter((line) => / error (?:TS|tsa)\d+:/u.test(line));
  return { lines, status };
};

const check = async (fixture: string) => {
  const { lines, status } = await run(fixture);
  return { errors: lines.map((line) => line.replace(/:.*$/u, "")), status };
};

describe("tsc --runExternalCode", { timeout: 60000 }, () => {
  it("checks .tsa files and reports at the user text", async () => {
    expect(await check("check")).toEqual({
      errors: ["test/fixtures/check/quote.tsa(16,27)", "test/fixtures/check/use.ts(3,14)"],
      status: 2,
    });
  });

  it("applies '@ts-expect-error' and '@ts-ignore' to the next line of the .tsa file", async () => {
    expect(await check("directives")).toEqual({
      errors: [
        "test/fixtures/directives/directives.tsa(34,3)",
        "test/fixtures/directives/directives.tsa(18,6)",
      ],
      status: 2,
    });
  });

  it("checks a quote of every goal against the type it names", async () => {
    expect(await check("goals")).toEqual({ errors: [], status: 0 });
  });

  it("checks quotes in every kind of class member", async () => {
    expect(await check("members")).toEqual({ errors: [], status: 0 });
  });

  it("connects the members of decorated subclasses to the tree of their connection", async () => {
    expect(await run("connection")).toEqual({
      lines: [
        "test/fixtures/connection/oxc.tsa(30,14): error TS2515: Non-abstract class 'Missing' does not implement inherited abstract member tag from class 'Rule'.",
        "test/fixtures/connection/oxc.tsa(59,14): error TS2515: Non-abstract class 'MixedMissing' does not implement inherited abstract member more from class 'Mixed'.",
        "test/fixtures/connection/oxc.tsa(69,14): error TS2654: Non-abstract class 'Plain' is missing implementations for the following members of 'Rule': 'walk', '[runtime]'.",
        "test/fixtures/connection/rule.tsa(50,26): error TS2656: Non-abstract class expression is missing implementations for the following members of 'Rule<\"x\">': 'walk', '[runtime]'.",
        "test/fixtures/connection/rule.tsa(67,3): error TS2656: Non-abstract class expression is missing implementations for the following members of 'Rule<\"x\">': 'walk', '[runtime]'.",
        "test/fixtures/connection/rule.tsa(80,9): error TS2656: Non-abstract class expression is missing implementations for the following members of 'Rule<\"x\">': 'walk', '[runtime]'.",
        "test/fixtures/connection/rule.tsa(96,18): error TS2656: Non-abstract class expression is missing implementations for the following members of 'Rule<\"x\">': 'walk', '[runtime]'.",
        "test/fixtures/connection/rule.tsa(108,10): error TS2656: Non-abstract class expression is missing implementations for the following members of 'Rule<\"x\">': 'walk', '[runtime]'.",
        "test/fixtures/connection/sub.ts(4,14): error TS2654: Non-abstract class 'Sub' is missing implementations for the following members of 'Rule<\"x\">': 'walk', '[runtime]'.",
      ],
      status: 2,
    });
  });

  it("checks a .tsa file without imports or exports as a module", async () => {
    expect(await check("module")).toEqual({ errors: [], status: 0 });
  });

  it("reports misplaced atoms as tsa errors without the checker's errors on their replacement", async () => {
    expect(await check("misplaced")).toEqual({
      errors: [
        "test/fixtures/misplaced/misplaced.tsa(2,21)",
        "test/fixtures/misplaced/misplaced.tsa(3,21)",
      ],
      status: 2,
    });
  });

  it("reports a member that a declared module lacks together with the checker's errors", async () => {
    expect(await check("exports")).toEqual({
      errors: [
        "test/fixtures/exports/exports.tsa(11,25)",
        "test/fixtures/exports/exports.tsa(12,13)",
      ],
      status: 2,
    });
  });

  it("leaves the names imported from a module without a declared type unchecked", async () => {
    expect(await check("untyped")).toEqual({ errors: [], status: 0 });
  });

  it("checks a quote within a hole against the names of the quote around it", async () => {
    expect(await check("nested")).toEqual({
      errors: ["test/fixtures/nested/nested.tsa(19,61)"],
      status: 2,
    });
  });

  it("gives holes one name only when they are the same expression over the same bindings", async () => {
    expect(await check("sharing")).toEqual({
      errors: [
        "test/fixtures/sharing/sharing.tsa(17,35)",
        "test/fixtures/sharing/sharing.tsa(28,71)",
        "test/fixtures/sharing/sharing.tsa(40,75)",
      ],
      status: 2,
    });
  });

  it("reports a runtime taken from a 'this' that lacks it at the quote that takes it", async () => {
    expect(await check("receiver")).toEqual({
      errors: [
        "test/fixtures/receiver/receiver.tsa(5,12)",
        "test/fixtures/receiver/receiver.tsa(9,48)",
      ],
      status: 2,
    });
  });

  it("checks the names a quote leaves to the environment against the globals", async () => {
    expect(await check("environment")).toEqual({
      errors: [
        "test/fixtures/environment/environment.tsa(12,17)",
        "test/fixtures/environment/environment.tsa(13,26)",
        "test/fixtures/environment/environment.tsa(14,16)",
        "test/fixtures/environment/environment.tsa(15,11)",
        "test/fixtures/environment/environment.tsa(19,13)",
        "test/fixtures/environment/environment.tsa(8,15)",
      ],
      status: 2,
    });
  });

  it("leaves out the errors that come from where the check places a quote", async () => {
    expect(await check("placement")).toEqual({
      errors: [
        "test/fixtures/placement/placement.tsa(25,30)",
        "test/fixtures/placement/placement.tsa(26,13)",
        "test/fixtures/placement/placement.tsa(27,23)",
        "test/fixtures/placement/placement.tsa(28,34)",
        "test/fixtures/placement/placement.tsa(29,23)",
        "test/fixtures/placement/placement.tsa(38,16)",
      ],
      status: 2,
    });
  });

  it("reports only the syntax errors of a file that does not parse", async () => {
    expect(await check("syntax")).toEqual({
      errors: [
        "test/fixtures/syntax/broken.tsa(3,23)",
        "test/fixtures/syntax/broken.tsa(3,40)",
        "test/fixtures/syntax/broken.tsa(3,40)",
        "test/fixtures/syntax/broken.tsa(4,1)",
      ],
      status: 2,
    });
  });

  it("checks the fields read from captured nodes against the kinds of the captures", async () => {
    expect(await check("fields")).toEqual({
      errors: [
        "test/fixtures/fields/fields.tsa(42,16)",
        "test/fixtures/fields/fields.tsa(49,16)",
        "test/fixtures/fields/fields.tsa(56,9)",
        "test/fixtures/fields/fields.tsa(62,7)",
      ],
      status: 2,
    });
  });
});
