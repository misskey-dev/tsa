export interface ShapedRow {
  readonly ancestors: readonly string[];
  readonly key: string;
}

export interface TreeShape {
  readonly ends: readonly number[];
  readonly parents: readonly number[];
}

export interface StickyRow {
  readonly index: number;
  readonly position: number;
}

export interface StickyInput {
  readonly maxCount: number;
  readonly rowHeight: number;
  readonly scrollTop: number;
  readonly shape: TreeShape;
  readonly viewHeight: number;
}

const heightRatio = 0.4;

export const treeShape = (rows: readonly ShapedRow[]): TreeShape => {
  const indexes = new Map<string, number>();
  const ends: number[] = [];
  const parents: number[] = [];
  for (const [index, row] of rows.entries()) {
    indexes.set(row.key, index);
    ends.push(index);
    let parent = -1;
    for (const ancestor of row.ancestors) {
      const at = indexes.get(ancestor);
      if (at !== undefined) {
        ends[at] = index;
        parent = at;
      }
    }
    parents.push(parent);
  }
  return { ends, parents };
};

export const stickyOffset = (depth: number, maxCount: number, rowHeight: number): number =>
  Math.min(depth, maxCount) * rowHeight;

const childUnder = (
  shape: TreeShape,
  index: number,
  parent: number | undefined,
): number | undefined => {
  let current = index;
  let above = shape.parents[current] ?? -1;
  while (above !== -1) {
    if (above === parent) {
      return current;
    }
    current = above;
    above = shape.parents[current] ?? -1;
  }
  if (parent === undefined) {
    return current;
  }
  return undefined;
};

export const stickyRows = (input: StickyInput): readonly StickyRow[] => {
  const { maxCount, rowHeight, scrollTop, shape, viewHeight } = input;
  const count = shape.parents.length;
  const indexAt = (offset: number): number | undefined => {
    const index = Math.floor((scrollTop + offset) / rowHeight);
    if (index < 0 || index >= count) {
      return undefined;
    }
    return index;
  };
  const next = (
    under: number,
    parent: number | undefined,
    covered: number,
  ): StickyRow | undefined => {
    const index = childUnder(shape, under, parent);
    if (index === undefined) {
      return undefined;
    }
    const end = shape.ends[index] ?? index;
    if (index === under && end === index) {
      return undefined;
    }
    if (scrollTop + covered <= index * rowHeight) {
      return undefined;
    }
    const bottom = (end + 1) * rowHeight - scrollTop;
    if (covered + rowHeight > bottom && covered <= bottom) {
      return { index, position: bottom - rowHeight };
    }
    return { index, position: covered };
  };
  const first = indexAt(0);
  if (first === undefined || scrollTop <= 0 || viewHeight === 0) {
    return [];
  }
  const found: StickyRow[] = [];
  let under = first;
  let candidate = next(first, undefined, 0);
  while (candidate !== undefined) {
    found.push(candidate);
    if (found.length <= maxCount) {
      const below = indexAt(candidate.position + rowHeight);
      if (below === undefined) {
        break;
      }
      under = below;
    }
    candidate = next(under, candidate.index, found.length * rowHeight);
  }
  const limit = viewHeight * heightRatio;
  const kept: StickyRow[] = [];
  for (const [order, row] of found.entries()) {
    if (order >= maxCount || row.position + rowHeight > limit) {
      break;
    }
    kept.push(row);
  }
  return kept;
};
