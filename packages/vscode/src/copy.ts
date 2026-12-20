export interface CopiedHit {
  readonly character: number;
  readonly line: number;
  readonly lines: readonly string[];
}

export interface CopiedFile {
  readonly hits: readonly CopiedHit[];
  readonly label: string;
}

const lineLabel = (hit: CopiedHit, index: number): string => {
  if (index === 0) {
    return `${hit.line + 1},${hit.character + 1}`;
  }
  return String(hit.line + 1 + index);
};

export const hitText = (hit: CopiedHit, eol: string, indent = 0): string => {
  const labels = hit.lines.map((_line, index) => lineLabel(hit, index));
  const width = Math.max(0, ...labels.map((label) => label.length));
  return hit.lines
    .map(
      (line, index) =>
        `${" ".repeat(indent)}${labels[index]}: ${" ".repeat(width - labels[index]!.length)}${line}`,
    )
    .join(eol);
};

const hitIndent = 2;

export const fileText = ({ hits, label }: CopiedFile, eol: string): string =>
  `${label}${eol}${hits.map((hit) => hitText(hit, eol, hitIndent)).join(eol)}`;

export const filesText = (files: readonly CopiedFile[], eol: string): string =>
  files
    .filter(({ hits }) => hits.length > 0)
    .map((file) => fileText(file, eol))
    .join(`${eol}${eol}`);
