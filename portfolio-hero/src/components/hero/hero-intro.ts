const referenceDuration = 4000;
const duration = 4000; // Playback duration in milliseconds.
const titleDescentStart = 2440;
const titleDescentEnd = 3140;

function playbackTime(time: number) {
  return (time / referenceDuration) * duration;
}

export const HERO_INTRO_TIMING = {
  duration,
  portraitAssemblyStart: playbackTime(2480),
  portraitFadeInEnd: playbackTime(2740),
  portraitAssemblyEnd: playbackTime(3770),
  portraitCrossfadeStart: playbackTime(3530),
  portraitCrossfadeEnd: playbackTime(3960),
};

type IntroElements = {
  stage: HTMLElement;
  slime: HTMLElement;
  shadow: HTMLElement;
  reflection: HTMLElement;
  heading: HTMLElement;
  letters: readonly HTMLElement[];
  titleBlock: HTMLElement;
  header: HTMLElement;
  subtitle: HTMLElement;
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

const sweepStart = 1530;
const sweepEnd = 2200;
const fall = "cubic-bezier(0.55, 0, 0.9, 0.5)";
const rise = "cubic-bezier(0.08, 0.55, 0.42, 1)";
const settle = "cubic-bezier(0.22, 1, 0.36, 1)";

function at(time: number) {
  return time / referenceDuration;
}

function translate(x: number, y: number) {
  return `translate3d(${x}px, ${y}px, 0)`;
}

export function playHeroIntro({
  stage,
  slime,
  shadow,
  reflection,
  heading,
  letters,
  titleBlock,
  header,
  subtitle,
}: IntroElements) {
  const stageBounds = stage.getBoundingClientRect();
  const headingBounds = heading.getBoundingClientRect();
  const centerX = stageBounds.width / 2;
  const centerY = stageBounds.height / 2;
  const headingX = centerX - (headingBounds.left - stageBounds.left + headingBounds.width / 2);
  const headingY = centerY - (headingBounds.top - stageBounds.top + headingBounds.height / 2);
  const slimeWidth = slime.offsetWidth;
  const slimeHeight = slime.offsetHeight;
  const ground = centerY + Math.max(headingBounds.height * 0.36, slimeHeight * 0.42);
  const drop = ground + stageBounds.top + 24;
  const bounce = Math.min(stageBounds.height * 0.14, slimeHeight * 1.32);
  const letterCenters = letters.map((letter) => {
    const bounds = letter.getBoundingClientRect();
    return bounds.left - stageBounds.left + bounds.width / 2 + headingX;
  });
  const firstLetter = letterCenters[0] ?? centerX;
  const lastLetter = letterCenters.at(-1) ?? centerX;
  const left = Math.min(firstLetter - 1, Math.max(slimeWidth * 0.2, firstLetter - slimeWidth * 0.68));
  const right = Math.max(lastLetter + 1, Math.min(stageBounds.width - slimeWidth * 0.14, lastLetter + slimeWidth * 0.72));
  const jumpHeight = Math.min(stageBounds.height * 0.1, slimeWidth * 0.72);

  const poses: GelPose[] = [
    { time: 0, x: centerX, lift: drop, scaleX: 0.8, scaleY: 1.24, easing: fall },
    { time: 497, x: centerX, lift: 0, scaleX: 0.88, scaleY: 1.15 },
    { time: 538, x: centerX, lift: 0, scaleX: 1.4, scaleY: 0.61, easing: rise },
    { time: 610, x: centerX, lift: bounce * 0.62, scaleX: 0.86, scaleY: 1.18, easing: rise },
    { time: 716, x: centerX, lift: bounce, scaleX: 1.02, scaleY: 0.98, easing: fall },
    { time: 864, x: centerX, lift: 0, scaleX: 1.24, scaleY: 0.76, easing: rise },
    { time: 958, x: centerX, lift: bounce * 0.38, scaleX: 0.94, scaleY: 1.09, easing: fall },
    { time: 1060, x: centerX, lift: 0, scaleX: 1.15, scaleY: 0.88, easing: rise },
    { time: 1133, x: centerX, lift: bounce * 0.13, scaleX: 0.98, scaleY: 1.03, easing: fall },
    { time: 1190, x: centerX, lift: 0, scaleX: 1.05, scaleY: 0.95, easing: settle },
    { time: 1250, x: centerX, lift: 0, scaleX: 1, scaleY: 1, easing: "ease-in-out" },
    { time: 1435, x: left, lift: 0, scaleX: 1.08, scaleY: 0.9, tilt: -8, easing: fall },
    { time: sweepStart, x: left, lift: 0, scaleX: 1.3, scaleY: 0.69, tilt: -11 },
  ];

  // Linear horizontal motion puts the slime over each letter at its reveal time.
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
    time: 2375,
    x: right + Math.min(28, slimeWidth * 0.4),
    lift: 0,
    scaleX: 0.95,
    scaleY: 0.95,
    tilt: 10,
    opacity: 0,
  };
  poses.push(exitPose, { ...exitPose, time: referenceDuration });

  const animationOptions = { duration: HERO_INTRO_TIMING.duration, fill: "both" } as const;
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

  animate(titleBlock, [
    { offset: 0, transform: translate(headingX, headingY) },
    { offset: at(titleDescentStart), transform: translate(headingX, headingY), easing: settle },
    { offset: at(titleDescentEnd), transform: translate(0, 0) },
    { offset: 1, transform: translate(0, 0) },
  ]);

  letters.forEach((letter, index) => {
    const progress = (letterCenters[index] - left) / (right - left);
    const revealTime = sweepStart + (sweepEnd - sweepStart) * progress;
    animate(letter, [
      { offset: 0, opacity: 0, transform: "translateY(0.2em)" },
      { offset: at(revealTime), opacity: 0, transform: "translateY(0.2em)", easing: settle },
      { offset: at(revealTime + 125), opacity: 1, transform: "translateY(0)" },
      { offset: 1, opacity: 1, transform: "translateY(0)" },
    ]);
  });

  animate(header, [
    { offset: 0, opacity: 0, transform: translate(0, -9) },
    { offset: at(2620), opacity: 0, transform: translate(0, -9), easing: settle },
    { offset: at(3150), opacity: 1, transform: translate(0, 0) },
    { offset: 1, opacity: 1, transform: translate(0, 0) },
  ]);

  animate(subtitle, [
    { offset: 0, opacity: 0, transform: translate(0, 6) },
    { offset: at(2775), opacity: 0, transform: translate(0, 6), easing: settle },
    { offset: at(3280), opacity: 1, transform: translate(0, 0) },
    { offset: 1, opacity: 1, transform: translate(0, 0) },
  ]);

  return {
    finished: Promise.all(animations.map((animation) => animation.finished)).then(() => undefined),
    cancel() {
      for (const animation of animations) {
        animation.cancel();
      }
    },
  };
}
