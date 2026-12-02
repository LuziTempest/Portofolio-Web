import Image from "next/image";
import type { OrganizationExperience } from "./experience-data";
import styles from "./experience-section.module.css";

type ExperienceSectionProps = {
  organizations: readonly OrganizationExperience[];
};

export function ExperienceSection({ organizations }: ExperienceSectionProps) {
  return (
    <section className={styles.section} id="experience" aria-labelledby="experience-title">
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
