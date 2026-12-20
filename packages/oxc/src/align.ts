import type { Node } from "./units.ts";

export interface Step {
  readonly original: number | undefined;
  readonly value: number | undefined;
}

export const align = (original: readonly Node[], value: readonly Node[]): readonly Step[] => {
  const weight = (a: Node, b: Node): number => {
    if (a === b) {
      return value.length + 1;
    }
    if (a.type === b.type) {
      return 1;
    }
    return 0;
  };
  const scores = Array.from({ length: original.length + 1 }, () =>
    Array.from({ length: value.length + 1 }, () => 0),
  );
  for (let i = original.length - 1; i >= 0; i--) {
    for (let j = value.length - 1; j >= 0; j--) {
      const paired = weight(original[i]!, value[j]!);
      let diagonal = 0;
      if (paired !== 0) {
        diagonal = scores[i + 1]![j + 1]! + paired;
      }
      scores[i]![j] = Math.max(scores[i + 1]![j]!, scores[i]![j + 1]!, diagonal);
    }
  }
  const steps: Step[] = [];
  let i = 0;
  let j = 0;
  while (i < original.length || j < value.length) {
    let paired = 0;
    if (i < original.length && j < value.length) {
      paired = weight(original[i]!, value[j]!);
    }
    if (paired !== 0 && scores[i]![j] === scores[i + 1]![j + 1]! + paired) {
      steps.push({ original: i++, value: j++ });
    } else if (i < original.length && (j === value.length || scores[i]![j] === scores[i + 1]![j])) {
      steps.push({ original: i++, value: undefined });
    } else {
      steps.push({ original: undefined, value: j++ });
    }
  }
  return steps;
};
