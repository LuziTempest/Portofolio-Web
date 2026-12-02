import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { projects } from "../../../components/projects/project-data";
import { ProjectHeroMedia } from "../../../components/projects/project-hero-media";
import styles from "../../../components/projects/project-detail.module.css";

type ProjectPageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

function getProject(slug: string) {
  const project = projects.find((item) => item.slug === slug);
  if (!project) notFound();
  return project;
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const project = getProject((await params).slug);
  return { title: `${project.title} | Zulkarnaen Ramdhani`, description: project.summary };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const project = getProject((await params).slug);

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <nav className={styles.nav} aria-label="Portfolio">
          <Link href="/#projects" className={styles.back}>Back to projects</Link>
        </nav>

        <section className={styles.hero} aria-labelledby="project-title">
          <div className={styles.intro}>
            <p className={styles.category}>{project.category}</p>
            <h1 id="project-title">{project.title}</h1>
            <p className={styles.summary} lang={project.language}>{project.summary}</p>
          </div>
          <ProjectHeroMedia cover={project.cover} accent={project.accent} />
        </section>

        <section className={styles.chapter} aria-labelledby="overview-title">
          <h2 id="overview-title">Overview and contribution</h2>
          <div className={styles.copy} lang={project.language}>
            <p>{project.workflow}</p>
            <dl className={styles.contribution}>
              <div>
                <dt>{project.language === "id" ? "Kontribusi" : "Contribution"}</dt>
                <dd>{project.contribution}</dd>
              </div>
              <div>
                <dt>{project.language === "id" ? "Hasil terdokumentasi" : "Documented result"}</dt>
                <dd>{project.result}</dd>
              </div>
            </dl>
          </div>
        </section>

        <section className={styles.chapter} aria-labelledby="skills-title">
          <h2 id="skills-title">Skill highlights</h2>
          <div>
            <ul className={styles.skills} lang={project.language}>
              {project.skills.map((skill) => (
                <li key={skill.name}>
                  <h3>{skill.name}</h3>
                  <p>{skill.example}</p>
                </li>
              ))}
            </ul>
            <dl className={styles.tools}>
              <dt>Tools and technologies</dt>
              <dd>{project.tools.join(" · ")}</dd>
            </dl>
          </div>
        </section>

        <section className={styles.documentation} aria-labelledby="documentation-title">
          <h2 id="documentation-title">Documentation</h2>
          <div className={styles.gallery}>
            {project.gallery.map((photo) => (
              <figure key={photo.src}>
                <a href={photo.src} target="_blank" rel="noreferrer" aria-label={`Open full size: ${photo.caption}`}>
                  <Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} sizes="(max-width: 680px) 92vw, (max-width: 1060px) 46vw, 31vw" />
                </a>
                <figcaption>{photo.caption}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        <footer className={styles.footer}>
          <Link href="/#projects" className={styles.back}>Back to projects</Link>
        </footer>
      </div>
    </main>
  );
}
