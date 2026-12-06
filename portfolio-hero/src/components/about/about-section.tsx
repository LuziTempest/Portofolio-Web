"use client";

import Image from "next/image";
import { useLayoutEffect, useRef } from "react";
import { gsap, motionPreference, stickyScroll, wordReveal } from "../scroll-motion";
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
    const media = gsap.matchMedia();

    media.add(motionPreference, () => {
      section.setAttribute("data-about-motion", "");
      const words = wordReveal(content.querySelector("[data-about-statement]"));

      const trigger = stickyScroll(section, stage, (progress) => {
        const expansion = easeProgress(progress / 0.64);
        const reveal = easeProgress((progress - 0.42) / 0.24);
        stage.style.setProperty("--about-expansion", String(expansion));
        stage.style.setProperty("--about-reveal", String(reveal));
        const hidden = reveal < 0.95;
        if (hidden && content.contains(document.activeElement)) titleRef.current?.focus({ preventScroll: true });
        content.inert = hidden;
        if (progress >= 0.54 && progress < 1) words.play();
      }, () => {
        const width = panel.offsetWidth;
        const height = panel.offsetHeight;
        const compact = stage.clientWidth <= 700;
        const restingWidth = Math.min(width * (compact ? 0.87 : 0.72), 560);
        const restingHeight = Math.min(height * 0.63, compact ? 146 : 198);
        stage.style.setProperty("--about-inline-gap", `${(width - restingWidth) / 2}px`);
        stage.style.setProperty("--about-block-gap", `${(height - restingHeight) / 2}px`);
        stage.style.setProperty("--about-resting-x", String(restingWidth / width));
        stage.style.setProperty("--about-resting-y", String(restingHeight / height));
        stage.style.setProperty("--about-stage-height", `${stage.offsetHeight}px`);
      });

      return () => {
        trigger.kill();
        words.revert();
        section.removeAttribute("data-about-motion");
        content.inert = false;
      };
    });

    return () => media.revert();
  }, []);

  return (
    <section id="about" ref={sectionRef} className={styles.section} aria-labelledby="about-title">
      <div ref={stageRef} className={styles.stage} data-about-stage>
        <div className={styles.scene} aria-hidden="true">
          <Image
            src="/images/about/background.webp"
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
              <p className={styles.statement} data-about-statement>Turning Visionary Ideas into Fast, Distinctive Digital Experiences</p>

              <p className={styles.location}>
                <span>Based in {PROFILE.location}</span>
                <span>Available locally and worldwide</span>
              </p>

              <div className={styles.profile}>
                <div className={styles.portrait}>
                  <Image
                    src="/images/about/portrait.webp"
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
