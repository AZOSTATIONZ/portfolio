import type { Project } from "../types/project.ts";

/**
 * PROJECT TEMPLATE — copy this object into the array in src/data/projects.ts.
 *
 *  • Required: id, slug, title, category, shortDescription, detailedDescription,
 *    technologies, status, evidence.
 *  • Everything else is optional. Omit a field and its section simply does not
 *    appear on the project page. Never fill a field with a guess.
 *  • Use consistent names so filters group correctly:
 *      microcontrollers   "ESP32", "Arduino Mega 2560", "Arduino Uno", "PIC16F877A", "Raspberry Pi 5"
 *      programmingLanguages  "C", "C++", "Python", "JavaScript", "TypeScript"
 *  • Images: put files in public/projects/<slug>/ and list them in `images` with
 *    real alt text and the pixel size of the file.
 */
export const _template: Project = {
  id: "my-project",
  slug: "my-project",
  title: "My Project",
  tagline: "One sentence on what it does.",
  category: "embedded-systems",
  secondaryCategories: [],

  shortDescription: "One or two sentences for the card and search results.",
  detailedDescription: ["Paragraph one: what it is.", "Paragraph two: how it works."],
  problem: "What problem it addresses.",
  purpose: "What it is for.",
  approach: ["A technical decision.", "Another technical decision."],
  features: [],

  technologies: ["Technology one", "Technology two"],
  hardware: [],
  microcontrollers: [],
  software: [],
  programmingLanguages: [],
  communication: [],

  // architecture: {
  //   caption: "Optional one-line caption.",
  //   nodes: [
  //     { id: "a", label: "Input", detail: "optional", col: 0, row: 0, tone: "io" },
  //     { id: "b", label: "MCU", col: 1, row: 0, tone: "mcu" },
  //   ],
  //   links: [{ from: "a", to: "b", label: "signal" }],
  // },
  // tables: [{ title: "Pin map", columns: ["Pin", "Function"], rows: [["D7", "Sensor"]] }],
  // images: [{ src: "/projects/my-project/photo.jpg", alt: "…", kind: "photo", width: 1600, height: 1000 }],

  repositoryUrl: undefined,
  liveDemoUrl: undefined,

  status: "in-development",
  statusNote: "What the status means for this project.",
  featured: false,
  year: 2026,
  period: "Month 2026",
  context: "Course, module or personal project",
  role: "Individual project",

  outcomes: [],
  limitations: [],
  lessons: [],

  evidence: ["Where the claims on this page come from."],
  published: true,
};
