export interface Hunk {
  readonly start: number;
  readonly end: number;
  readonly text: string;
}

type Pair = readonly [number, number];

type Range = readonly [number, number, number, number];

type Work = { readonly pair: Pair } | { readonly range: Range };

const lines = (text: string): readonly string[] => text.match(/[^\n]*\n|[^\n]+$/gu) ?? [];

const increasing = (pairs: readonly Pair[]): readonly Pair[] => {
  const tails: number[] = [];
  const previous: number[] = [];
  for (const [index, [, right]] of pairs.entries()) {
    let low = 0;
    let high = tails.length;
    while (low < high) {
      const middle = (low + high) >>> 1;
      if (pairs[tails[middle]!]![1] < right) {
        low = middle + 1;
      } else {
        high = middle;
      }
    }
    previous[index] = tails[low - 1] ?? -1;
    tails[low] = index;
  }
  const chain: Pair[] = [];
  for (let index = tails.at(-1) ?? -1; index !== -1; index = previous[index]!) {
    chain.push(pairs[index]!);
  }
  return chain.toReversed();
};

const uniques = (
  left: readonly string[],
  right: readonly string[],
  [leftFrom, leftTo, rightFrom, rightTo]: Range,
): readonly Pair[] => {
  const counts = new Map<string, readonly [number, number, number, number]>();
  for (let index = leftFrom; index < leftTo; index += 1) {
    const [count, , ...rest] = counts.get(left[index]!) ?? [0, index, 0, -1];
    counts.set(left[index]!, [count + 1, index, ...rest]);
  }
  for (let index = rightFrom; index < rightTo; index += 1) {
    const found = counts.get(right[index]!);
    if (found !== undefined) {
      const [count, at, rightCount] = found;
      counts.set(right[index]!, [count, at, rightCount + 1, index]);
    }
  }
  const pairs: Pair[] = [];
  for (const [inLeft, leftIndex, inRight, rightIndex] of counts.values()) {
    if (inLeft === 1 && inRight === 1) {
      pairs.push([leftIndex, rightIndex]);
    }
  }
  return increasing(pairs.toSorted(([first], [second]) => first - second));
};

const split = (
  left: readonly string[],
  right: readonly string[],
  range: Range,
  pairs: Pair[],
  work: Work[],
): void => {
  let [leftFrom, leftTo, rightFrom, rightTo] = range;
  while (leftFrom < leftTo && rightFrom < rightTo && left[leftFrom] === right[rightFrom]) {
    pairs.push([leftFrom, rightFrom]);
    leftFrom += 1;
    rightFrom += 1;
  }
  while (leftFrom < leftTo && rightFrom < rightTo && left[leftTo - 1] === right[rightTo - 1]) {
    leftTo -= 1;
    rightTo -= 1;
    work.push({ pair: [leftTo, rightTo] });
  }
  const common = uniques(left, right, [leftFrom, leftTo, rightFrom, rightTo]);
  let [lastLeft, lastRight] = [leftTo, rightTo];
  for (const [leftIndex, rightIndex] of common.toReversed()) {
    work.push({ range: [leftIndex + 1, lastLeft, rightIndex + 1, lastRight] });
    work.push({ pair: [leftIndex, rightIndex] });
    [lastLeft, lastRight] = [leftIndex, rightIndex];
  }
  if (common.length > 0) {
    work.push({ range: [leftFrom, lastLeft, rightFrom, lastRight] });
  }
};

const aligned = (left: readonly string[], right: readonly string[]): readonly Pair[] => {
  const pairs: Pair[] = [[-1, -1]];
  const work: Work[] = [{ range: [0, left.length, 0, right.length] }];
  for (let task = work.pop(); task !== undefined; task = work.pop()) {
    if ("pair" in task) {
      pairs.push(task.pair);
    } else {
      split(left, right, task.range, pairs, work);
    }
  }
  pairs.push([left.length, right.length]);
  return pairs;
};

const starts = (pieces: readonly string[]): readonly number[] => {
  const found = [0];
  let total = 0;
  for (const piece of pieces) {
    total += piece.length;
    found.push(total);
  }
  return found;
};

export const hunks = (source: string, formatted: string): readonly Hunk[] => {
  const left = lines(source);
  const right = lines(formatted);
  const leftStarts = starts(left);
  const found: Hunk[] = [];
  const pairs = aligned(left, right);
  for (let index = 0; index + 1 < pairs.length; index += 1) {
    const [leftBefore, rightBefore] = pairs[index]!;
    const [leftAfter, rightAfter] = pairs[index + 1]!;
    if (leftAfter > leftBefore + 1 || rightAfter > rightBefore + 1) {
      found.push({
        end: leftStarts[leftAfter]!,
        start: leftStarts[leftBefore + 1]!,
        text: right.slice(rightBefore + 1, rightAfter).join(""),
      });
    }
  }
  return found;
};

export const within = (found: readonly Hunk[], start: number, end: number): readonly Hunk[] =>
  found.filter(
    (hunk) =>
      (hunk.start < end && start < hunk.end) ||
      (hunk.start === hunk.end && start <= hunk.start && hunk.start <= end),
  );
