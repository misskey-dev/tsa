const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

const numeric = collator.resolvedOptions().numeric === true;

const codeOrder = (one: string, other: string): number => {
  if (one === other) {
    return 0;
  }
  if (one < other) {
    return -1;
  }
  return 1;
};

export const compareFileNames = (one: string, other: string): number => {
  const result = collator.compare(one, other);
  if (numeric && result === 0) {
    return codeOrder(one, other);
  }
  return result;
};

export const comparePaths = (one: string, other: string): number => {
  const ones = one.split("/");
  const others = other.split("/");
  const last = Math.min(ones.length, others.length) - 1;
  for (let index = 0; index < last; index += 1) {
    const result = codeOrder(ones[index]!.toLowerCase(), others[index]!.toLowerCase());
    if (result !== 0) {
      return result;
    }
  }
  if (ones.length !== others.length) {
    return Math.sign(ones.length - others.length);
  }
  return compareFileNames(ones[last]!, others[last]!);
};

const nameAndExtension = (name: string): readonly [string, string] => {
  const matched = /^(?<base>.*?)(?:\.(?<extension>[^.]*))?$/u.exec(name);
  return [matched?.groups?.["base"] ?? "", matched?.groups?.["extension"] ?? ""];
};

export const compareFileExtensions = (one: string, other: string): number => {
  const [oneName, oneExtension] = nameAndExtension(one);
  const [otherName, otherExtension] = nameAndExtension(other);
  const byExtension = collator.compare(oneExtension, otherExtension);
  if (byExtension !== 0) {
    return byExtension;
  }
  if (numeric && oneExtension !== otherExtension) {
    return codeOrder(oneExtension, otherExtension);
  }
  const byName = collator.compare(oneName, otherName);
  if (numeric && byName === 0) {
    return codeOrder(oneName, otherName);
  }
  return byName;
};
