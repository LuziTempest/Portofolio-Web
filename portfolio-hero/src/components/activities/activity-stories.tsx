"use client";

import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { alignInitialSection } from "../section-anchor";
import { gsap, motionPreference, ScrollTrigger, stickyScroll, wordReveal } from "../scroll-motion";
import styles from "./activity-stories.module.css";

const stories = [
  {
    category: null,
    title: "Research, teaching, and contests.",
    description: "My work across UAV research, programming education, and competitive programming.",
    shadows: ["Research", "Contests"],
  },
  {
    category: "UAV Research",
    title: "Ground station development",
    description: "Build map-based tracking and mission controls with the Bayucaraka UAV Research Team.",
    shadows: ["UAV Research", "Ground Station"],
  },
  {
    category: "Flight Testing",
    title: "Mission software testing",
    description: "Test ground station software during UAV missions and help prepare flight setups.",
    shadows: ["Flight Testing", "Mission Software"],
  },
  {
    category: "Robotics",
    title: "UAV video streaming",
    description: "Develop and test object detection models for live UAV footage and configure the Microsoft Azure deployment.",
    shadows: ["Robotics", "Video Streaming"],
  },
  {
    category: "Teaching",
    title: "Programming labs",
    description: "Help ITS students practice programming and work through data structures in lab sessions.",
    shadows: ["Teaching", "Programming Labs"],
  },
  {
    category: "Lab Support",
    title: "Learning materials and workshops",
    description: "Prepare learning materials and help run lab sessions and workshops with the Algorithms and Programming Laboratory.",
    shadows: ["Lab Support", "Workshops"],
  },
  {
    category: "Competitive Programming",
    title: "Problem setting and review",
    description: "Write, validate, and review problems for the junior and senior divisions of the National Programming Contest.",
    shadows: ["Competitive", "Problem Setting"],
  },
];

const readingDistance = 1.24;
const transitionDistance = 0.68;
const stride = readingDistance + transitionDistance;
const scrollUnits = (stories.length - 1) * stride + readingDistance;

function clamp(value: number) {
  return Math.max(0, Math.min(1, value));
}

function ease(value: number) {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
}

export function ActivityStories() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current!;
    const track = trackRef.current!;
    const stage = stageRef.current!;
    const panels = Array.from(stage.querySelectorAll<HTMLElement>("[data-story-panel]"));
    const media = gsap.matchMedia();

    media.add(motionPreference, () => {
      section.setAttribute("data-story-motion", "");
      const words = wordReveal(section.querySelector("#research-title"));
      let lastIndex = -1;
      let lastTurn = -1;
      const scene = stickyScroll(track, stage, (progress) => {
        const units = progress * scrollUnits;
        const index = Math.min(panels.length - 1, Math.floor(units / stride));
        const turn = index === panels.length - 1 ? 0 : ease((units - index * stride - readingDistance) / transitionDistance);

        if (index === lastIndex && turn === lastTurn) return;
        lastIndex = index;
        lastTurn = turn;

        for (const [panelIndex, panel] of panels.entries()) {
          const relative = panelIndex - index - turn;
          const visible = Math.abs(relative) < 1;
          panel.toggleAttribute("data-story-visible", visible);
          if (!visible) continue;

          panel.style.setProperty("--story-offset", String(relative));
          panel.style.setProperty("--copy-opacity", String(1 - ease((Math.abs(relative) - 0.18) / 0.68)));
          panel.style.setProperty("--shadow-opacity", String(1 - Math.abs(relative)));
        }
      }, () => stage.style.setProperty("--story-stage-height", `${stage.offsetHeight}px`));

      const reveal = ScrollTrigger.create({
        trigger: track,
        start: "top 64%",
        once: true,
        onEnter: () => words.play(),
      });
      const landingFrame = alignInitialSection(section);

      return () => {
        scene.kill();
        reveal.kill();
        words.revert();
        cancelAnimationFrame(landingFrame);
        section.removeAttribute("data-story-motion");
      };
    });

    return () => media.revert();
  }, []);

  return (
    <section id="research" ref={sectionRef} className={styles.section} aria-labelledby="research-title">
      <div ref={trackRef} className={styles.track} data-story-track style={{ "--story-units": scrollUnits } as CSSProperties}>
        <div ref={stageRef} className={styles.stage} data-story-stage>
          {stories.map(({ category, title, description, shadows }, index) => (
            <div className={styles.panel} data-story-panel={index} key={title}>
              <span className={`${styles.shadow} ${styles.upper}`} data-story-upper aria-hidden="true">{shadows[0]}</span>
              <span className={`${styles.shadow} ${styles.lower}`} data-story-lower aria-hidden="true">{shadows[1]}</span>
              <div className={styles.copy} data-story-copy>
                {category ? (
                  <>
                    <p className={styles.category}>{category}</p>
                    <h3>{title}</h3>
                  </>
                ) : (
                  <h2 id="research-title">{title}</h2>
                )}
                <p className={styles.description}>{description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
