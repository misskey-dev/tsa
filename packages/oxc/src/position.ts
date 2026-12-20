import { admits, fieldSlot, ownKinds, positional } from "@misskey-dev/tsa-runtime";

export interface Typed {
  readonly type: string;
}

interface Position {
  readonly kinds: readonly string[];
  readonly slot: ReadonlySet<string> | undefined;
}

interface Frame {
  readonly node: Typed;
  readonly parent: Typed | undefined;
  readonly key: string | undefined;
  position: Position | undefined;
}

const positions = new Set(["end", "loc", "parent", "range", "start"]);

export const isPosition = (key: string): boolean => positions.has(key);

export const isTyped = (value: unknown): value is Typed =>
  typeof value === "object" &&
  value !== null &&
  !Array.isArray(value) &&
  typeof Reflect.get(value, "type") === "string";

const frames: Frame[] = [];

export const pushFrame = (
  node: Typed,
  parent: Typed | undefined,
  key: string | undefined,
): void => {
  frames.push({ key, node, parent, position: undefined });
};

export const popFrame = (): void => {
  frames.pop();
};

const childPosition = (
  outer: Position,
  parent: Typed,
  key: string,
  child: object,
  grandparent: Typed | undefined,
): Position => {
  const slot = fieldSlot(outer.kinds, key);
  if (!isTyped(child)) {
    return { kinds: [], slot };
  }
  const own = ownKinds(child);
  const kinds = positional(
    own.filter((kind) => slot.has(kind)),
    parent,
    key,
    grandparent,
  );
  if (kinds.length === 0) {
    return { kinds: own, slot: undefined };
  }
  return { kinds, slot };
};

const framePosition = (index: number): Position => {
  const frame = frames[index]!;
  if (frame.position !== undefined) {
    return frame.position;
  }
  const { node, parent, key } = frame;
  const above: Frame | undefined = frames[index - 1];
  if (parent === undefined || key === undefined) {
    if (above?.node === node) {
      frame.position = framePosition(index - 1);
    } else {
      frame.position = { kinds: ownKinds(node), slot: undefined };
    }
  } else if (above?.node === parent) {
    frame.position = childPosition(framePosition(index - 1), parent, key, node, above.parent);
  } else {
    frame.position = childPosition(
      { kinds: ownKinds(parent), slot: undefined },
      parent,
      key,
      node,
      undefined,
    );
  }
  return frame.position;
};

type Links = Map<object, readonly [parent: Typed, key: string]>;

const linksTo = (root: Typed, target: object): Links | undefined => {
  const links: Links = new Map();
  const queue: Typed[] = [root];
  for (const parent of queue) {
    for (const [key, value] of Object.entries(parent)) {
      if (!isPosition(key) && (Array.isArray(value) || isTyped(value))) {
        if (!links.has(value)) {
          links.set(value, [parent, key]);
        }
        if (value === target) {
          return links;
        }
        for (const item of [value].flat()) {
          if (isTyped(item)) {
            if (item !== value && !links.has(item)) {
              links.set(item, [parent, key]);
            }
            if (item === target) {
              return links;
            }
            queue.push(item);
          }
        }
      }
    }
  }
  return undefined;
};

const searchPosition = (index: number, target: object): Position | undefined => {
  const root = frames[index]!.node;
  const links = linksTo(root, target);
  if (links === undefined) {
    return undefined;
  }
  const chain: (readonly [child: object, parent: Typed, key: string])[] = [];
  for (let child: object = target; child !== root;) {
    const [parent, key] = links.get(child)!;
    chain.push([child, parent, key]);
    child = parent;
  }
  let position = framePosition(index);
  let grandparent = frames[index]!.parent;
  for (const [child, parent, key] of chain.toReversed()) {
    position = childPosition(position, parent, key, child, grandparent);
    grandparent = parent;
  }
  return position;
};

const locate = (subject: Typed): Position | undefined => {
  for (let index = frames.length - 1; index >= 0; index--) {
    if (frames[index]!.node === subject) {
      return framePosition(index);
    }
  }
  if (frames.length === 0) {
    return undefined;
  }
  return searchPosition(frames.length - 1, subject);
};

export const placed = (subject: unknown, kinds: readonly string[]): boolean => {
  if (!isTyped(subject)) {
    return false;
  }
  const own = locate(subject)?.kinds ?? ownKinds(subject);
  return own.some((kind) => kinds.includes(kind));
};

export const standsAs = (subject: unknown, goal: string): boolean => {
  if (!isTyped(subject)) {
    return false;
  }
  const slot = locate(subject)?.slot;
  return slot === undefined || admits(slot, goal);
};
