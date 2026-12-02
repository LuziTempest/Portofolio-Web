"use client";

import Image from "next/image";
import Link from "next/link";
import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { alignInitialSection } from "../section-anchor";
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
import styles from "./project-showcase.module.css";

type ProjectCard = Pick<Project, "slug" | "title" | "category" | "cover">;

export function ProjectShowcase({ projects }: { projects: readonly ProjectCard[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const count = projects.length;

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
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let layout: ReturnType<typeof projectLayout> | null = null;
    let frame = 0;
    let nearby = false;
    let started = false;
    let elapsed = 0;
    let lastTick: number | null = null;
    let lastOffset = -1;
    let lastElapsed = -1;
    let travel = 0;
    let stickyTop = 0;
    let stageHeight = 0;

    function paint(now: number) {
      frame = 0;
      if (!layout || reducedMotion.matches) return;

      const trackBounds = track.getBoundingClientRect();
      const offset = Math.max(0, Math.min(travel, stickyTop - trackBounds.top));
      const scene = scrollScene(travel > 0 ? offset / travel : 0, count);
      const stageTop = Math.min(trackBounds.bottom - stageHeight, Math.max(stickyTop, trackBounds.top));
      const titleVisible = stageTop + layout.center.y < window.innerHeight - 12 && stageTop + stageHeight > 0;

      if (!started && titleVisible) {
        started = true;
        if (scene.departure > 0) elapsed = assemblyTime(count);
      }

      // Scroll holds the last displayed orbit position until the visitor returns to the opening.
      if (started && titleVisible && scene.departure === 0 && nearby && !document.hidden) {
        if (lastTick !== null) elapsed += Math.max(0, Math.min(48, now - lastTick));
        lastTick = now;
        schedule();
      } else {
        lastTick = null;
      }

      const offsetChanged = lastOffset !== offset;
      if (!offsetChanged && lastElapsed === elapsed) return;
      lastOffset = offset;
      lastElapsed = elapsed;

      if (offsetChanged) {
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

    function schedule() {
      if (!frame && nearby && !reducedMotion.matches && !document.hidden) frame = requestAnimationFrame(paint);
    }

    function measure() {
      if (reducedMotion.matches) return;

      stageHeight = stage.offsetHeight;
      layout = projectLayout(stage.clientWidth, stageHeight, heading.offsetWidth);
      stage.style.setProperty("--project-stage-height", `${stageHeight}px`);
      stage.style.setProperty("--cover-width", `${layout.cardWidth}px`);
      stage.style.setProperty("--orbit-width", `${layout.radiusX * 2}px`);
      stage.style.setProperty("--orbit-height", `${layout.radiusY * 2}px`);
      stickyTop = Number.parseFloat(getComputedStyle(stage).top) || 0;
      travel = Math.max(0, track.offsetHeight - stageHeight);
      lastOffset = -1;
      cancelAnimationFrame(frame);
      paint(performance.now());
    }

    function resetAccess() {
      for (const card of cards) {
        card.element.removeAttribute("aria-hidden");
        card.element.removeAttribute("data-project-active");
        card.caption.inert = false;
        card.active = null;
      }
    }

    function stopPainting() {
      cancelAnimationFrame(frame);
      frame = 0;
      lastTick = null;
    }

    function applyMotionPreference() {
      section.toggleAttribute("data-project-motion", !reducedMotion.matches);
      if (!reducedMotion.matches) measure();
      else {
        stopPainting();
        resetAccess();
      }
    }

    function onVisibilityChange() {
      if (document.hidden) stopPainting();
      else schedule();
    }

    const resizeObserver = new ResizeObserver(measure);
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      nearby = entry.isIntersecting;
      if (nearby) {
        for (const { image } of cards) image.loading = "eager";
        schedule();
      } else {
        stopPainting();
      }
    }, { rootMargin: "200px 0px" });

    applyMotionPreference();
    resizeObserver.observe(stage);
    resizeObserver.observe(heading);
    intersectionObserver.observe(stage);
    reducedMotion.addEventListener("change", applyMotionPreference);
    window.addEventListener("scroll", schedule, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    const landingFrame = reducedMotion.matches ? 0 : alignInitialSection(section);

    return () => {
      stopPainting();
      cancelAnimationFrame(landingFrame);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      reducedMotion.removeEventListener("change", applyMotionPreference);
      window.removeEventListener("scroll", schedule);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      section.removeAttribute("data-project-motion");
      resetAccess();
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
                <div className={styles.cover}>
                  <Image
                    src={project.cover.src}
                    alt={project.cover.alt}
                    fill
                    sizes="(max-width: 760px) 90vw, (max-width: 1400px) 56vw, 780px"
                    fetchPriority="low"
                  />
                </div>
                <div className={styles.caption} data-project-caption>
                  <div>
                    <p className={styles.category}>{project.category}</p>
                    <h3>{project.title}</h3>
                  </div>
                  <Link className={styles.details} href={`/projects/${project.slug}`}>View Details</Link>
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
