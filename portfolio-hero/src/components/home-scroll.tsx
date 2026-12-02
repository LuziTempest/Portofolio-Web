"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { gsap, motionPreference, ScrollTrigger } from "./scroll-motion";

export function HomeScroll() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.refresh(true);
    const media = gsap.matchMedia();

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

    return () => media.revert();
  }, []);

  return null;
}
