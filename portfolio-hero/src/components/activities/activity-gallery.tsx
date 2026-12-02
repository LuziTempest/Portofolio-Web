"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { alignInitialSection } from "../section-anchor";
import { activityPhotos } from "./activity-photos";
import {
  createGalleryLayout,
  drawPanel,
  galleryScrollUnits,
  getGalleryProgress,
  getPanel,
  photoOffset,
} from "./gallery-motion";
import styles from "./activity-gallery.module.css";

const photoCount = activityPhotos.length;
const scrollUnits = galleryScrollUnits(photoCount);

export function ActivityGallery() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const [activePhoto, setActivePhoto] = useState(0);

  useLayoutEffect(() => {
    const section = sectionRef.current!;
    const track = trackRef.current!;
    const stage = stageRef.current!;
    const strip = stripRef.current!;
    const cards = Array.from(strip.querySelectorAll<HTMLElement>("[data-gallery-photo]"), (element) => ({
      element,
      image: element.querySelector("img")!,
      outline: element.querySelector<SVGPathElement>("[data-gallery-outline]")!,
      light: element.querySelector<SVGPathElement>("[data-gallery-light]")!,
    }));
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let layout: ReturnType<typeof createGalleryLayout> | null = null;
    let travel = 0;
    let stickyTop = 0;
    let nearby = false;
    let frame = 0;
    let previousDistance = -1;
    let displayedIndex = -1;

    function paint() {
      frame = 0;
      if (!layout || reducedMotion.matches) return;

      const distance = Math.max(0, Math.min(travel, stickyTop - track.getBoundingClientRect().top));
      if (distance === previousDistance) return;
      previousDistance = distance;

      const progress = getGalleryProgress(travel > 0 ? distance / travel : 0, photoCount);
      const index = Math.round(progress.position);
      const selectionChanged = index !== displayedIndex;
      const sweepStrength = Math.sin(Math.PI * progress.sweep);

      for (const [photo, card] of cards.entries()) {
        const offset = photoOffset(photo, progress.position, photoCount);
        const distanceFromCenter = Math.abs(offset);
        const isHighlight = photo === index;

        if (selectionChanged) {
          if (isHighlight) card.element.removeAttribute("aria-hidden");
          else card.element.setAttribute("aria-hidden", "true");
        }
        if (nearby && distanceFromCenter <= 2.4 && card.image.loading === "lazy") {
          card.image.loading = "eager";
        }

        const withinTrack = distanceFromCenter < 2 && (progress.opening > 0 || isHighlight);
        card.element.toggleAttribute("data-gallery-visible", withinTrack);
        if (!withinTrack) continue;

        const side = offset < 0 ? "left" : "right";
        const panel = getPanel(layout, progress, offset);
        const shape = drawPanel(panel, side);
        const edgeWeight = Math.min(1, distanceFromCenter);

        const box = card.element.style;
        box.setProperty("--panel-x", `${shape.x}px`);
        box.setProperty("--panel-y", `${shape.y}px`);
        box.setProperty("--panel-width", `${shape.width}px`);
        box.setProperty("--panel-height", `${shape.height}px`);
        box.setProperty("--panel-opacity", String(panel.opacity));
        box.setProperty("--panel-mask", `path("${shape.outline}")`);
        box.setProperty("--panel-shade", String(edgeWeight * 0.72));
        box.setProperty("--panel-line", String(0.83 - edgeWeight * 0.34));
        box.setProperty("--panel-halo", String(0.25 - edgeWeight * 0.14));
        box.setProperty("--panel-sweep", String(sweepStrength * edgeWeight * panel.opacity));
        card.element.dataset.gallerySide = side;
        card.element.dataset.galleryPosition = isHighlight ? "highlight" : side === "left" ? "afterview" : "preview";
        card.outline.setAttribute("d", shape.outline);
        card.light.setAttribute("d", shape.sweep);
        card.light.setAttribute("stroke-dashoffset", String(0.17 - 1.17 * progress.sweep));
      }

      if (selectionChanged) {
        displayedIndex = index;
        setActivePhoto(index);
      }
    }

    function queuePaint() {
      if (nearby && !frame && !reducedMotion.matches && !document.hidden) {
        frame = requestAnimationFrame(paint);
      }
    }

    function measure() {
      if (reducedMotion.matches) return;

      const stageHeight = stage.offsetHeight;
      stage.style.setProperty("--gallery-stage-height", `${stageHeight}px`);
      layout = createGalleryLayout(strip.clientWidth, strip.clientHeight);
      stickyTop = Number.parseFloat(getComputedStyle(stage).top) || 0;
      travel = Math.max(0, track.offsetHeight - stageHeight);
      previousDistance = -1;
      cancelAnimationFrame(frame);
      paint();
    }

    function applyMotionPreference() {
      section.toggleAttribute("data-gallery-motion", !reducedMotion.matches);
      if (!reducedMotion.matches) {
        measure();
      } else {
        cancelAnimationFrame(frame);
        frame = 0;
        displayedIndex = -1;
        for (const { element } of cards) element.removeAttribute("aria-hidden");
      }
    }

    const resizeObserver = new ResizeObserver(measure);
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      nearby = entry.isIntersecting;
      if (nearby) {
        previousDistance = -1;
        queuePaint();
      } else {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    }, { rootMargin: "320px 0px" });

    applyMotionPreference();
    resizeObserver.observe(stage);
    resizeObserver.observe(strip);
    intersectionObserver.observe(track);
    reducedMotion.addEventListener("change", applyMotionPreference);
    window.addEventListener("scroll", queuePaint, { passive: true });
    document.addEventListener("visibilitychange", queuePaint);

    const landingFrame = reducedMotion.matches ? 0 : alignInitialSection(section);

    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(landingFrame);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      reducedMotion.removeEventListener("change", applyMotionPreference);
      window.removeEventListener("scroll", queuePaint);
      document.removeEventListener("visibilitychange", queuePaint);
      section.removeAttribute("data-gallery-motion");
      for (const { element } of cards) element.removeAttribute("aria-hidden");
    };
  }, []);

  return (
    <section id="activities" ref={sectionRef} className={styles.section} aria-labelledby="activities-title">
      <div
        ref={trackRef}
        className={styles.track}
        data-gallery-track
        style={{ "--gallery-scroll-units": scrollUnits } as CSSProperties}
      >
        <div ref={stageRef} className={styles.stage} data-gallery-stage>
          <header className={styles.header}>
            <h2 id="activities-title">Activity Gallery</h2>
            <p className={styles.hint}>Scroll to browse</p>
          </header>

          <div ref={stripRef} className={styles.strip}>
            {activityPhotos.map((photo, index) => (
              <figure key={photo.file} className={styles.panel} data-gallery-photo={photo.file}>
                <div className={styles.photo}>
                  <Image
                    src={`/images/activities/${photo.file}`}
                    alt={photo.alt}
                    fill
                    sizes="(max-width: 700px) 89vw, (max-width: 1600px) 51vw, 820px"
                    style={{ objectPosition: photo.position }}
                    loading={index === 0 ? "eager" : "lazy"}
                    fetchPriority="low"
                  />
                </div>
                <svg className={styles.edges} aria-hidden="true">
                  <path className={styles.outline} data-gallery-outline />
                  <path className={styles.light} data-gallery-light pathLength={1} strokeDasharray="0.17 1" />
                </svg>
                <figcaption className={styles.staticCaption}>{photo.caption}</figcaption>
              </figure>
            ))}
          </div>

          <footer className={styles.footer}>
            <p className={styles.caption} data-gallery-caption>{activityPhotos[activePhoto].caption}</p>
            <p className={styles.counter}>
              <span className={styles.screenReader}>Photo {activePhoto + 1} of {photoCount}</span>
              <span aria-hidden="true">
                {String(activePhoto + 1).padStart(2, "0")} <span>/</span> {photoCount}
              </span>
            </p>
          </footer>
        </div>
      </div>
    </section>
  );
}
