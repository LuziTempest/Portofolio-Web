"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { ProjectAccent, ProjectMedia } from "./project-data";
import styles from "./project-detail.module.css";

export function ProjectHeroMedia({ cover, accent }: { cover: ProjectMedia; accent: ProjectAccent }) {
  const sceneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    const motion = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let frame = 0;
    let x = 0;
    let y = 0;

    function paint() {
      frame = 0;
      const bounds = scene!.getBoundingClientRect();
      scene!.style.setProperty("--depth-x", `${(x - bounds.left) / bounds.width - 0.5}`);
      scene!.style.setProperty("--depth-y", `${(y - bounds.top) / bounds.height - 0.5}`);
    }

    function move(event: PointerEvent) {
      if (!motion.matches || event.pointerType === "touch") return;
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = requestAnimationFrame(paint);
    }

    function reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      scene!.style.removeProperty("--depth-x");
      scene!.style.removeProperty("--depth-y");
    }

    scene.addEventListener("pointermove", move, { passive: true });
    scene.addEventListener("pointerleave", reset);
    scene.addEventListener("pointercancel", reset);
    motion.addEventListener("change", reset);
    return () => {
      reset();
      scene.removeEventListener("pointermove", move);
      scene.removeEventListener("pointerleave", reset);
      scene.removeEventListener("pointercancel", reset);
      motion.removeEventListener("change", reset);
    };
  }, []);

  return (
    <div ref={sceneRef} className={styles.scene} data-project-depth data-accent={accent.kind}>
      <figure className={styles.cover}>
        <Image
          src={cover.src}
          alt={cover.alt}
          width={cover.width}
          height={cover.height}
          sizes="(max-width: 800px) 92vw, 55vw"
          loading="eager"
          fetchPriority="high"
        />
        <figcaption>{cover.caption}</figcaption>
      </figure>
      {/* Layers sit beside the cover above the fold; on the GCS page the second layer is the LCP element. */}
      {accent.layers.map((image) => (
        <div className={styles.layer} data-depth-layer key={image.src} aria-hidden="true">
          <Image src={image.src} alt="" width={image.width} height={image.height} sizes="(max-width: 800px) 65vw, 36vw" loading="eager" />
        </div>
      ))}
    </div>
  );
}
