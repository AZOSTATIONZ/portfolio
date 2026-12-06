/**
 * Skills are grouped by area and deliberately NOT scored. Each skill is linked to
 * the projects that evidence it — either by matching names in the project data
 * (`match`) or by listing project slugs (`projects`). A skill with neither simply
 * shows no evidence chips.
 */
export type SkillField =
  | "technologies"
  | "hardware"
  | "microcontrollers"
  | "software"
  | "programmingLanguages"
  | "communication";

export interface Skill {
  name: string;
  /** Names to look for in the project data (case/punctuation-insensitive, whole words). */
  match?: string[];
  /** Restrict `match` to these fields. Defaults to all of them. */
  fields?: SkillField[];
  /** Explicit project slugs, for skills that cannot be matched by name. */
  projects?: string[];
  /** Where to send people when there is no project to point at. */
  href?: string;
  note?: string;
}

export interface SkillGroup {
  id: string;
  title: string;
  blurb: string;
  skills: Skill[];
}

export const skillGroups: SkillGroup[] = [
  {
    id: "embedded",
    title: "Embedded Systems and Hardware",
    blurb: "Microcontrollers and the circuits around them.",
    skills: [
      { name: "PIC16F877A", match: ["PIC16F877A"], fields: ["microcontrollers"] },
      { name: "Arduino Uno and Mega", match: ["Arduino Uno", "Arduino Mega 2560"], fields: ["microcontrollers"] },
      { name: "ESP32", match: ["ESP32"], fields: ["microcontrollers"] },
      // Evidence is the AZO AI hub (in development). Add more projects here as Pi work is documented.
      { name: "Raspberry Pi", match: ["Raspberry Pi 5"], fields: ["microcontrollers"] },
      {
        name: "Sensor interfacing",
        projects: ["lorasense", "railway-level-crossing-controller", "pic-railway-interlock"],
      },
      {
        name: "Microcontroller programming",
        projects: ["lorasense", "pic-railway-interlock", "pic16f877a-toolkit", "railway-level-crossing-controller"],
      },
    ],
  },
  {
    id: "programming",
    title: "Programming",
    blurb: "Languages used in the projects below.",
    skills: [
      { name: "C", match: ["C"], fields: ["programmingLanguages"] },
      { name: "C++", match: ["C++"], fields: ["programmingLanguages"] },
      { name: "Python", match: ["Python"], fields: ["programmingLanguages"] },
      { name: "TypeScript", match: ["TypeScript"], fields: ["programmingLanguages"] },
    ],
  },
  {
    id: "web",
    title: "Web and Software Development",
    blurb: "Full-stack applications, shipped and deployed.",
    skills: [
      { name: "Next.js and React", projects: ["engisync"] },
      { name: "PostgreSQL and Prisma", projects: ["engisync"] },
      { name: "Authentication (Auth.js)", projects: ["engisync"] },
      { name: "Progressive web apps", projects: ["engisync"] },
      { name: "Local speech-to-text and LLMs", projects: ["voiceflow-ai", "azo-ai"] },
    ],
  },
  {
    id: "software",
    title: "Engineering Software",
    blurb: "Design, simulation and programming tools.",
    skills: [
      { name: "mikroC", match: ["mikroC PRO for PIC"], fields: ["software"] },
      { name: "Proteus", match: ["Proteus"], fields: ["software"] },
      { name: "Arduino IDE", match: ["Arduino IDE"], fields: ["software"] },
      { name: "LabVIEW", match: ["LabVIEW"], fields: ["software"] },
    ],
  },
  {
    id: "iot",
    title: "Communication and IoT",
    blurb: "Moving sensor data and commands between devices.",
    skills: [
      { name: "LoRa wireless communication", projects: ["lorasense"] },
      { name: "Sensor monitoring", projects: ["lorasense"] },
      { name: "Wireless telemetry", projects: ["lorasense"] },
    ],
  },
  {
    id: "tools",
    title: "Development Tools",
    blurb: "How the work is kept and researched.",
    skills: [
      { name: "Git", href: "/#github", note: "Version control across the public repositories." },
      { name: "GitHub", href: "/#github", note: "Public repositories and releases." },
      { name: "AI-assisted technical research" },
    ],
  },
];
