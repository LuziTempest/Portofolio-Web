import type { CSSProperties } from "react";
import researchStyles from "./activity-stories.module.css";

const stories = [
  {
    category: null,
    title: "Research, teaching, and contests.",
    description: "My work across UAV research, programming education, and competitive programming.",
    shadows: ["Research", "Contests"],
  },
  {
    category: "UAV Research",
    title: "Ground station development",
    description: "Build map-based tracking and mission controls with the Bayucaraka UAV Research Team.",
    shadows: ["UAV Research", "Ground Station"],
  },
  {
    category: "Flight Testing",
    title: "Mission software testing",
    description: "Test ground station software during UAV missions and help prepare flight setups.",
    shadows: ["Flight Testing", "Mission Software"],
  },
  {
    category: "Robotics",
    title: "UAV video streaming",
    description: "Develop and test object detection models for live UAV footage and configure the Microsoft Azure deployment.",
    shadows: ["Robotics", "Video Streaming"],
  },
  {
    category: "Teaching",
    title: "Programming labs",
    description: "Help ITS students practice programming and work through data structures in lab sessions.",
    shadows: ["Teaching", "Programming Labs"],
  },
  {
    category: "Lab Support",
    title: "Learning materials and workshops",
    description: "Prepare learning materials and help run lab sessions and workshops with the Algorithms and Programming Laboratory.",
    shadows: ["Lab Support", "Workshops"],
  },
  {
    category: "Competitive Programming",
    title: "Problem setting and review",
    description: "Write, validate, and review problems for the junior and senior divisions of the National Programming Contest.",
    shadows: ["Competitive", "Problem Setting"],
  },
];

const readingDistance = 1.3;
const transitionDistance = readingDistance / 2;
const stride = readingDistance + transitionDistance;
const scrollUnits = (stories.length - 1) * stride + readingDistance;
const trackStyle: CSSProperties & { "--story-units": number } = { "--story-units": scrollUnits };

function panelRange(index: number) {
  const lastPanel = index === stories.length - 1;
  const start = index === 0 ? readingDistance : index * stride - transitionDistance;
  const end = lastPanel ? index * stride : (index + 1) * stride;
  const range: CSSProperties & { "--story-start": string; "--story-end": string } = {
    "--story-start": `${100 * start / scrollUnits}%`,
    "--story-end": `${100 * end / scrollUnits}%`,
  };
  return range;
}

export function ActivityStories() {
  return (
    <section id="research" className={researchStyles.section} aria-labelledby="research-title">
      <div className={researchStyles.track} data-story-track style={trackStyle}>
        <div className={researchStyles.stage} data-story-stage>
          {stories.map(({ category, title, description, shadows }, index) => (
            <article className={researchStyles.panel} data-story-panel={index} key={title} style={panelRange(index)}>
              <span className={`${researchStyles.shadow} ${researchStyles.upper}`} data-story-upper aria-hidden="true">{shadows[0]}</span>
              <span className={`${researchStyles.shadow} ${researchStyles.lower}`} data-story-lower aria-hidden="true">{shadows[1]}</span>
              <div className={researchStyles.copy} data-story-copy>
                {category ? (
                  <>
                    <p className={researchStyles.category}>{category}</p>
                    <h3>{title}</h3>
                  </>
                ) : (
                  <h2 id="research-title">{title}</h2>
                )}
                <p className={researchStyles.description}>{description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
