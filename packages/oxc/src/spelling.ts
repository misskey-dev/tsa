import { type Spelling, isNode } from "./units.ts";

const letters = 26;

const reserved = new Set(["_i", "_n"]);

const temporary = (count: number): string => {
  if (count < letters) {
    return `_${String.fromCodePoint("a".codePointAt(0)! + count)}`;
  }
  return `_${count - letters}`;
};

export const spellings = (value: unknown): Spelling => {
  const taken = new Set<string>();
  const found = new Set<symbol>();
  const visit = (item: unknown): void => {
    if (Array.isArray(item)) {
      for (const element of item) {
        visit(element);
      }
      return;
    }
    if (!isNode(item)) {
      return;
    }
    for (const [key, field] of Object.entries(item)) {
      if (key !== "name") {
        visit(field);
      } else if (typeof field === "string") {
        taken.add(field);
      } else if (typeof field === "symbol") {
        found.add(field);
      }
    }
  };
  visit(value);
  const spelling = new Map<symbol, string>();
  let count = 0;
  for (const symbol of found) {
    let name = temporary(count);
    while (reserved.has(name) || taken.has(name)) {
      count += 1;
      name = temporary(count);
    }
    count += 1;
    spelling.set(symbol, name);
  }
  return spelling;
};
