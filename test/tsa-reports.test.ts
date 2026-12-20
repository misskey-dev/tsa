import { diagnosed, rendered, reportsFrom } from "../scripts/sandbox/tsa-reports.ts";
import { expect, it } from "vitest";
import { translated } from "../scripts/translations.ts";

const sample = translated(
  "sample.tsa",
  'import { Tsa } from "@misskey-dev/tsa-runtime";\nconst label = "ラベル";\nexport class Rule extends Tsa {\n  matches(node: unknown) {\n    return node #= #<Expression>{ x };\n  }\n}\nexport const k = label;\n',
);

const shortName = (text: string, length: number) => {
  const [before = ""] = sample.code.split(text);
  return {
    code: "eslint(id-length)",
    filename: "sample.tsa.ts",
    labels: [{ span: { length, offset: Buffer.byteLength(before) } }],
    message: "Identifier name is too short (< 2).",
    severity: "error",
  };
};

it("places a finding on the user's text at its line and column in the .tsa file", () => {
  expect(rendered(reportsFrom([sample], [shortName("k = label", "k".length)]))).toEqual([
    "sample.tsa:8:14: Identifier name is too short (< 2). [Error/eslint(id-length)]",
  ]);
});

it("drops a finding on code the translator generated", () => {
  expect(reportsFrom([sample], [shortName("throw null;", "throw null;".length)])).toEqual([]);
});

it("reports the errors of a file that does not translate as tsa diagnostics", () => {
  expect(rendered(diagnosed(translated("broken.tsa", "const value = ;\n")))).toEqual([
    "broken.tsa:1:15: Unexpected token [Error/tsa(1)]",
  ]);
});
