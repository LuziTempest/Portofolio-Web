"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { alignInitialSection, savedProjectsOffset } from "../section-anchor";
import type { Project } from "./project-data";
import {
  assemblyTime,
  mix,
  orbitPose,
  projectLayout,
  projectPose,
  projectScrollUnits,
  scrollScene,
} from "./project-motion";
import { gsap, motionPreference, stickyScroll } from "../scroll-motion";
import styles from "./project-showcase.module.css";

const DetailLink = motion.create(Link);

type ProjectCard = Pick<Project, "slug" | "title" | "category" | "cover">;

function rememberProjectScroll(section: HTMLElement) {
  const state: unknown = window.history.state;
  const historyState = state && typeof state === "object" ? state : {};
  window.history.replaceState({ ...historyState, portfolioProjectsOffset: -section.getBoundingClientRect().top }, "");
}

function restoreProjectScroll(section: HTMLElement) {
  const offset = savedProjectsOffset();
  if (offset === null) return 0;

  // The homepage adds its sticky scroll space when its sections mount.
  return requestAnimationFrame(() => {
    const top = window.scrollY + section.getBoundingClientRect().top + offset;
    window.scrollTo({ top, behavior: "instant" });
  });
}

export function ProjectShowcase({ projects }: { projects: readonly ProjectCard[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const count = projects.length;
  const reduce = useReducedMotion();

  useLayoutEffect(() => {
    const section = sectionRef.current!;
    const track = trackRef.current!;
    const stage = stageRef.current!;
    const heading = headingRef.current!;
    const cards = Array.from(stage.querySelectorAll<HTMLElement>("[data-project-card]"), (element) => ({
      element,
      image: element.querySelector("img")!,
      caption: element.querySelector<HTMLElement>("[data-project-caption]")!,
      active: null as boolean | null,
    }));
    const media = gsap.matchMedia();
    const restoreFrame = restoreProjectScroll(section);

    media.add(motionPreference, () => {
      section.setAttribute("data-project-motion", "");
      let layout: ReturnType<typeof projectLayout>;
      let scene = scrollScene(0, count);
      let lastScene: typeof scene | null = null;
      let elapsed = 0;
      let lastElapsed = -1;
      let ticking = false;
      let titleVisible = false;
      let started = false;

      function paint() {
        const sceneChanged = lastScene !== scene;
        if (!sceneChanged && lastElapsed === elapsed) return;
        lastScene = scene;
        lastElapsed = elapsed;

        if (sceneChanged) {
          stage.style.setProperty("--title-x", `${mix(layout.center.x, layout.heading.x, scene.departure)}px`);
          stage.style.setProperty("--title-y", `${mix(layout.center.y, layout.heading.y, scene.departure)}px`);
          stage.style.setProperty("--title-scale", String(mix(1, layout.headingScale, scene.departure)));
          stage.style.setProperty("--orbit-opacity", String(1 - scene.departure));
        }

        for (const [index, card] of cards.entries()) {
          const from = orbitPose(layout, index, count, elapsed);
          const pose = projectPose(layout, index, scene, from);
          const style = card.element.style;
          style.setProperty("--card-x", `${pose.x}px`);
          style.setProperty("--card-y", `${pose.y}px`);
          style.setProperty("--card-scale", String(pose.scale));
          style.setProperty("--card-opacity", String(pose.opacity));
          style.setProperty("--card-light", String(pose.light));
          style.setProperty("--card-z", String(pose.z));
          style.setProperty("--caption-opacity", String(Math.max(0, Math.min(1, (pose.emphasis - 0.57) / 0.33))));

          const active = pose.emphasis >= 0.69;
          if (card.active !== active) {
            if (!active && card.caption.contains(document.activeElement)) heading.focus({ preventScroll: true });
            card.element.toggleAttribute("data-project-active", active);
            if (active) card.element.removeAttribute("aria-hidden");
            else card.element.setAttribute("aria-hidden", "true");
            card.caption.inert = !active;
            card.active = active;
          }
        }
      }

      function tick(_time: number, delta: number) {
        elapsed += Math.min(delta, 48);
        paint();
      }

      function updateTicker() {
        const active = titleVisible && scene.departure === 0 && !document.hidden;
        if (ticking === active) return;
        ticking = active;
        if (active) gsap.ticker.add(tick);
        else gsap.ticker.remove(tick);
      }

      const trigger = stickyScroll(track, stage, (progress) => {
        scene = scrollScene(progress, count);
        if (!started && scene.departure > 0) elapsed = assemblyTime(count);
        updateTicker();
        paint();
      }, () => {
        const height = stage.offsetHeight;
        layout = projectLayout(stage.clientWidth, height, heading.offsetWidth);
        stage.style.setProperty("--project-stage-height", `${height}px`);
        stage.style.setProperty("--cover-width", `${layout.cardWidth}px`);
        stage.style.setProperty("--orbit-width", `${layout.radiusX * 2}px`);
        stage.style.setProperty("--orbit-height", `${layout.radiusY * 2}px`);
        lastScene = null;
      });
      const presence = new IntersectionObserver(([entry]) => {
        titleVisible = entry.isIntersecting;
        if (titleVisible && scene.departure === 0) started = true;
        updateTicker();
      }, { rootMargin: "0px 0px -12px" });
      const images = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        for (const { image } of cards) image.loading = "eager";
        images.disconnect();
      }, { rootMargin: "260px 0px" });
      presence.observe(heading);
      images.observe(stage);
      document.addEventListener("visibilitychange", updateTicker);
      const landingFrame = restoreFrame ? 0 : alignInitialSection(section);

      return () => {
        trigger.kill();
        gsap.ticker.remove(tick);
        presence.disconnect();
        images.disconnect();
        document.removeEventListener("visibilitychange", updateTicker);
        cancelAnimationFrame(landingFrame);
        section.removeAttribute("data-project-motion");
        for (const card of cards) {
          card.element.removeAttribute("aria-hidden");
          card.element.removeAttribute("data-project-active");
          card.caption.inert = false;
          card.active = null;
        }
      };
    });

    return () => {
      media.revert();
      cancelAnimationFrame(restoreFrame);
    };
  }, [count]);

  return (
    <section id="projects" ref={sectionRef} className={styles.section} aria-labelledby="projects-title">
      <div ref={trackRef} className={styles.track} data-project-track style={{ "--project-scroll-units": projectScrollUnits(count) } as CSSProperties}>
        <div ref={stageRef} className={styles.stage} data-project-stage>
          <div className={styles.orbit} aria-hidden="true" />
          <h2 ref={headingRef} tabIndex={-1} id="projects-title" className={styles.heading}>My Project</h2>
          <div className={styles.cards}>
            {projects.map((project) => (
              <article className={styles.card} data-project-card={project.slug} key={project.slug}>
                <motion.div className={styles.cover} whileHover={reduce ? undefined : { scale: 1.012 }} transition={{ duration: 0.2 }}>
                  <Image
                    src={project.cover.src}
                    alt={project.cover.alt}
                    fill
                    sizes="(max-width: 760px) 90vw, (max-width: 1400px) 56vw, 780px"
                    fetchPriority="low"
                  />
                </motion.div>
                <div className={styles.caption} data-project-caption>
                  <div>
                    <p className={styles.category}>{project.category}</p>
                    <h3>{project.title}</h3>
                  </div>
                  <DetailLink className={styles.details} whileHover={reduce ? undefined : { y: -2 }} whileFocus={reduce ? undefined : { y: -2 }} transition={{ duration: 0.18 }} href={`/projects/${project.slug}`} onNavigate={() => {
                    const section = sectionRef.current;
                    if (section) rememberProjectScroll(section);
                  }}>View Details</DetailLink>
                </div>
              </article>
            ))}
          </div>
          <p className={styles.hint}>Scroll to explore</p>
        </div>
      </div>
    </section>
  );
}
