import type { ProjectCategory, ProjectStatus } from "../types/project.ts";

/** Display labels for categories. Add a category here AND in `ProjectCategory`. */
export const CATEGORIES: Record<ProjectCategory, { label: string; blurb: string }> = {
  "embedded-systems": {
    label: "Embedded Systems",
    blurb: "Firmware on PIC, AVR and ESP32 microcontrollers.",
  },
  iot: {
    label: "IoT",
    blurb: "Connected devices, gateways and monitoring platforms.",
  },
  electronics: {
    label: "Electronics",
    blurb: "Circuit-level design, sensing and drive electronics.",
  },
  "wireless-communication": {
    label: "Wireless Communication",
    blurb: "Radio links, protocols and telemetry.",
  },
  "industrial-automation": {
    label: "Industrial Automation",
    blurb: "Motors, relays, interlocks and sequence control.",
  },
  "monitoring-control": {
    label: "Monitoring and Control",
    blurb: "Sensing a process, then acting on it safely.",
  },
  "software-simulation": {
    label: "Software",
    blurb: "Web applications and desktop tools.",
  },
};

/**
 * Status vocabulary. `tone` drives the colour of the badge:
 *  - "verified": confirmed on hardware or live
 *  - "progress": being built or still being documented
 *  - "design": designed / simulated / reported
 */
export const STATUSES: Record<
  ProjectStatus,
  { label: string; tone: "verified" | "progress" | "design"; meaning: string }
> = {
  "working-prototype": {
    label: "Working prototype",
    tone: "verified",
    meaning: "Built and bench-verified on real hardware.",
  },
  prototype: {
    label: "Prototype",
    tone: "design",
    meaning: "Built as a prototype; results are described in a project report.",
  },
  simulated: {
    label: "Designed & simulated",
    tone: "design",
    meaning: "Designed and simulated (for example in Proteus or Wokwi).",
  },
  "in-development": {
    label: "In development",
    tone: "progress",
    meaning: "Actively being built; some parts are still pending.",
  },
  live: {
    label: "Live",
    tone: "verified",
    meaning: "Deployed and reachable on the web.",
  },
  completed: {
    label: "Completed",
    tone: "verified",
    meaning: "Finished and released.",
  },
  documenting: {
    label: "Details to be added",
    tone: "progress",
    meaning: "The project exists, but its documentation is still being compiled.",
  },
};

export const CATEGORY_ORDER = Object.keys(CATEGORIES) as ProjectCategory[];
export const STATUS_ORDER = Object.keys(STATUSES) as ProjectStatus[];
