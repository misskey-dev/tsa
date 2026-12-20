import { expect, it } from "vitest";
import { noticeText } from "../scripts/sandbox/notices.ts";

const mit = "MIT License\n\nCopyright (c) a";

const apache = "Apache License\nVersion 2.0";

const separatorWidth = 80;

const separator = "-".repeat(separatorWidth);

const component = (name: string, license: string | null, text: string) => ({
  license,
  name,
  texts: [text],
  version: "1.0.0",
});

it("groups the components that ship the same license text", () => {
  expect(
    noticeText([
      component("b", "MIT", mit),
      component("a", "MIT", mit),
      component("c", null, apache),
    ]),
  ).toBe(
    ["a 1.0.0 MIT", "b 1.0.0 MIT", "", mit, "", separator, "", "c 1.0.0", "", apache, ""].join(
      "\n",
    ),
  );
});

it("merges the included notices into the sections of the same text", () => {
  const included = noticeText([component("a", "MIT", mit), component("c", null, apache)]);
  expect(noticeText([component("b", "MIT", mit)], [included, included])).toBe(
    noticeText([
      component("a", "MIT", mit),
      component("b", "MIT", mit),
      component("c", null, apache),
    ]),
  );
});

it("refuses a license text that has the separator line", () => {
  expect(() => noticeText([component("a", "MIT", `${mit}\n\n${separator}\n\nb`)])).toThrow(
    "a 1.0.0 MIT",
  );
});

it("refuses an empty license text", () => {
  expect(() => noticeText([component("a", "MIT", "")])).toThrow("a 1.0.0 MIT");
});
