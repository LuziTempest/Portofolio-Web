import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

export { gsap, ScrollTrigger };

export function stickyScroll(
  track: HTMLElement,
  stage: HTMLElement,
  paint: (progress: number, trigger: ScrollTrigger) => void,
  measure?: () => void,
) {
  gsap.registerPlugin(ScrollTrigger);
  const update = (trigger: ScrollTrigger) => paint(trigger.progress, trigger);

  return ScrollTrigger.create({
    trigger: track,
    start: () => {
      measure?.();
      const stickyTop = Number.parseFloat(getComputedStyle(stage).top) || 0;
      return track.getBoundingClientRect().top + window.scrollY - stickyTop;
    },
    end: () => `+=${Math.max(1, track.offsetHeight - stage.offsetHeight)}`,
    onUpdate: update,
    onRefresh: update,
  });
}

export const motionPreference = "(prefers-reduced-motion: no-preference)";

export function wordReveal(headline: HTMLElement | null) {
  let split: SplitText | undefined;
  let animation: gsap.core.Tween | undefined;

  return {
    play() {
      if (!headline || split) return;
      gsap.registerPlugin(SplitText);
      split = SplitText.create(headline, { type: "words", tag: "span", aria: "auto" });
      animation = gsap.fromTo(split.words, { y: 10, opacity: 0.28 }, {
        y: 0,
        opacity: 1,
        duration: 0.42,
        stagger: 0.045,
        ease: "power3.out",
      });
    },
    revert() {
      animation?.kill();
      split?.revert();
    },
  };
}
