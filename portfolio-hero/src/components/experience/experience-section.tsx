"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { OrganizationExperience } from "./experience-data";
import styles from "./experience-section.module.css";

type ExperienceSectionProps = {
  organizations: readonly OrganizationExperience[];
};

function clamp(value: number) {
  return Math.min(1, Math.max(0, value));
}

export function ExperienceSection({ organizations }: ExperienceSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const entries = Array.from(section.querySelectorAll<HTMLElement>("[data-experience-entry]"));
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const compact = window.matchMedia("(max-width: 820px)");
    let visible = false;
    let frame = 0;

    function paint() {
      frame = 0;
      const viewport = window.innerHeight;
      const maxLift = compact.matches ? 12 : 20;
      const watermarkTravel = compact.matches ? 44 : 144;
      const bounds = entries.map((entry) => entry.getBoundingClientRect());

      entries.forEach((entry, index) => {
        const { top, height } = bounds[index];
        const arrival = clamp((viewport * 0.99 - top) / (viewport * 0.34));
        const reveal = arrival * arrival * (3 - 2 * arrival);
        const pass = clamp((viewport - top) / (viewport + height));

        entry.style.setProperty("--entry-opacity", String(0.16 + reveal * 0.84));
        entry.style.setProperty("--entry-lift", `${maxLift * (1 - reveal)}px`);
        entry.style.setProperty("--watermark-shift", `${(pass - 0.5) * watermarkTravel}px`);
      });
    }

    function schedulePaint() {
      if (visible && !reducedMotion.matches && !frame) {
        frame = requestAnimationFrame(paint);
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        schedulePaint();
      } else {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    });

    function updateMotionPreference() {
      if (!reducedMotion.matches) {
        schedulePaint();
        return;
      }

      cancelAnimationFrame(frame);
      frame = 0;
      for (const entry of entries) {
        entry.style.removeProperty("--entry-opacity");
        entry.style.removeProperty("--entry-lift");
        entry.style.removeProperty("--watermark-shift");
      }
    }

    observer.observe(section);
    reducedMotion.addEventListener("change", updateMotionPreference);
    window.addEventListener("scroll", schedulePaint, { passive: true });
    window.addEventListener("resize", schedulePaint);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      reducedMotion.removeEventListener("change", updateMotionPreference);
      window.removeEventListener("scroll", schedulePaint);
      window.removeEventListener("resize", schedulePaint);
    };
  }, []);

  return (
    <section ref={sectionRef} className={styles.section} id="experience" aria-labelledby="experience-title">
      <div className={styles.layout}>
        <header className={styles.sticky} data-experience-heading>
          <h2 className={styles.heading} id="experience-title">
            <span>Where</span>{" "}<span>I’ve Been</span>
          </h2>
        </header>

        <ol className={styles.list}>
          {organizations.map((organization) => (
            <li key={organization.id}>
              <article className={styles.entry} data-experience-entry aria-labelledby={`${organization.id}-title`}>
                <div className={styles.watermarkTrack} aria-hidden="true">
                  <span className={styles.watermark} data-experience-watermark>
                    {organization.name}
                  </span>
                </div>

                <div className={styles.entryContent} data-experience-content>
                  <header className={styles.entryHeader}>
                    <div className={styles.logoPlate}>
                      <Image src={organization.logo} alt="" width={56} height={56} className={styles.logo} />
                    </div>
                    <div>
                      <h3 className={styles.organization} id={`${organization.id}-title`}>{organization.name}</h3>
                      <p className={styles.description}>{organization.description}</p>
                    </div>
                  </header>

                  {organization.roles.map((role) => (
                    <div className={styles.role} key={role.title}>
                      <div className={styles.roleHeader}>
                        <h4 className={styles.roleTitle}>{role.title}</h4>
                        <p className={styles.period}>
                          <span>{role.period}</span>
                          {role.duration && <span className={styles.duration}>{role.duration}</span>}
                        </p>
                      </div>

                      <ul className={styles.contributions}>
                        {role.contributions.map((contribution) => <li key={contribution}>{contribution}</li>)}
                      </ul>

                      <dl className={styles.skills}>
                        <div>
                          <dt>Soft Skills</dt>
                          <dd>{role.softSkills.join(", ")}</dd>
                        </div>
                        <div>
                          <dt>Hard Skills</dt>
                          <dd>{role.hardSkills.join(", ")}</dd>
                        </div>
                        <div>
                          <dt>Tools</dt>
                          <dd>{role.tools.join(", ") || "Not specified"}</dd>
                        </div>
                      </dl>
                    </div>
                  ))}
                </div>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
