"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { HERO_INTRO_TIMING, playHeroIntro } from "./hero-intro";
import { createPortraitParticles } from "./portrait-particles";
import { stickyScroll } from "../scroll-motion";
import styles from "./portfolio-hero.module.css";

const TITLE = "PORTOFOLIO";

const HERO_ASSETS = {
  portrait: "/images/zulkarnaen-portrait.webp",
  slime: "/images/rimuru.png",
};

function clamp(value: number) {
  return Math.min(1, Math.max(0, value));
}

function smoothProgress(start: number, end: number, value: number) {
  const progress = clamp((value - start) / (end - start));
  return progress * progress * (3 - 2 * progress);
}

function showAssetFallback(image: HTMLImageElement, missing: boolean) {
  image.parentElement?.toggleAttribute("data-asset-missing", missing);
}

export function PortfolioHero() {
  const [canFullscreen, setCanFullscreen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    setCanFullscreen(document.fullscreenEnabled);
    const syncFullscreen = () => setFullscreen(Boolean(document.fullscreenElement));
    syncFullscreen();
    document.addEventListener("fullscreenchange", syncFullscreen);
    return () => document.removeEventListener("fullscreenchange", syncFullscreen);
  }, []);

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      setFullscreen(Boolean(document.fullscreenElement));
    }
  }

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const portraitRef = useRef<HTMLImageElement>(null);
  const slimeRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const reflectionRef = useRef<HTMLDivElement>(null);
  const titleBlockRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const finishRef = useRef<(() => void) | null>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current!;
    const stage = stageRef.current!;
    const canvas = canvasRef.current!;
    const portrait = portraitRef.current!;
    const portraitLayer = portrait.parentElement!;
    const slimeImage = slimeRef.current!.querySelector("img")!;
    const heading = headingRef.current!;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let intro: ReturnType<typeof playHeroIntro> | null = null;
    let introStart = 0;
    let assemblyTimer = 0;
    let startFrame = 0;
    let paintFrame = 0;
    let inView = true;
    let canvasHasPaint = false;
    let measuredParticles = false;
    let progress = 0;
    let scrollScene: ReturnType<typeof stickyScroll> | null = null;
    let particles: ReturnType<typeof createPortraitParticles> = null;

    function getParticles() {
      if (!measuredParticles) {
        measuredParticles = true;
        const imageBox = portrait.getBoundingClientRect();
        const canvasBox = canvas.getBoundingClientRect();
        particles = createPortraitParticles(
          canvas,
          portrait,
          canvasBox.width,
          canvasBox.height,
          canvasBox.width < 700,
          {
            x: imageBox.left - canvasBox.left,
            y: imageBox.top - canvasBox.top,
            width: imageBox.width,
            height: imageBox.height,
          },
        );
      }

      return particles;
    }

    function clearCanvas() {
      if (canvasHasPaint) {
        particles?.clear();
        canvasHasPaint = false;
      }
    }

    function queuePaint() {
      if (!paintFrame && inView && !document.hidden && !reducedMotion.matches) {
        paintFrame = requestAnimationFrame(paint);
      }
    }

    function paint() {
      paintFrame = 0;

      if (!inView || document.hidden || reducedMotion.matches) {
        return;
      }

      if (intro) {
        const elapsed = performance.now() - introStart;
        const timing = HERO_INTRO_TIMING;
        if (elapsed < timing.portraitAssemblyStart) return;

        const assembly = smoothProgress(timing.portraitAssemblyStart, timing.portraitAssemblyEnd, elapsed);
        const fadeIn = smoothProgress(timing.portraitAssemblyStart, timing.portraitFadeInEnd, elapsed);
        const photoOpacity = smoothProgress(timing.portraitCrossfadeStart, timing.portraitCrossfadeEnd, elapsed);
        portraitLayer.style.opacity = String(photoOpacity);
        const dustOpacity = fadeIn * (1 - photoOpacity);

        if (dustOpacity > 0 && getParticles()) {
          particles?.draw(assembly, 0, dustOpacity);
          canvasHasPaint = true;
        } else {
          clearCanvas();
        }

        if (photoOpacity < 1) queuePaint();
        return;
      }

      if (progress === 0 || !getParticles()) {
        portraitLayer.style.removeProperty("opacity");
        clearCanvas();
        return;
      }

      const photoOpacity = 1 - smoothProgress(0, 0.23, progress);
      const drift = clamp((progress - 0.04) / 0.96);
      portraitLayer.style.opacity = String(photoOpacity);

      if (progress < 1) {
        particles?.draw(1, drift, 1 - photoOpacity);
        canvasHasPaint = true;
      } else {
        clearCanvas();
      }
    }

    function finishIntro(restoreFocus = false) {
      cancelAnimationFrame(startFrame);
      clearTimeout(assemblyTimer);
      const animation = intro;
      intro = null;
      animation?.cancel();
      delete document.documentElement.dataset.heroBoot;
      delete stage.dataset.intro;
      portraitLayer.style.removeProperty("opacity");
      clearCanvas();
      queuePaint();

      if (restoreFocus && document.activeElement === skipRef.current) {
        heading.focus({ preventScroll: true });
      }
    }

    function startIntro() {
      if (reducedMotion.matches || window.scrollY > 1 || typeof stage.animate !== "function") {
        finishIntro();
        return;
      }

      portraitLayer.style.opacity = "0";
      stage.dataset.intro = "running";
      delete document.documentElement.dataset.heroBoot;
      introStart = performance.now();
      intro = playHeroIntro({
        stage,
        slime: slimeRef.current!,
        shadow: shadowRef.current!,
        reflection: reflectionRef.current!,
        heading,
        letters: Array.from(heading.querySelectorAll("span")),
        titleBlock: titleBlockRef.current!,
        header: headerRef.current!,
        subtitle: subtitleRef.current!,
      });

      assemblyTimer = window.setTimeout(queuePaint, HERO_INTRO_TIMING.portraitAssemblyStart + 16);
      void intro.finished.then(() => finishIntro(true), () => {});
    }

    function enableScrollScene() {
      scrollScene = stickyScroll(section, stage, (value) => {
        progress = value;
        if (intro && value > 0 && window.scrollY > 1) finishIntro(true);
        if (intro) return;
        cancelAnimationFrame(paintFrame);
        paint();
      });
    }

    function onMotionChange() {
      if (reducedMotion.matches) {
        scrollScene?.kill();
        scrollScene = null;
        cancelAnimationFrame(paintFrame);
        paintFrame = 0;
        finishIntro(true);
      } else {
        enableScrollScene();
      }
    }

    function onImageLoad() {
      measuredParticles = false;
      showAssetFallback(portrait, false);
      queuePaint();
    }

    function onVisibilityChange() {
      if (!document.hidden) queuePaint();
    }

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) {
        queuePaint();
      } else {
        cancelAnimationFrame(paintFrame);
        paintFrame = 0;
        clearCanvas();
      }
    });

    let stageWidth = stage.clientWidth;
    let stageHeight = stage.clientHeight;
    const resizeObserver = new ResizeObserver(() => {
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      if (stageWidth !== width || stageHeight !== height) {
        stageWidth = width;
        stageHeight = height;
        if (intro) finishIntro(true);
        clearCanvas();
        measuredParticles = false;
        queuePaint();
      }
    });

    finishRef.current = () => finishIntro(true);
    // A cached error can arrive before React attaches its error handler.
    if (portrait.complete) showAssetFallback(portrait, !portrait.naturalWidth);
    if (slimeImage.complete) showAssetFallback(slimeImage, !slimeImage.naturalWidth);
    intersectionObserver.observe(section);
    resizeObserver.observe(stage);
    if (!reducedMotion.matches) enableScrollScene();
    reducedMotion.addEventListener("change", onMotionChange);
    document.addEventListener("visibilitychange", onVisibilityChange);
    portrait.addEventListener("load", onImageLoad);
    // Give native scroll restoration the initial render before deciding to play.
    startFrame = requestAnimationFrame(() => {
      startFrame = requestAnimationFrame(startIntro);
    });

    return () => {
      finishRef.current = null;
      cancelAnimationFrame(startFrame);
      cancelAnimationFrame(paintFrame);
      clearTimeout(assemblyTimer);
      intro?.cancel();
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      scrollScene?.kill();
      reducedMotion.removeEventListener("change", onMotionChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      portrait.removeEventListener("load", onImageLoad);
    };
  }, []);

  return (
    <section ref={sectionRef} className={styles.hero} aria-labelledby="hero-title" data-hero>
      <div ref={stageRef} className={styles.stage} data-hero-stage>
        <div className={styles.aurora} aria-hidden="true" />
        <div className={styles.frame} aria-hidden="true" />

        <header ref={headerRef} className={styles.header}>
          <p className={styles.name}>
            <span className={styles.mark} aria-hidden="true" />
            Zulkarnaen Ramdhani
          </p>
          {canFullscreen && (
            <button
              type="button"
              className={styles.fullscreen}
              aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
              title={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
              onClick={toggleFullscreen}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={fullscreen ? "M3 9h6V3m12 6h-6V3M3 15h6v6m12-6h-6v6" : "M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6"} />
              </svg>
            </button>
          )}
        </header>

        <div className={styles.portrait} data-hero-portrait>
          {/* Canvas samples this same-origin image at its displayed dimensions. */}
          <img
            ref={portraitRef}
            src={HERO_ASSETS.portrait}
            alt="Zulkarnaen Ramdhani"
            width={1280}
            height={960}
            fetchPriority="high"
            onError={(event) => showAssetFallback(event.currentTarget, true)}
          />
        </div>
        <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />

        <div ref={titleBlockRef} className={styles.titleBlock}>
          <h1 ref={headingRef} className={styles.title} id="hero-title" aria-label={TITLE} tabIndex={-1}>
            {Array.from(TITLE, (letter, index) => (
              <span key={index} aria-hidden="true">{letter}</span>
            ))}
          </h1>
          <p ref={subtitleRef} className={styles.subtitle}>Software Developer</p>
        </div>

        <div ref={shadowRef} className={styles.shadow} aria-hidden="true" />
        <div ref={reflectionRef} className={styles.reflection} aria-hidden="true" />
        <div ref={slimeRef} className={styles.slime} aria-hidden="true">
          <img
            src={HERO_ASSETS.slime}
            alt=""
            width={2063}
            height={1518}
            onLoad={(event) => showAssetFallback(event.currentTarget, false)}
            onError={(event) => showAssetFallback(event.currentTarget, true)}
          />
        </div>

        <button ref={skipRef} type="button" className={styles.skip} onClick={() => finishRef.current?.()}>
          Skip intro <span aria-hidden="true">→</span>
        </button>
        <a className={styles.scrollLink} href="#about">
          Scroll to explore
          <span className={styles.scrollArrow} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
