export interface ResultQuery {
  readonly exclude: string;
  readonly include: string;
  readonly onlyOpenEditors: boolean;
  readonly pattern: string;
  readonly useExcludes: boolean;
}

export interface ResultSpan {
  readonly end: number;
  readonly start: number;
}

export interface ResultFile {
  readonly hits: readonly ResultSpan[];
  readonly label: string;
  readonly text: string;
}

const halves = 2;

const lineStarts = (text: string): readonly number[] => {
  const starts = [0];
  let at = text.indexOf("\n");
  while (at !== -1) {
    starts.push(at + 1);
    at = text.indexOf("\n", at + 1);
  }
  return starts;
};

const lineIndex = (starts: readonly number[], offset: number): number => {
  let low = 0;
  let high = starts.length - 1;
  while (low < high) {
    const middle = Math.ceil((low + high) / halves);
    if ((starts[middle] ?? 0) <= offset) {
      low = middle;
    } else {
      high = middle - 1;
    }
  }
  return low;
};

const lineText = (text: string, starts: readonly number[], index: number): string => {
  const start = starts[index] ?? 0;
  const next = starts[index + 1];
  let line = text.slice(start);
  if (next !== undefined) {
    line = text.slice(start, next - 1);
  }
  return line.replace(/\r$/u, "");
};

const lastOffset = ({ end, start }: ResultSpan): number => Math.max(start, end - 1);

const fileLines = ({ hits, label, text }: ResultFile): readonly string[] => {
  const starts = lineStarts(text);
  const sorted = hits.toSorted((left, right) => left.start - right.start);
  const furthest = Math.max(0, ...sorted.map((hit) => lineIndex(starts, lastOffset(hit))));
  const width = String(furthest + 1).length;
  const lines = [`${label}:`];
  const printed = new Set<number>();
  for (const hit of sorted) {
    const final = lineIndex(starts, lastOffset(hit));
    for (let index = lineIndex(starts, hit.start); index <= final; index += 1) {
      if (!printed.has(index)) {
        printed.add(index);
        const number = String(index + 1);
        lines.push(
          ` ${" ".repeat(width - number.length)}${number}: ${lineText(text, starts, index)}`,
        );
      }
    }
  }
  lines.push("");
  return lines;
};

const queryLines = ({
  exclude,
  include,
  onlyOpenEditors,
  pattern,
  useExcludes,
}: ResultQuery): readonly string[] => {
  const lines = [`# Query: ${pattern.replaceAll("\\", "\\\\").replaceAll("\n", "\\n")}`];
  const flags = [];
  if (onlyOpenEditors) {
    flags.push("OpenEditors");
  }
  if (!useExcludes) {
    flags.push("IgnoreExcludeSettings");
  }
  if (flags.length > 0) {
    lines.push(`# Flags: ${flags.join(" ")}`);
  }
  if (include !== "") {
    lines.push(`# Including: ${include}`);
  }
  if (exclude !== "") {
    lines.push(`# Excluding: ${exclude}`);
  }
  lines.push("");
  return lines;
};

export const searchResultText = (
  query: ResultQuery,
  files: readonly ResultFile[],
  countLine: (count: number, fileCount: number) => string,
): string => {
  const shown = files.filter(({ hits }) => hits.length > 0);
  const count = shown.reduce((sum, { hits }) => sum + hits.length, 0);
  return [
    ...queryLines(query),
    countLine(count, shown.length),
    "",
    ...shown.flatMap(fileLines),
  ].join("\n");
};
