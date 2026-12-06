/**
 * Achievements. Add awards, certifications and recognition here as you earn them —
 * the section shows each kind under its own heading, and hides any heading with
 * no entries.
 *
 * No awards or certifications were found during discovery, so none are listed.
 * "Milestones" below are engineering results that are verifiable in the linked
 * project's evidence. Do not add anything you cannot show.
 */
export type AchievementKind = "award" | "certification" | "recognition" | "milestone";

export interface Achievement {
  id: string;
  kind: AchievementKind;
  title: string;
  /** Who gave it (awards, certifications). */
  issuer?: string;
  /** Free text, e.g. "Oct 2026". */
  date?: string;
  description?: string;
  /** Link to a certificate or announcement. */
  url?: string;
  /** Slug of the related project, if any. */
  projectSlug?: string;
}

export const achievements: Achievement[] = [
  {
    id: "lorasense-hardware-link",
    kind: "milestone",
    title: "Verified a LoRa sensor-to-gateway link on real hardware",
    date: "Oct 2026",
    description:
      "Telemetry, heartbeats, relay commands and configuration sync flowed both ways between an Arduino Mega node and an ESP32 gateway.",
    projectSlug: "lorasense",
  },
  {
    id: "lorasense-v3",
    kind: "milestone",
    title: "Took LoRaSense from first prototype to firmware v3.1.0",
    date: "Oct 2026",
    description:
      "Thirty-eight development phases and a host-side regression suite of more than 1,900 assertions.",
    projectSlug: "lorasense",
  },
  {
    id: "engisync-live",
    kind: "milestone",
    title: "Shipped EngiSync as a live web platform",
    date: "Oct 2026",
    description:
      "A full-stack collaboration platform for university engineering teams, deployed and reachable on the web.",
    projectSlug: "engisync",
  },
  {
    id: "group-design-reports",
    kind: "milestone",
    title: "Delivered two group engineering projects with written design reports",
    date: "2026",
    description:
      "An automatic railway level-crossing controller and an RFID digital voting system, each documented with design, schematics or flowcharts, and test cases.",
    projectSlug: "railway-level-crossing-controller",
  },
];
