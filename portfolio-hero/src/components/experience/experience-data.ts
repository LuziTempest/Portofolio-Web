type Month = readonly [year: number, month: number];

type RoleContent = {
  title: string;
  contributions: readonly string[];
  softSkills: readonly string[];
  hardSkills: readonly string[];
  tools: readonly string[];
};

type ExperienceRole = RoleContent & {
  period: string;
  duration: string;
};

export type OrganizationExperience = {
  id: string;
  name: string;
  logo: string;
  description: string;
  roles: readonly ExperienceRole[];
};

type DatedRole = RoleContent & { start: Month; end?: Month };
type OrganizationSource = Omit<OrganizationExperience, "roles"> & {
  roles: readonly DatedRole[];
};

// Adapted from the experience, organization, and project files in the portfolio export.
const organizations: readonly OrganizationSource[] = [
  {
    id: "bayucaraka",
    name: "Bayucaraka ITS",
    logo: "/images/logo/bayucaraka-white.webp",
    description: "Bayucaraka is an ITS research team focused on unmanned aerial vehicles (UAVs).",
    roles: [
      {
        title: "Senior Programmer – Technology Development",
        start: [2025, 1],
        contributions: [
          "Develop a Ground Control Station for map-based UAV monitoring, aircraft control, and mission management.",
          "Integrate AI-powered object detection and cloud services into the ground station.",
          "Test the software during UAV field operations and help resolve technical issues.",
        ],
        softSkills: ["Problem solving", "Field collaboration"],
        hardSkills: ["Full-stack development", "Computer vision", "System testing"],
        tools: ["Next.js", "Flask", "Python", "Microsoft Azure"],
      },
    ],
  },
  {
    id: "lab-alpro",
    name: "Lab Alpro",
    logo: "/images/logo/alpro.webp",
    description: "The Algorithms and Programming Laboratory at ITS supports student learning through lab sessions and workshops.",
    roles: [
      {
        title: "Laboratory Administrator",
        start: [2026, 5],
        contributions: [
          "Guide students through programming fundamentals and data structures, and track their progress in lab sessions.",
          "Develop learning materials and help run lab introductions, expos, and workshops.",
        ],
        softSkills: ["Mentoring", "Clear communication"],
        hardSkills: ["Algorithms and data structures", "Instructional material development"],
        tools: ["Lab learning materials"],
      },
    ],
  },
  {
    id: "bem-fteic",
    name: "BEM FTEIC ITS",
    logo: "/images/logo/bem-fteic.webp",
    description: "BEM FTEIC ITS is the faculty’s student executive board.",
    roles: [
      {
        title: "Assistant Bureau Personalia",
        start: [2026, 1],
        contributions: [
          "Mentored staff, monitored progress, and supported performance evaluations.",
          "Helped run three Development Sessions, two Mentoring Sessions, and the Internalization program.",
          "Supported recruitment, onboarding, and offboarding through Open Recruitment, Welcome Party, and Farewell Party.",
        ],
        softSkills: ["Mentoring", "Team coordination"],
        hardSkills: ["Staff development planning", "Event operations"],
        tools: ["Staff performance evaluations"],
      },
    ],
  },
  {
    id: "schematics",
    name: "Schematics ITS",
    logo: "/images/logo/schematics.svg",
    description: "Schematics ITS includes the National Programming Contest, with Junior and Senior divisions.",
    roles: [
      {
        title: "Expert Staff – NPC (National Programming Contest)",
        start: [2026, 6],
        contributions: [
          "Monitored staff progress and reviewed the competitive programming problems they wrote.",
          "Oversaw contest operations and supported participant technical meetings.",
        ],
        softSkills: ["Staff supervision", "Participant communication"],
        hardSkills: ["Programming problem review", "Contest operations"],
        tools: ["Contest problem sets"],
      },
      {
        title: "Staff – NPC (National Programming Contest)",
        start: [2025, 3],
        end: [2025, 10],
        contributions: [
          "Designed and validated competitive programming problems for the Junior and Senior divisions.",
          "Answered participant questions and reviewed code submissions for correctness.",
        ],
        softSkills: ["Attention to detail", "Participant communication"],
        hardSkills: ["Problem design and validation", "Code review"],
        tools: ["Contest problem sets", "Participant code submissions"],
      },
    ],
  },
];

const monthLabel = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  timeZone: "UTC",
});

const jakartaMonth = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "numeric",
  timeZone: "Asia/Jakarta",
});

function formatMonth([year, month]: Month) {
  return monthLabel.format(new Date(Date.UTC(year, month - 1, 1)));
}

function formatDuration(start: Month, end: Month) {
  // The export gives month precision, so the start and end months both count.
  const total = (end[0] - start[0]) * 12 + end[1] - start[1] + 1;
  const years = Math.floor(total / 12);
  const months = total % 12;

  return [
    years > 0 && `${years} ${years === 1 ? "year" : "years"}`,
    months > 0 && `${months} ${months === 1 ? "month" : "months"}`,
  ].filter(Boolean).join(" ");
}

export function getExperience(asOf = new Date()): readonly OrganizationExperience[] {
  const dateParts = jakartaMonth.formatToParts(asOf);
  const year = Number(dateParts.find((part) => part.type === "year")?.value);
  const month = Number(dateParts.find((part) => part.type === "month")?.value);
  const current: Month = [year, month];

  return organizations.map(({ roles, ...organization }) => ({
    ...organization,
    roles: roles.map(({ start, end, ...role }) => ({
      ...role,
      period: `${formatMonth(start)} – ${end ? formatMonth(end) : "Present"}`,
      duration: formatDuration(start, end ?? current),
    })),
  }));
}
