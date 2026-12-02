type Point = { x: number; y: number };

export type ProjectPose = Point & {
  scale: number;
  opacity: number;
  light: number;
  emphasis: number;
  z: number;
};

const orbitScroll = 0.4;
const firstArrival = 1.15;
const projectHold = 0.56;
const exchange = 0.95;
const finalHold = 0.8;
const arrivalDelay = 170;
const arrivalStagger = 190;
const arrivalDuration = 900;
const orbitPeriod = 42_000;

function clamp(value: number) {
  return Math.max(0, Math.min(1, value));
}

function ease(value: number) {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
}

export function mix(from: number, to: number, progress: number) {
  return from + (to - from) * progress;
}

export function projectScrollUnits(count: number) {
  return orbitScroll + firstArrival + (projectHold + exchange) * (count - 1) + finalHold;
}

export function scrollScene(progress: number, count: number) {
  const units = clamp(progress) * projectScrollUnits(count) - orbitScroll;
  const departure = ease(units / firstArrival);
  const turns = Math.max(0, units - firstArrival) / (projectHold + exchange);
  const index = Math.min(count - 1, Math.floor(turns));
  const progressToNext = (turns - index) * (projectHold + exchange) - projectHold;
  const position = index + (index < count - 1 ? ease(progressToNext / exchange) : 0);
  return { departure, position };
}

export function assemblyTime(count: number) {
  return arrivalDelay + (count - 1) * arrivalStagger + arrivalDuration;
}

export function projectLayout(width: number, height: number, titleWidth: number) {
  const compact = width <= 760;
  const gutter = compact ? 18 : Math.min(72, width * 0.042);
  const cardWidth = Math.min(compact ? width - gutter * 2 : width * 0.56, 780, height * 1.28);
  const thumbnailWidth = Math.min(width * (compact ? 0.205 : 0.174), compact ? 124 : 250, height * 0.38);
  const center = { x: width / 2, y: height * 0.49 };
  const radiusX = Math.min(width * (compact ? 0.38 : 0.355), center.x - thumbnailWidth * 0.56 - (compact ? 7 : gutter));
  const radiusY = Math.min(height * (compact ? 0.225 : 0.257), compact ? 158 : 237);
  const headingScale = compact ? 1.08 : 0.74;

  return {
    center,
    radiusX,
    radiusY,
    cardWidth,
    thumbnailWidth,
    focus: { x: compact ? center.x : Math.min(width * 0.685, width - gutter - cardWidth / 2), y: height * 0.46 },
    heading: { x: compact ? center.x : gutter + titleWidth * headingScale / 2, y: height * (compact ? 0.19 : 0.44) },
    headingScale,
    drift: { x: width * (compact ? 0.255 : 0.215), y: height * (compact ? 0.16 : 0.205) },
  };
}

type Layout = ReturnType<typeof projectLayout>;
type ScrollScene = ReturnType<typeof scrollScene>;

function bezier(start: number, one: number, two: number, end: number, t: number) {
  const back = 1 - t;
  return back ** 3 * start + 3 * back ** 2 * t * one + 3 * back * t ** 2 * two + t ** 3 * end;
}

export function orbitPose(layout: Layout, index: number, count: number, elapsed: number): ProjectPose {
  const { center, radiusX, radiusY, thumbnailWidth, cardWidth } = layout;
  const orbitTime = Math.max(0, elapsed - assemblyTime(count));
  const angle = -Math.PI * 0.72 + 2 * Math.PI * (index / count + orbitTime / orbitPeriod);
  const sine = Math.sin(angle);
  const depth = (sine + 1) / 2;
  const destination = { x: center.x + Math.cos(angle) * radiusX, y: center.y + sine * radiusY };
  const scale = thumbnailWidth / cardWidth * (0.88 + 0.24 * depth);
  const arrival = clamp((elapsed - arrivalDelay - index * arrivalStagger) / arrivalDuration);
  const light = 0.12 + depth * 0.15;
  const z = 2 + Math.round(depth * 4);

  if (arrival === 1) return { ...destination, scale, opacity: 1, light, emphasis: 0, z };

  const t = ease(arrival);
  const direction = sine > 0 ? 1 : -1;
  const lane = center.y + direction * radiusY * 1.35;

  return {
    x: bezier(-thumbnailWidth * 0.72, center.x - radiusX * 0.72, destination.x - radiusX * 0.46, destination.x, t),
    y: bezier(center.y + direction * radiusY * 0.33, lane, Math.abs(destination.y - center.y) < radiusY * 0.4 ? lane : destination.y, destination.y, t),
    scale: scale * mix(0.77, 1, t),
    opacity: ease(arrival * 3),
    light,
    emphasis: 0,
    z,
  };
}

export function projectPose(layout: Layout, index: number, scene: ScrollScene, initial: ProjectPose): ProjectPose {
  const t = scene.departure;
  if (t === 0) return initial;

  const offset = Math.max(-1, Math.min(1, index - scene.position));
  const distance = Math.abs(offset);
  const focus = 1 - distance;
  const target: ProjectPose = {
    x: layout.focus.x + offset * layout.drift.x,
    y: layout.focus.y - offset * layout.drift.y,
    scale: 1 - distance * 0.43,
    opacity: ease(focus),
    light: 0.12 + focus * 0.52,
    emphasis: focus,
    z: 7 + index,
  };

  if (t === 1) return target;

  const arc = Math.sin(Math.PI * t) * Math.sign(initial.y - layout.center.y) * layout.radiusY * 0.27;
  return {
    x: mix(initial.x, target.x, t),
    y: mix(initial.y, target.y, t) + arc,
    scale: mix(initial.scale, target.scale, t),
    opacity: mix(initial.opacity, target.opacity, t),
    light: mix(initial.light, target.light, t),
    emphasis: t * target.emphasis,
    z: target.z,
  };
}
