import type { Edit, Rendering } from "./differ.ts";
import { type Printed, frames } from "./units.ts";
import type { Anchor } from "./printer.ts";
import { tokenize } from "./arena.ts";

const wordsPerToken = 2;

interface Piece {
  readonly key: string | number;
  readonly start: number;
  readonly end: number;
}

interface Bound {
  readonly original: Piece;
  readonly rendered: Piece;
}

type Pair = readonly [number, number];

type Range = readonly [number, number, number, number];

type Task = { readonly pair: Pair } | { readonly range: Range };

const lexed = (printed: Printed, text: string): readonly Piece[] | undefined => {
  const [before, after] = frames[printed];
  const offsets = tokenize(`${before}${text}${after}`);
  if (offsets === undefined) {
    return undefined;
  }
  const found: Piece[] = [];
  for (let index = 0; index + 1 < offsets.length; index += wordsPerToken) {
    const start = offsets[index]! - before.length;
    const end = offsets[index + 1]! - before.length;
    if (start >= 0 && end <= text.length) {
      found.push({ end, key: text.slice(start, end), start });
    }
  }
  return found;
};

const outermost = (anchors: readonly Anchor[]): readonly Anchor[] => {
  const sorted = anchors.toSorted(
    (left, right) => left.node.start - right.node.start || right.node.end - left.node.end,
  );
  const kept = new Set<Anchor>();
  let reach = -1;
  for (const anchor of sorted) {
    if (anchor.node.end > reach) {
      kept.add(anchor);
      reach = anchor.node.end;
    }
  }
  return anchors.filter((anchor) => kept.has(anchor));
};

const increasing = <T>(items: readonly T[], order: (item: T) => number): readonly T[] => {
  const tails: number[] = [];
  const previous: number[] = [];
  for (const [index, item] of items.entries()) {
    let low = 0;
    let high = tails.length;
    while (low < high) {
      const middle = (low + high) >>> 1;
      if (order(items[tails[middle]!]!) < order(item)) {
        low = middle + 1;
      } else {
        high = middle;
      }
    }
    previous[index] = tails[low - 1] ?? -1;
    tails[low] = index;
  }
  const chain: T[] = [];
  for (let index = tails.at(-1) ?? -1; index !== -1; index = previous[index]!) {
    chain.push(items[index]!);
  }
  return chain.toReversed();
};

const between = (pieces: readonly Piece[], from: number, to: number): readonly Piece[] =>
  pieces.filter((piece) => from <= piece.start && piece.end <= to);

const isSpace = (text: string): boolean => /^[ \t]*$/u.test(text);

const uniques = (
  original: readonly Piece[],
  rendered: readonly Piece[],
  [originalFrom, originalTo, renderedFrom, renderedTo]: Range,
): readonly Pair[] => {
  const counts = new Map<Piece["key"], [number, number, number, number]>();
  for (let index = originalFrom; index < originalTo; index += 1) {
    const count = counts.get(original[index]!.key) ?? [0, index, 0, -1];
    counts.set(original[index]!.key, [count[0] + 1, index, count[2], count[3]]);
  }
  for (let index = renderedFrom; index < renderedTo; index += 1) {
    const count = counts.get(rendered[index]!.key);
    if (count !== undefined) {
      counts.set(rendered[index]!.key, [count[0], count[1], count[2] + 1, index]);
    }
  }
  const pairs: Pair[] = [];
  for (const [inOriginal, originalIndex, inRendered, renderedIndex] of counts.values()) {
    if (inOriginal === 1 && inRendered === 1) {
      pairs.push([originalIndex, renderedIndex]);
    }
  }
  return increasing(
    pairs.toSorted((left, right) => left[0] - right[0]),
    ([, renderedIndex]) => renderedIndex,
  );
};

const aligned = (original: readonly Piece[], rendered: readonly Piece[]): readonly Pair[] => {
  const pairs: Pair[] = [];
  const work: Task[] = [{ range: [0, original.length, 0, rendered.length] }];
  for (let task = work.pop(); task !== undefined; task = work.pop()) {
    if ("pair" in task) {
      pairs.push(task.pair);
    } else {
      split(original, rendered, task.range, pairs, work);
    }
  }
  return pairs;
};

const split = (
  original: readonly Piece[],
  rendered: readonly Piece[],
  range: Range,
  pairs: Pair[],
  work: Task[],
): void => {
  let [originalFrom, originalTo, renderedFrom, renderedTo] = range;
  while (
    originalFrom < originalTo &&
    renderedFrom < renderedTo &&
    original[originalFrom]!.key === rendered[renderedFrom]!.key
  ) {
    pairs.push([originalFrom, renderedFrom]);
    originalFrom += 1;
    renderedFrom += 1;
  }
  while (
    originalFrom < originalTo &&
    renderedFrom < renderedTo &&
    original[originalTo - 1]!.key === rendered[renderedTo - 1]!.key
  ) {
    originalTo -= 1;
    renderedTo -= 1;
    work.push({ pair: [originalTo, renderedTo] });
  }
  const common = uniques(original, rendered, [originalFrom, originalTo, renderedFrom, renderedTo]);
  let [lastOriginal, lastRendered] = [originalTo, renderedTo];
  for (const [originalIndex, renderedIndex] of common.toReversed()) {
    work.push({ range: [originalIndex + 1, lastOriginal, renderedIndex + 1, lastRendered] });
    work.push({ pair: [originalIndex, renderedIndex] });
    [lastOriginal, lastRendered] = [originalIndex, renderedIndex];
  }
  if (common.length > 0) {
    work.push({ range: [originalFrom, lastOriginal, renderedFrom, lastRendered] });
  }
};

const hunk = (
  original: readonly Piece[],
  rendered: readonly Piece[],
  [before, renderedBefore]: Pair,
  [after, renderedAfter]: Pair,
  source: string,
  text: string,
): Edit | undefined => {
  const previous = original[before]!;
  const next = original[after]!;
  const renderedPrevious = rendered[renderedBefore]!;
  const renderedNext = rendered[renderedAfter]!;
  const first = original[before + 1];
  const last = original[after - 1];
  const added = rendered.slice(renderedBefore + 1, renderedAfter);
  const [addedFirst, addedLast] = [added[0], added.at(-1)];
  if (first === undefined || last === undefined || before + 1 >= after) {
    if (addedFirst === undefined || addedLast === undefined) {
      return undefined;
    }
    let inserted = text.slice(renderedPrevious.end, addedLast.end);
    if (previous.end === next.start) {
      inserted += text.slice(addedLast.end, renderedNext.start);
    }
    return { end: previous.end, start: previous.end, text: inserted };
  }
  if (addedFirst === undefined || addedLast === undefined) {
    let { start } = first;
    let { end } = last;
    if (end < next.start && isSpace(source.slice(end, next.start))) {
      end = next.start;
    } else if (
      end === next.start &&
      previous.end < start &&
      isSpace(source.slice(previous.end, start))
    ) {
      start = previous.end;
    }
    return { end, start, text: "" };
  }
  let replaced = text.slice(addedFirst.start, addedLast.end);
  if (previous.end === first.start) {
    replaced = text.slice(renderedPrevious.end, addedFirst.start) + replaced;
  }
  if (last.end === next.start) {
    replaced += text.slice(addedLast.end, renderedNext.start);
  }
  return { end: last.end, start: first.start, text: replaced };
};

const hunks = (
  original: readonly Piece[],
  rendered: readonly Piece[],
  source: string,
  text: string,
): readonly Edit[] => {
  const found: Edit[] = [];
  const pairs = aligned(original, rendered);
  for (let index = 0; index + 1 < pairs.length; index += 1) {
    const [before, renderedBefore] = pairs[index]!;
    const [after, renderedAfter] = pairs[index + 1]!;
    if (after > before + 1 || renderedAfter > renderedBefore + 1) {
      const edit = hunk(original, rendered, pairs[index]!, pairs[index + 1]!, source, text);
      if (edit !== undefined) {
        found.push(edit);
      }
    }
  }
  return found;
};

const refined = (source: string, edit: Edit, rendering: Rendering): readonly Edit[] | undefined => {
  const region = source.slice(edit.start, edit.end);
  const original = lexed(rendering.printed, region);
  const rendered = lexed(rendering.printed, edit.text);
  if (original === undefined || rendered === undefined) {
    return undefined;
  }
  const inside = rendering.anchors.filter(
    ({ node }) => edit.start <= node.start && node.end <= edit.end,
  );
  const bounds: Bound[] = [
    { original: { end: 0, key: -1, start: 0 }, rendered: { end: 0, key: -1, start: 0 } },
  ];
  for (const [index, anchor] of increasing(outermost(inside), ({ node }) => node.start).entries()) {
    bounds.push({
      original: {
        end: anchor.node.end - edit.start,
        key: index,
        start: anchor.node.start - edit.start,
      },
      rendered: { end: anchor.end, key: index, start: anchor.start },
    });
  }
  bounds.push({
    original: { end: region.length, key: -2, start: region.length },
    rendered: { end: edit.text.length, key: -2, start: edit.text.length },
  });
  const edits: Edit[] = [];
  for (let index = 0; index + 1 < bounds.length; index += 1) {
    const left = bounds[index]!;
    const right = bounds[index + 1]!;
    const found = hunks(
      [
        left.original,
        ...between(original, left.original.end, right.original.start),
        right.original,
      ],
      [
        left.rendered,
        ...between(rendered, left.rendered.end, right.rendered.start),
        right.rendered,
      ],
      region,
      edit.text,
    );
    for (const { end, start, text: inserted } of found) {
      edits.push({ end: end + edit.start, start: start + edit.start, text: inserted });
    }
  }
  return edits;
};

export const refine = (
  source: string,
  edits: readonly Edit[],
  renderings: ReadonlyMap<Edit, Rendering>,
): readonly Edit[] => {
  const result = edits.flatMap((edit) => {
    const rendering = renderings.get(edit);
    if (rendering === undefined) {
      return [edit];
    }
    return refined(source, edit, rendering) ?? [edit];
  });
  if (result.length === edits.length && result.every((edit, index) => edit === edits[index])) {
    return edits;
  }
  return result;
};
