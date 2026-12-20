export interface ScrollAxis {
  readonly position: number;
  readonly scrollSize: number;
  readonly trackSize: number;
  readonly viewSize: number;
}

export interface Slider {
  readonly size: number;
  readonly position: number;
}

const minimumSize = 20;
const halves = 2;

const hiddenSize = ({
  scrollSize,
  viewSize,
}: Pick<ScrollAxis, "scrollSize" | "viewSize">): number => Math.max(scrollSize - viewSize, 0);

export const slider = (axis: ScrollAxis): Slider | undefined => {
  const hidden = hiddenSize(axis);
  if (hidden <= 0) {
    return undefined;
  }
  const size = Math.round(
    Math.max(Math.floor((axis.viewSize * axis.trackSize) / axis.scrollSize), minimumSize),
  );
  const position = Math.min(Math.max(axis.position, 0), hidden);
  return { position: Math.round((position * (axis.trackSize - size)) / hidden), size };
};

export const scrollPositionAt = (
  axis: Omit<ScrollAxis, "position">,
  { size }: Pick<Slider, "size">,
  position: number,
): number => {
  const free = axis.trackSize - size;
  if (free <= 0) {
    return 0;
  }
  return Math.round((Math.min(Math.max(position, 0), free) / free) * hiddenSize(axis));
};

export const scrollPositionCentered = (
  axis: Omit<ScrollAxis, "position">,
  placed: Pick<Slider, "size">,
  offset: number,
): number => scrollPositionAt(axis, placed, offset - placed.size / halves);

export const scrollPositionPaged = (
  { position, viewSize }: Pick<ScrollAxis, "position" | "viewSize">,
  placed: Pick<Slider, "position">,
  offset: number,
): number => {
  if (offset < placed.position) {
    return position - viewSize;
  }
  return position + viewSize;
};
