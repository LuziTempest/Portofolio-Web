"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { alignInitialSection } from "../section-anchor";
import { gsap, motionPreference, stickyScroll } from "../scroll-motion";
import { activityPhotos } from "./activity-photos";
import {
  createGalleryLayout,
  drawPanel,
  galleryPanelHeight,
  galleryPhotoWidth,
  galleryScrollUnits,
  getGalleryProgress,
  getPanel,
  photoOffset,
  photoTransform,
} from "./gallery-motion";
import styles from "./activity-gallery.module.css";

const photoCount = activityPhotos.length;
const scrollUnits = galleryScrollUnits(photoCount);
const photos = activityPhotos.map((photo) => {
  const [focalX, focalY] = photo.position.split(" ").map((axis) => Number.parseFloat(axis) / 100);
  return { ...photo, focalX, focalY, sourceHeight: galleryPhotoWidth * photo.height / photo.width };
});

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
      shade: element.querySelector<HTMLElement>("[data-gallery-shade]")!,
      outline: element.querySelector<HTMLElement>("[data-gallery-outline]")!,
      light: element.querySelector<HTMLElement>("[data-gallery-light]")!,
      crop: "",
    }));
    const media = gsap.matchMedia();

    media.add(motionPreference, () => {
      let layout: ReturnType<typeof createGalleryLayout>;
      let nearby = false;
      let displayedIndex = -1;
      let lastProgress: ReturnType<typeof getGalleryProgress> | null = null;
      let pendingProgress = 0;
      let paintPending = false;
      section.setAttribute("data-gallery-motion", "");
      strip.style.setProperty("--gallery-source-width", `${galleryPhotoWidth}px`);
      strip.style.setProperty("--gallery-panel-height", `${galleryPanelHeight}px`);

      function preload(position: number) {
        if (!nearby) return;
        for (const [index, { image }] of cards.entries()) {
          if (Math.abs(photoOffset(index, position, photoCount)) <= 3 && image.loading === "lazy") {
            image.loading = "eager";
          }
        }
      }

      function paint(value: number) {
        const progress = getGalleryProgress(value, photoCount);
        if (lastProgress?.position === progress.position && lastProgress.scale === progress.scale &&
            lastProgress.opening === progress.opening && lastProgress.sweep === progress.sweep) return;
        lastProgress = progress;
        const index = Math.round(progress.position);
        const selectionChanged = index !== displayedIndex;
        const sweepStrength = Math.sin(Math.PI * progress.sweep);
        if (selectionChanged) preload(progress.position);

        for (const [photo, card] of cards.entries()) {
          const offset = photoOffset(photo, progress.position, photoCount);
          const distanceFromCenter = Math.abs(offset);
          const isHighlight = photo === index;

          if (selectionChanged) {
            if (isHighlight) card.element.removeAttribute("aria-hidden");
            else card.element.setAttribute("aria-hidden", "true");
          }
          const withinTrack = distanceFromCenter < 2 && (progress.opening > 0 || isHighlight);
          card.element.toggleAttribute("data-gallery-visible", withinTrack);
          if (!withinTrack) continue;

          const side = offset < 0 ? "left" : "right";
          const panel = getPanel(layout, progress, offset);
          const shape = drawPanel(panel);
          const edgeWeight = Math.min(1, distanceFromCenter);

          const box = card.element.style;
          box.transform = shape.transform;
          box.opacity = String(panel.opacity);
          card.shade.style.opacity = String(edgeWeight * 0.72);
          card.outline.style.opacity = String(0.83 - edgeWeight * 0.34);
          card.light.style.opacity = String(sweepStrength * edgeWeight * panel.opacity);
          const position = isHighlight ? "highlight" : side === "left" ? "afterview" : "preview";
          if (card.element.dataset.gallerySide !== side) card.element.dataset.gallerySide = side;
          if (card.element.dataset.galleryPosition !== position) card.element.dataset.galleryPosition = position;
          const { sourceHeight, focalX, focalY } = photos[photo];
          const crop = photoTransform(shape, sourceHeight, focalX, focalY);
          if (card.crop !== crop) {
            card.crop = crop;
            card.image.style.transform = crop;
          }
        }

        if (selectionChanged) {
          displayedIndex = index;
          setActivePhoto(index);
        }
      }

      function flushPaint() {
        paintPending = false;
        paint(pendingProgress);
      }

      const trigger = stickyScroll(track, stage, (progress) => {
        pendingProgress = progress;
        if (paintPending) return;
        paintPending = true;
        gsap.ticker.add(flushPaint, true);
      }, () => {
        stage.style.setProperty("--gallery-stage-height", `${stage.offsetHeight}px`);
        layout = createGalleryLayout(strip.clientWidth, strip.clientHeight);
        lastProgress = null;
      });
      const visibility = new IntersectionObserver(([entry]) => {
        nearby = entry.isIntersecting;
        preload(lastProgress?.position ?? 0);
      }, { rootMargin: "480px 0px" });
      visibility.observe(stage);
      const landingFrame = alignInitialSection(section);

      return () => {
        trigger.kill();
        gsap.ticker.remove(flushPaint);
        visibility.disconnect();
        cancelAnimationFrame(landingFrame);
        section.removeAttribute("data-gallery-motion");
        for (const card of cards) {
          card.element.removeAttribute("aria-hidden");
          card.element.style.removeProperty("transform");
          card.element.style.removeProperty("opacity");
          card.image.style.removeProperty("transform");
          card.crop = "";
        }
      };
    });

    return () => media.revert();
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
            {photos.map((photo) => (
              <figure key={photo.file} className={styles.panel} data-gallery-photo={photo.file}>
                <div className={styles.photo} data-gallery-mask>
                  <Image
                    src={`/images/activities/${photo.file}`}
                    alt={photo.alt}
                    width={photo.width}
                    height={photo.height}
                    sizes="(max-width: 700px) 89vw, (max-width: 1600px) 51vw, 820px"
                    style={{ objectPosition: photo.position }}
                    fetchPriority="low"
                  />
                  <span className={styles.shade} data-gallery-shade aria-hidden="true" />
                </div>
                <div className={styles.edges} data-gallery-outline aria-hidden="true">
                  <span className={styles.light} data-gallery-light />
                </div>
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
