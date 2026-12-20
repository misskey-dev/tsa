const upperFirst = (name: string): string => `${name.slice(0, 1).toUpperCase()}${name.slice(1)}`;

const camel = (name: string): string => {
  const leading = /^[A-Z]+/u.exec(name)?.[0] ?? "";
  if (leading.length <= 1 || leading.length === name.length) {
    return `${name.slice(0, leading.length).toLowerCase()}${name.slice(leading.length)}`;
  }
  const kept = leading.length - 1;
  return `${name.slice(0, kept).toLowerCase()}${name.slice(kept)}`;
};

export const predicateName = (tag: string): string => `is${tag}`;

export const accessorName = (tag: string, field: string): string =>
  `${camel(tag)}${upperFirst(field)}`;

export const builderName = (kind: string): string => `create${kind}`;
