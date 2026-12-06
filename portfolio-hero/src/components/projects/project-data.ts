type ProjectImage = {
  src: string;
  width: number;
  height: number;
};

export type ProjectMedia = ProjectImage & {
  alt: string;
  caption: string;
};

export type ProjectAccent = {
  kind: "aircraft" | "screens";
  layers: readonly ProjectImage[];
};

export type Project = {
  slug: string;
  title: string;
  category: string;
  language: "en" | "id";
  summary: string;
  workflow: string;
  contribution: string;
  result: string;
  skills: readonly { name: string; example: string }[];
  tools: readonly string[];
  cover: ProjectMedia;
  gallery: readonly ProjectMedia[];
  accent: ProjectAccent;
};

const gcs = "/images/projects/ground-control-station";
const streaming = "/images/projects/uav-video-streaming";
const cevio = "/images/projects/cevio";

const inFlight = {
  src: `${streaming}/in-flight-detection.jpg`,
  width: 640,
  height: 480,
  alt: "Aerial camera frame with a detection box around an object on the ground",
  caption: "In-flight object detection test",
};

const portfolioPreview = {
  src: `${cevio}/portfolio-preview.png`,
  width: 1919,
  height: 906,
  alt: "A portfolio generated in CEVIO with a profile and theme controls",
  caption: "Generated portfolio preview",
};

export const projects: readonly Project[] = [
  {
    slug: "ground-control-station",
    title: "Software Ground Control Station (GCS)",
    category: "UAV software",
    language: "en",
    summary: "A web application for monitoring a UAV, planning its missions, and tracking flight telemetry from one ground station.",
    workflow: "The Next.js interface and Flask backend let operators see the aircraft’s position and heading on a map, manage waypoints, and monitor flight instruments during a mission.",
    contribution: "I contributed to development, tested the ground station during UAV field operations, and helped resolve technical issues.",
    result: "The documented interface includes a mission planner with a waypoint table and a live 3D mission view alongside the flight instruments.",
    skills: [
      { name: "Full-stack development", example: "Worked on a ground station built with Next.js, Flask, and Python." },
      { name: "Map-based mission workflows", example: "The interface brings route planning, mission waypoints, and aircraft tracking into the same workflow." },
      { name: "Field testing", example: "Tested the software during field operations and helped investigate technical issues." },
    ],
    tools: ["Next.js", "Flask", "Python"],
    cover: {
      src: `${gcs}/dashboard.png`,
      width: 956,
      height: 557,
      alt: "Ground Control Station dashboard with weather and mission, video, and log shortcuts",
      caption: "Ground Control Station dashboard",
    },
    gallery: [
      {
        src: `${gcs}/mission-planning.webp`,
        width: 1222,
        height: 677,
        alt: "Satellite map with mission waypoints and a waypoint table",
        caption: "Mission planning and waypoint management",
      },
      {
        src: `${gcs}/live-mission.webp`,
        width: 1272,
        height: 675,
        alt: "Three-dimensional mission map beside the UAV flight instruments",
        caption: "Live mission view and aircraft telemetry",
      },
      {
        src: `${gcs}/overview.png`,
        width: 833,
        height: 578,
        alt: "Overview of the camera, configuration, mission, and log screens",
        caption: "Ground station interface overview",
      },
    ],
    accent: {
      kind: "aircraft",
      layers: [
        { src: `${gcs}/aircraft-side.png`, width: 802, height: 323 },
        { src: `${gcs}/aircraft-angle.webp`, width: 960, height: 540 },
      ],
    },
  },
  {
    slug: "uav-video-streaming",
    title: "Cloud-Based UAV Video Streaming and Object Detection",
    category: "Computer vision and cloud",
    language: "en",
    summary: "A video pipeline that streams live footage from a UAV camera and detects objects in the feed.",
    workflow: "The dashboard displays the live camera feed and highlights detected objects in the frame alongside aircraft telemetry. The service was deployed on Microsoft Azure.",
    contribution: "I developed and tested the object detection models, configured the Microsoft Azure deployment, and helped test the streaming pipeline.",
    result: "The gallery documents detections in the live feed and in an aerial frame captured during in-flight testing.",
    skills: [
      { name: "Computer vision", example: "Developed and tested the models used to detect objects in camera footage." },
      { name: "Cloud deployment", example: "Configured Microsoft Azure for the streaming and detection service." },
      { name: "Pipeline testing", example: "Helped test the flow from the aircraft camera to the live dashboard." },
    ],
    tools: ["Microsoft Azure", "Object detection"],
    cover: {
      src: `${streaming}/dashboard-telemetry.png`,
      width: 1131,
      height: 572,
      alt: "Live UAV video with an object detection box and an aircraft telemetry panel",
      caption: "Live video, object detection, and aircraft telemetry",
    },
    gallery: [
      {
        src: `${streaming}/detection-result.png`,
        width: 622,
        height: 588,
        alt: "Detection detail panel showing a detected object in a camera frame",
        caption: "Object detection result",
      },
      inFlight,
    ],
    accent: { kind: "screens", layers: [inFlight] },
  },
  {
    slug: "cevio",
    title: "CEVIO · From CV to Portfolio Web",
    category: "AI web application",
    language: "id",
    summary: "CEVIO menggunakan AI untuk mengubah CV dalam format PDF menjadi situs portofolio interaktif.",
    workflow: "Pengguna mengunggah CV, memilih tema, lalu meninjau portofolio yang dihasilkan. Hasilnya dapat disimpan dan dipublikasikan dari aplikasi.",
    contribution: "Dokumentasi sumber menjelaskan alur produk. Kontribusi individu masih belum tercatat.",
    result: "Dokumentasi memperlihatkan halaman generator, pratinjau portofolio dengan kontrol tema, dan dialog simpan serta publikasi.",
    skills: [
      { name: "Generasi berbantuan AI", example: "Isi CV PDF digunakan untuk membentuk portofolio web." },
      { name: "Alur unggah dan pemilihan tema", example: "Layar generator menggabungkan unggah PDF, opsi tema, dan ringkasan sebelum generasi." },
      { name: "Pratinjau dan publikasi web", example: "Portofolio dapat ditinjau, disimpan, lalu dipublikasikan." },
    ],
    tools: ["AI", "PDF"],
    cover: {
      src: `${cevio}/dashboard.png`,
      width: 1901,
      height: 914,
      alt: "CEVIO homepage introducing its CV-to-portfolio generator",
      caption: "CEVIO homepage",
    },
    gallery: [
      {
        src: `${cevio}/generate.png`,
        width: 1902,
        height: 913,
        alt: "CEVIO generator with PDF upload, theme options, and a generation summary",
        caption: "CV upload and theme selection",
      },
      portfolioPreview,
      {
        src: `${cevio}/publish.png`,
        width: 1919,
        height: 912,
        alt: "Dialog for saving and publishing a generated portfolio",
        caption: "Save and publish a portfolio",
      },
    ],
    accent: { kind: "screens", layers: [portfolioPreview] },
  },
];
