"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { alignInitialSection } from "../section-anchor";
import { SLIME_IMAGE } from "../slime-image";
import styles from "./contact-section.module.css";

const publicEmail = "luzinaen@gmail.com";
const contacts = [
  { platform: "LinkedIn", account: "zulkarnaenramdhani", href: "https://id.linkedin.com/in/zulkarnaenramdhani", icon: "linkedin" },
  { platform: "Email", account: publicEmail, href: `mailto:${publicEmail}`, icon: "mail" },
] as const;
const collaborations = ["Web Development", "Project Collaboration", "Freelance Opportunities"];
const fields = [
  { name: "name", label: "Name", autocomplete: "name" },
  { name: "email", label: "Email", autocomplete: "email" },
  { name: "message", label: "Message", autocomplete: "off" },
] as const;

type Field = (typeof fields)[number]["name"];
type Errors = Partial<Record<Field, string>>;
type Icon = "linkedin" | "mail" | "arrow" | "check";

function ContactIcon({ icon }: { icon: Icon }) {
  if (icon === "linkedin") return <span className={styles.linkedin} aria-hidden="true">in</span>;

  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {icon === "mail" && <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>}
      {icon === "arrow" && <path d="M4 12h15m-6-6 6 6-6 6" />}
      {icon === "check" && <path d="m5 12 4 4L19 6" />}
    </svg>
  );
}

export function ContactSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const slimeRef = useRef<HTMLDivElement>(null);
  const socialListRef = useRef<HTMLUListElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [draftRequested, setDraftRequested] = useState(false);

  useLayoutEffect(() => {
    const section = sectionRef.current!;
    const slime = slimeRef.current!;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.18) return;
      section.setAttribute("data-contact-bounce", "");
      observer.disconnect();
    }, { threshold: 0.18 });
    // Each contact card plays its entrance once, when 30% of it is in view.
    const socialObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.setAttribute("data-in-view", "");
        socialObserver.unobserve(entry.target);
      }
    }, { threshold: 0.3 });

    function applyMotion() {
      section.toggleAttribute("data-contact-motion", !reducedMotion.matches);
    }

    applyMotion();
    observer.observe(slime);
    for (const item of socialListRef.current!.children) socialObserver.observe(item);
    reducedMotion.addEventListener("change", applyMotion);
    const landingFrame = reducedMotion.matches ? 0 : alignInitialSection(section);

    return () => {
      observer.disconnect();
      socialObserver.disconnect();
      reducedMotion.removeEventListener("change", applyMotion);
      cancelAnimationFrame(landingFrame);
      section.removeAttribute("data-contact-motion");
    };
  }, []);

  function openDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    const nextErrors: Errors = {};

    if (!name) nextErrors.name = "Enter your name.";
    if (!email) nextErrors.email = "Enter your email address.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextErrors.email = "Enter a valid email address.";
    if (!message) nextErrors.message = "Enter a message.";
    setErrors(nextErrors);

    const firstError = fields.find(({ name: field }) => nextErrors[field]);
    if (firstError) {
      setDraftRequested(false);
      requestAnimationFrame(() => {
        const input = form.elements.namedItem(firstError.name);
        if (input instanceof HTMLElement) input.focus();
      });
      return;
    }

    const subject = encodeURIComponent(`Portfolio inquiry from ${name}`);
    const body = encodeURIComponent(`Name: ${name}\r\nReply email: ${email}\r\n\r\n${message.replace(/\r?\n/g, "\r\n")}`);
    const draft = document.createElement("a");
    draft.href = `mailto:${publicEmail}?subject=${subject}&body=${body}`;
    draft.hidden = true;
    document.body.append(draft);
    draft.click();
    draft.remove();
    setDraftRequested(true);
  }

  return (
    <section id="contact" ref={sectionRef} className={styles.section} aria-labelledby="contact-title">
      <div className={styles.inner}>
        <h2 id="contact-title" className={styles.title}>GET IN TOUCH</h2>

        <div className={styles.layout}>
          <div className={styles.center}>
            <div ref={slimeRef} className={styles.slime} aria-hidden="true">
              <img
                src={SLIME_IMAGE.src}
                srcSet={SLIME_IMAGE.srcSet}
                sizes="5.65rem"
                alt=""
                width={SLIME_IMAGE.width}
                height={SLIME_IMAGE.height}
                loading="lazy"
                decoding="async"
              />
            </div>
            <form
              id="contact-form"
              aria-label="Contact form"
              className={styles.form}
              action={`mailto:${publicEmail}`}
              method="post"
              encType="text/plain"
              tabIndex={-1}
              noValidate
              onSubmit={openDraft}
            >
              {fields.map(({ name, label, autocomplete }) => {
                const attributes = {
                  id: `contact-${name}`,
                  name,
                  autoComplete: autocomplete,
                  required: true,
                  "aria-invalid": errors[name] ? true : undefined,
                  "aria-describedby": errors[name] ? `contact-${name}-error` : undefined,
                  onChange: () => {
                    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
                    if (draftRequested) setDraftRequested(false);
                  },
                };

                return (
                  <div className={styles.field} key={name}>
                    <label htmlFor={attributes.id}>{label}</label>
                    {name === "message" ? (
                      <textarea {...attributes} rows={5} data-lenis-prevent />
                    ) : (
                      <input {...attributes} type={name === "email" ? "email" : "text"} />
                    )}
                    {errors[name] && <p className={styles.error} id={`contact-${name}-error`}>{errors[name]}</p>}
                  </div>
                );
              })}
              <button type="submit" className={styles.submit}>Open Email Draft</button>
              <div role="status" className={styles.status}>
                {draftRequested && "Review and send the draft in your email app."}
              </div>
            </form>
          </div>

          <div className={styles.connect}>
            <h3>Let’s Connect</h3>
            <ul ref={socialListRef} className={styles.socialList}>
              {contacts.map(({ platform, account, href, icon }, index) => (
                <li key={platform} style={{ "--social-index": index } as CSSProperties}>
                  <a
                    href={href}
                    className={styles.social}
                    draggable={false}
                    target={icon === "linkedin" ? "_blank" : undefined}
                    rel={icon === "linkedin" ? "noreferrer" : undefined}
                  >
                    <span className={styles.socialIcon}><ContactIcon icon={icon} /></span>
                    <span className={styles.socialText}>
                      <span className={styles.platform}>{platform}</span>
                      <span className={styles.account}>{account}</span>
                    </span>
                    <span className={styles.arrow}><ContactIcon icon="arrow" /></span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <aside className={styles.collaborate} aria-labelledby="collaboration-title">
            <h3 id="collaboration-title"><a href="#contact-form">Have a Project in Mind?</a></h3>
            <ul>
              {collaborations.map((item) => (
                <li key={item}><span className={styles.check}><ContactIcon icon="check" /></span>{item}</li>
              ))}
            </ul>
          </aside>
        </div>
      </div>
    </section>
  );
}
