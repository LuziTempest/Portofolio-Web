"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { gsap, motionPreference, ScrollTrigger, wordReveal } from "./scroll-motion";
import { alignInitialSection } from "./section-anchor";

export function HomeScroll() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.refresh(true);
    const research = document.getElementById("research");
    const landingFrame = research ? alignInitialSection(research) : 0;
    const media = gsap.matchMedia();

    if (research) {
      media.add(motionPreference, () => {
        const words = wordReveal(research.querySelector("#research-title"));
        const reveal = ScrollTrigger.create({
          trigger: research,
          start: "top 64%",
          once: true,
          onEnter: words.play,
        });

        return () => {
          reveal.kill();
          words.revert();
        };
      });
    }

    media.add(`${motionPreference} and (any-pointer: fine)`, () => {
      const lenis = new Lenis({
        autoRaf: false,
        syncTouch: false,
        lerp: 0.14,
        anchors: { immediate: true },
        stopInertiaOnNavigate: true,
      });
      const tick = (seconds: number) => lenis.raf(seconds * 1000);
      const unsubscribe = lenis.on("scroll", (scroll) => {
        if (scroll.isScrolling === "smooth") ScrollTrigger.update();
      });
      gsap.ticker.lagSmoothing(0);
      gsap.ticker.add(tick);

      return () => {
        gsap.ticker.remove(tick);
        gsap.ticker.lagSmoothing(500, 33);
        unsubscribe();
        lenis.destroy();
      };
    });

    return () => {
      cancelAnimationFrame(landingFrame);
      media.revert();
    };
  }, []);

  return null;
}
