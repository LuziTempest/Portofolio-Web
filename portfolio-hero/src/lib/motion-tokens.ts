// Mirror of the motion tokens in src/app/globals.css (:root) for animations driven from JS.
export const EASE = {
  out: "cubic-bezier(0.22, 1, 0.36, 1)",
  inOut: "cubic-bezier(0.42, 0, 0.58, 1)",
  // Gravity curves for the hero slime: accelerate into the ground, decelerate at the apex.
  fall: "cubic-bezier(0.55, 0, 0.9, 0.5)",
  rise: "cubic-bezier(0.08, 0.55, 0.42, 1)",
} as const;

/** Milliseconds. */
export const DURATION = {
  fast: 150,
  hover: 240,
  reveal: 600,
  heroIntro: 2200,
} as const;
