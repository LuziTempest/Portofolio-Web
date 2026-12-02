import { AboutSection } from "../components/about/about-section";
import { ActivityGallery } from "../components/activities/activity-gallery";
import { ActivityStories } from "../components/activities/activity-stories";
import { ContactSection } from "../components/contact/contact-section";
import { getExperience } from "../components/experience/experience-data";
import { ExperienceSection } from "../components/experience/experience-section";
import { PortfolioHero } from "../components/hero/portfolio-hero";
import { HomeScroll } from "../components/home-scroll";
import { projects } from "../components/projects/project-data";
import { ProjectShowcase } from "../components/projects/project-showcase";
import styles from "./page.module.css";

export const revalidate = 86400;

export default function Home() {
  return (
    <main className={styles.homepage}>
      <HomeScroll />
      <PortfolioHero />
      <AboutSection />
      <ExperienceSection organizations={getExperience()} />
      <ActivityGallery />
      <ProjectShowcase projects={projects.map(({ slug, title, category, cover }) => ({ slug, title, category, cover }))} />
      <ActivityStories />
      <ContactSection />
    </main>
  );
}
