export interface WheelInput {
  readonly altKey: boolean;
  readonly deltaMode: number;
  readonly deltaX: number;
  readonly deltaY: number;
  readonly shiftKey: boolean;
  readonly wheelDeltaX: number | undefined;
  readonly wheelDeltaY: number | undefined;
}

export interface WheelUnits {
  readonly x: number;
  readonly y: number;
}

export interface WheelOptions {
  readonly fastScrollSensitivity: number;
  readonly mac: boolean;
  readonly mouseWheelScrollSensitivity: number;
}

export interface ScrollDelta {
  readonly left: number;
  readonly top: number;
}

export interface Animation {
  readonly duration: number;
  readonly from: number;
  readonly size: number;
  readonly start: number;
  readonly to: number;
}

export interface Animated {
  readonly done: boolean;
  readonly position: number;
}

const notch = 120;
const pixelsPerLine = 40;
const pixelsPerUnit = 50;
const lineMode = 1;
const memory = 5;
const half = 0.5;
const quarter = 0.25;
const nearInteger = 0.01;
const epsilonScale = 100;
const smoothDuration = 125;
const lead = 10;
const farRatio = 2.5;
const skipRatio = 0.75;
const split = 0.33;
const cubic = 3;

const axisUnits = (legacy: number | undefined, delta: number, deltaMode: number): number => {
  if (legacy !== undefined) {
    return legacy / notch;
  }
  if (deltaMode === lineMode) {
    return 0 - delta;
  }
  return 0 - delta / pixelsPerLine;
};

export const wheelUnits = (input: WheelInput): WheelUnits => ({
  x: axisUnits(input.wheelDeltaX, input.deltaX, input.deltaMode),
  y: axisUnits(input.wheelDeltaY, input.deltaY, input.deltaMode),
});

const awayFromZero = (value: number): number => {
  if (value < 0) {
    return Math.floor(value);
  }
  return Math.ceil(value);
};

export const wheelScroll = (
  units: WheelUnits,
  input: Pick<WheelInput, "altKey" | "shiftKey">,
  options: WheelOptions,
): ScrollDelta => {
  let horizontal = units.x * options.mouseWheelScrollSensitivity;
  let vertical = units.y * options.mouseWheelScrollSensitivity;
  if (Math.abs(vertical) >= Math.abs(horizontal)) {
    horizontal = 0;
  } else {
    vertical = 0;
  }
  if (!options.mac && input.shiftKey && horizontal === 0) {
    horizontal = vertical;
    vertical = 0;
  }
  if (input.altKey) {
    horizontal *= options.fastScrollSensitivity;
    vertical *= options.fastScrollSensitivity;
  }
  return {
    left: 0 - awayFromZero(horizontal * pixelsPerUnit),
    top: 0 - awayFromZero(vertical * pixelsPerUnit),
  };
};

interface Remembered {
  readonly score: number;
  readonly x: number;
  readonly y: number;
}

const almostInteger = (value: number): boolean =>
  Math.abs(Math.round(value) - value) < nearInteger + Number.EPSILON * epsilonScale;

const wheelScore = (x: number, y: number, previous: Remembered | undefined): number => {
  if (Math.abs(x) > 0 && Math.abs(y) > 0) {
    return 1;
  }
  let score = half;
  if (!almostInteger(x) || !almostInteger(y)) {
    score += quarter;
  }
  if (previous !== undefined) {
    const nowX = Math.abs(x);
    const nowY = Math.abs(y);
    const thenX = Math.abs(previous.x);
    const thenY = Math.abs(previous.y);
    const smallerX = Math.max(Math.min(nowX, thenX), 1);
    const smallerY = Math.max(Math.min(nowY, thenY), 1);
    if (Math.max(nowX, thenX) % smallerX === 0 && Math.max(nowY, thenY) % smallerY === 0) {
      score -= half;
    }
  }
  return Math.min(Math.max(score, 0), 1);
};

export class WheelClassifier {
  readonly #remembered: Remembered[] = [];

  accept({ x, y }: WheelUnits): void {
    this.#remembered.push({ score: wheelScore(x, y, this.#remembered.at(-1)), x, y });
    if (this.#remembered.length > memory) {
      this.#remembered.shift();
    }
  }

  physical(): boolean {
    if (this.#remembered.length === 0) {
      return false;
    }
    let remaining = 1;
    let weight = half;
    let total = 0;
    for (let index = this.#remembered.length - 1; index >= 0; index -= 1) {
      let share = weight;
      if (index === 0) {
        share = remaining;
      }
      remaining -= share;
      total += this.#remembered[index]!.score * share;
      weight *= half;
    }
    return total <= half;
  }
}

export const startAnimation = (from: number, to: number, size: number, now: number): Animation => ({
  duration: smoothDuration + lead,
  from,
  size,
  start: now - lead,
  to,
});

const easeOut = (progress: number): number => 1 - (1 - progress) ** cubic;

const between = (from: number, to: number, progress: number): number =>
  from + (to - from) * easeOut(progress);

const animatedValue = ({ from, size, to }: Animation, progress: number): number => {
  if (Math.abs(from - to) <= farRatio * size) {
    return between(from, to, progress);
  }
  let near = from - skipRatio * size;
  let far = to + skipRatio * size;
  if (from < to) {
    near = from + skipRatio * size;
    far = to - skipRatio * size;
  }
  if (progress < split) {
    return between(from, near, progress / split);
  }
  return between(far, to, (progress - split) / (1 - split));
};

export const animated = (animation: Animation, now: number): Animated => {
  const progress = (now - animation.start) / animation.duration;
  if (progress >= 1) {
    return { done: true, position: animation.to };
  }
  return { done: false, position: Math.trunc(animatedValue(animation, progress)) };
};
