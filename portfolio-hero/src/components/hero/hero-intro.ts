import { DURATION, EASE } from "../../lib/motion-tokens";

const duration = DURATION.heroIntro; // Playback duration in milliseconds.

// Slime choreography, in milliseconds from the start of the intro.
const landings = [398, 691, 848] as const;
const restTime = 1000;
const leanTime = 1120;
const sweepStart = 1180;
const sweepEnd = 1780;
const exitTime = 1920;

export const HERO_INTRO_TIMING = {
  duration,
  // Particles start gathering on the slime's second landing.
  portraitAssemblyStart: landings[1],
  portraitFadeInEnd: 900,
  portraitAssemblyEnd: 1950,
  portraitCrossfadeStart: 1750,
  portraitCrossfadeEnd: 2150,
};

type IntroElements = {
  stage: HTMLElement;
  slime: HTMLElement;
  shadow: HTMLElement;
  reflection: HTMLElement;
  title: HTMLElement;
  letters: readonly HTMLElement[];
};

type GelPose = {
  time: number;
  x: number;
  lift: number;
  scaleX: number;
  scaleY: number;
  tilt?: number;
  opacity?: number;
  easing?: string;
};

const { fall, rise, out: settle } = EASE;

function at(time: number) {
  return time / duration;
}

function translate(x: number, y: number) {
  return `translate3d(${x}px, ${y}px, 0)`;
}

// The title, portrait, and header are visible from the first frame; the intro only adds the slime,
// fills the outlined letters as the slime passes, and lets the particles assemble over the portrait.
export function playHeroIntro({ stage, slime, shadow, reflection, title, letters }: IntroElements) {
  const stageBounds = stage.getBoundingClientRect();
  const titleBounds = title.getBoundingClientRect();
  const centerX = titleBounds.left - stageBounds.left + titleBounds.width / 2;
  const titleCenterY = titleBounds.top - stageBounds.top + titleBounds.height / 2;
  const slimeWidth = slime.offsetWidth;
  const slimeHeight = slime.offsetHeight;
  const ground = titleCenterY + Math.max(titleBounds.height * 0.36, slimeHeight * 0.42);
  const drop = ground + stageBounds.top + 24;
  const bounce = Math.min(stageBounds.height * 0.14, slimeHeight * 1.32);
  const letterCenters = letters.map((letter) => {
    const bounds = letter.getBoundingClientRect();
    return bounds.left - stageBounds.left + bounds.width / 2;
  });
  const firstLetter = letterCenters[0] ?? centerX;
  const lastLetter = letterCenters.at(-1) ?? centerX;
  const left = Math.min(firstLetter - 1, Math.max(slimeWidth * 0.2, firstLetter - slimeWidth * 0.68));
  const right = Math.max(lastLetter + 1, Math.min(stageBounds.width - slimeWidth * 0.14, lastLetter + slimeWidth * 0.72));
  const jumpHeight = Math.min(stageBounds.height * 0.1, slimeWidth * 0.72);

  const poses: GelPose[] = [
    { time: 0, x: centerX, lift: drop, scaleX: 0.8, scaleY: 1.24, easing: fall },
    { time: landings[0], x: centerX, lift: 0, scaleX: 0.88, scaleY: 1.15 },
    { time: 430, x: centerX, lift: 0, scaleX: 1.4, scaleY: 0.61, easing: rise },
    { time: 488, x: centerX, lift: bounce * 0.62, scaleX: 0.86, scaleY: 1.18, easing: rise },
    { time: 573, x: centerX, lift: bounce, scaleX: 1.02, scaleY: 0.98, easing: fall },
    { time: landings[1], x: centerX, lift: 0, scaleX: 1.24, scaleY: 0.76, easing: rise },
    { time: 766, x: centerX, lift: bounce * 0.38, scaleX: 0.94, scaleY: 1.09, easing: fall },
    { time: landings[2], x: centerX, lift: 0, scaleX: 1.15, scaleY: 0.88, easing: rise },
    { time: 906, x: centerX, lift: bounce * 0.13, scaleX: 0.98, scaleY: 1.03, easing: fall },
    { time: 952, x: centerX, lift: 0, scaleX: 1.05, scaleY: 0.95, easing: settle },
    { time: restTime, x: centerX, lift: 0, scaleX: 1, scaleY: 1, easing: EASE.inOut },
    { time: leanTime, x: left, lift: 0, scaleX: 1.08, scaleY: 0.9, tilt: -8, easing: fall },
    { time: sweepStart, x: left, lift: 0, scaleX: 1.3, scaleY: 0.69, tilt: -11 },
  ];

  // Linear horizontal motion puts the slime over each letter at its fill time.
  for (const progress of [0.14, 0.33, 0.5, 0.67, 0.86, 1]) {
    const arc = 4 * progress * (1 - progress);
    poses.push({
      time: sweepStart + (sweepEnd - sweepStart) * progress,
      x: left + (right - left) * progress,
      lift: jumpHeight * arc,
      scaleX: progress === 1 ? 1.22 : 1.04 + 0.16 * arc,
      scaleY: progress === 1 ? 0.78 : 0.94 + 0.1 * arc,
      tilt: (progress - 0.5) * 26,
    });
  }

  const exitPose: GelPose = {
    time: exitTime,
    x: right + Math.min(28, slimeWidth * 0.4),
    lift: 0,
    scaleX: 0.95,
    scaleY: 0.95,
    tilt: 10,
    opacity: 0,
  };
  poses.push(exitPose, { ...exitPose, time: duration });

  const animationOptions = { duration, fill: "both" } as const;
  const animations: Animation[] = [];
  function animate(element: HTMLElement, keyframes: Keyframe[]) {
    animations.push(element.animate(keyframes, animationOptions));
  }

  animate(slime, poses.map(({ time, x, lift, scaleX, scaleY, tilt = 0, opacity = 1, easing }) => ({
    offset: at(time),
    easing,
    opacity,
    transformOrigin: "center bottom",
    transform: `${translate(x - slimeWidth / 2, ground - slimeHeight - lift)} rotate(${tilt}deg) scale(${scaleX}, ${scaleY})`,
  })));

  const shadowWidth = shadow.offsetWidth;
  const shadowHeight = shadow.offsetHeight;
  const reflectionWidth = reflection.offsetWidth;
  const reflectionHeight = reflection.offsetHeight;
  const heightFactor = (lift: number) => Math.max(0, 1 - lift / Math.max(1, bounce * 1.4));

  animate(shadow, poses.map(({ time, x, lift, scaleX, opacity = 1, easing }) => {
    const proximity = heightFactor(lift);
    return {
      offset: at(time),
      easing,
      opacity: opacity * (0.05 + 0.8 * proximity),
      transform: `${translate(x - shadowWidth / 2, ground - shadowHeight / 2)} scale(${scaleX * (1.35 - 0.35 * proximity)}, ${1.3 - 0.3 * proximity})`,
    };
  }));

  animate(reflection, poses.map(({ time, x, lift, scaleX, scaleY, opacity = 1, easing }) => {
    const proximity = heightFactor(lift);
    return {
      offset: at(time),
      easing,
      opacity: opacity * 0.75 * proximity ** 2,
      transform: `${translate(x - reflectionWidth / 2, ground - reflectionHeight * 0.35)} scale(${scaleX}, ${scaleY})`,
    };
  }));

  // Each outlined letter fills from the bottom as the slime passes over it: the mask slides up while its
  // content slides down by the same distance, so the glyph stays put.
  letters.forEach((letter, index) => {
    const mask = letter.querySelector<HTMLElement>("[data-fill-mask]");
    const fill = mask?.firstElementChild;
    if (!mask || !(fill instanceof HTMLElement)) return;
    const progress = (letterCenters[index] - left) / (right - left);
    const fillTime = sweepStart + (sweepEnd - sweepStart) * progress;
    for (const [element, hidden] of [[mask, "translateY(1.2em)"], [fill, "translateY(-1.2em)"]] as const) {
      animate(element, [
        { offset: 0, transform: hidden },
        { offset: at(fillTime), transform: hidden, easing: settle },
        { offset: at(fillTime + DURATION.fast), transform: "translateY(0)" },
        { offset: 1, transform: "translateY(0)" },
      ]);
    }
  });

  return {
    finished: Promise.all(animations.map((animation) => animation.finished)).then(() => undefined),
    cancel() {
      for (const animation of animations) {
        animation.cancel();
      }
    },
  };
}
