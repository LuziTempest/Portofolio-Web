"use client";

import Image from "next/image";
import { useLayoutEffect, useRef } from "react";
import styles from "./about-section.module.css";

const PROFILE = {
  name: "Zulkarnaen Ramdhani",
  education: "Informatics Engineering student at ITS",
  focus: "I build full-stack web applications and integrate computer vision into UAV ground control systems.",
  location: "Surabaya, Indonesia",
};

function clampProgress(value: number) {
  return Math.min(1, Math.max(0, value));
}

function easeProgress(value: number) {
  const progress = clampProgress(value);
  return progress * progress * (3 - 2 * progress);
}

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current!;
    const stage = stageRef.current!;
    const panel = panelRef.current!;
    const content = contentRef.current!;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let frame = 0;
    let inView = true;
    let lastProgress = -1;

    function paintProgress() {
      frame = 0;
      if (reducedMotion.matches || !inView) return;

      const scrollRoom = section.offsetHeight - stage.offsetHeight;
      const tallStageOffset = Math.max(0, stage.offsetHeight - window.innerHeight);
      const scrolled = -section.getBoundingClientRect().top - tallStageOffset;
      const progress = scrollRoom > 0 ? clampProgress(scrolled / scrollRoom) : 1;
      if (progress === lastProgress) return;

      const expansion = easeProgress(progress / 0.64);
      const reveal = easeProgress((progress - 0.42) / 0.24);
      stage.style.setProperty("--about-expansion", String(expansion));
      stage.style.setProperty("--about-reveal", String(reveal));
      const hidden = reveal < 0.95;
      if (hidden && content.contains(document.activeElement)) {
        titleRef.current?.focus({ preventScroll: true });
      }
      content.inert = hidden;
      lastProgress = progress;
    }

    function queuePaint() {
      if (!frame && inView && !reducedMotion.matches) {
        frame = requestAnimationFrame(paintProgress);
      }
    }

    function measurePanel() {
      if (reducedMotion.matches) return;

      cancelAnimationFrame(frame);
      const panelWidth = panel.offsetWidth;
      const panelHeight = panel.offsetHeight;
      const compact = stage.clientWidth <= 700;
      const restingWidth = Math.min(panelWidth * (compact ? 0.87 : 0.72), 560);
      const restingHeight = Math.min(panelHeight * 0.63, compact ? 146 : 198);
      stage.style.setProperty("--about-inline-gap", `${(panelWidth - restingWidth) / 2}px`);
      stage.style.setProperty("--about-block-gap", `${(panelHeight - restingHeight) / 2}px`);
      stage.style.setProperty("--about-stage-height", `${stage.offsetHeight}px`);
      lastProgress = -1;
      paintProgress();
    }

    function applyMotionPreference() {
      cancelAnimationFrame(frame);
      frame = 0;
      section.toggleAttribute("data-about-motion", !reducedMotion.matches);
      if (reducedMotion.matches) {
        content.inert = false;
      } else {
        measurePanel();
      }
    }

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) queuePaint();
    });
    const resizeObserver = new ResizeObserver(measurePanel);

    applyMotionPreference();
    intersectionObserver.observe(section);
    resizeObserver.observe(panel);
    resizeObserver.observe(stage);
    window.addEventListener("scroll", queuePaint, { passive: true });
    reducedMotion.addEventListener("change", applyMotionPreference);

    return () => {
      cancelAnimationFrame(frame);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("scroll", queuePaint);
      reducedMotion.removeEventListener("change", applyMotionPreference);
      section.removeAttribute("data-about-motion");
      content.inert = false;
    };
  }, []);

  return (
    <section id="about" ref={sectionRef} className={styles.section} aria-labelledby="about-title">
      <div ref={stageRef} className={styles.stage} data-about-stage>
        <div className={styles.scene} aria-hidden="true">
          <Image
            src="/images/about/background.jpg"
            alt=""
            fill
            sizes="100vw"
            loading="eager"
            fetchPriority="low"
          />
        </div>

        <div ref={panelRef} className={styles.panel}>
          <div className={styles.panelSurface} data-about-panel aria-hidden="true" />
          <h2 id="about-title" ref={titleRef} className={styles.title} tabIndex={-1}>
            <span>About</span>{" "}<span>Me</span>
          </h2>

          <div ref={contentRef} className={styles.contentClip} data-about-content>
            <div className={styles.content}>
              <p className={styles.statement}>Turning Visionary Ideas into Fast, Distinctive Digital Experiences</p>

              <p className={styles.location}>
                <span>Based in {PROFILE.location}</span>
                <span>Available locally and worldwide</span>
              </p>

              <div className={styles.profile}>
                <div className={styles.portrait}>
                  <Image
                    src="/images/about/portrait.png"
                    alt={`Portrait of ${PROFILE.name} in front of team photographs`}
                    fill
                    sizes="(max-width: 700px) 110px, 154px"
                    loading="eager"
                    fetchPriority="low"
                  />
                </div>
                <div className={styles.bio}>
                  <p className={styles.name}>{PROFILE.name}</p>
                  <p className={styles.education}>{PROFILE.education}</p>
                  <p className={styles.focus}>{PROFILE.focus}</p>
                </div>
              </div>

              <div className={styles.actions}>
                <a className={styles.contact} href="/#contact">Get in Touch</a>
                <span className={styles.services}>Services</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
