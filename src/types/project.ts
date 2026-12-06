/**
 * The project schema. Every project card, search result, filter, detail page,
 * sitemap entry and skill cross-reference is generated from objects of this shape.
 *
 * NOTE: files under src/types, src/data and src/lib/projects*.ts are also executed
 * directly by Node (tests and `npm run check:data`), so they must only use
 * *erasable* TypeScript (no enums, no parameter properties) and relative imports.
 */

export type ProjectCategory =
  | "embedded-systems"
  | "iot"
  | "electronics"
  | "wireless-communication"
  | "industrial-automation"
  | "monitoring-control"
  | "software-simulation";

export type ProjectStatus =
  | "working-prototype" // built and bench-verified on hardware
  | "prototype" // built; verification described in a report
  | "simulated" // designed and simulated (Proteus, Wokwi, …)
  | "in-development" // actively being built
  | "live" // deployed and reachable
  | "completed"
  | "documenting"; // exists, but evidence/details are still being gathered

export type ImageKind =
  | "photo"
  | "schematic"
  | "diagram"
  | "flowchart"
  | "simulation"
  | "screenshot";

export interface ProjectImage {
  /** Path under /public, e.g. "/projects/my-slug/schematic.png" */
  src: string;
  /** Required. Describe what the image shows for people using screen readers. */
  alt: string;
  caption?: string;
  kind: ImageKind;
  /** Pixel size of the source file (used to reserve layout space). */
  width: number;
  height: number;
  /** Where the image came from, if not shot/drawn alone (e.g. "Group project report"). */
  credit?: string;
}

/** Interactive simulators that exist in src/components/projects/simulators. */
export type SimulatorId = "railway-gate" | "axle-interlock";

export type NodeTone = "mcu" | "radio" | "io" | "ui" | "power" | "software";

export interface ArchitectureNode {
  id: string;
  label: string;
  detail?: string;
  /** Column (0 = leftmost). */
  col: number;
  /** Row within the column (0 = top). Defaults to 0. */
  row?: number;
  tone?: NodeTone;
}

export interface ArchitectureLink {
  from: string;
  to: string;
  label?: string;
  /** Draw arrowheads on both ends. */
  both?: boolean;
  /** Dashed = planned / not yet built. */
  planned?: boolean;
}

export interface Architecture {
  caption?: string;
  nodes: ArchitectureNode[];
  links: ArchitectureLink[];
}

export interface ProjectTable {
  title: string;
  columns: string[];
  rows: string[][];
  note?: string;
}

export interface ExternalLink {
  label: string;
  url: string;
}

export interface Project {
  id: string;
  /** URL segment: /projects/<slug>. Lowercase letters, digits and hyphens. */
  slug: string;
  title: string;
  /** Compact name for chips and links (about 25 characters or fewer). Falls back to `title`. */
  shortTitle?: string;
  /**
   * Manual order among featured projects: lower comes first. Leave unset for the
   * default order (featured first, then newest, then A-Z).
   */
  priority?: number;
  /** One punchy sentence shown under the title. */
  tagline?: string;
  category: ProjectCategory;
  secondaryCategories?: ProjectCategory[];

  /** 1–2 sentences for cards and search results. */
  shortDescription: string;
  /** Overview paragraphs for the detail page. */
  detailedDescription: string[];
  problem?: string;
  purpose?: string;
  /** Technical approach, as short bullet points. */
  approach?: string[];
  features?: string[];

  /** Broad, searchable list of everything notable (shown as tags). */
  technologies: string[];
  hardware?: string[];
  /** Boards and microcontrollers, using consistent canonical names (these drive a filter). */
  microcontrollers?: string[];
  software?: string[];
  /** Use canonical names: "C", "C++", "Python", "TypeScript", "JavaScript". */
  programmingLanguages?: string[];
  communication?: string[];

  architecture?: Architecture;
  tables?: ProjectTable[];

  images?: ProjectImage[];
  /** Optional card image under /public. When absent a generated glyph is used. */
  thumbnail?: string;
  /**
   * An interactive simulator on the detail page. Only for behaviour the project
   * documents; the simulator must say that it illustrates the documented rules.
   */
  simulator?: SimulatorId;

  repositoryUrl?: string;
  /** Shown beside the repository link when it needs context. */
  repositoryNote?: string;
  liveDemoUrl?: string;
  links?: ExternalLink[];

  status: ProjectStatus;
  /** Plain-language note on what the status means for THIS project. */
  statusNote?: string;
  featured?: boolean;
  /** Leave undefined if unknown — it will show as "year to be confirmed". */
  year?: number;
  /** Free-text period, e.g. "Oct 2026" or "Nov 2026 – ongoing". */
  period?: string;

  /** Where it happened: module, course, personal. */
  context?: string;
  /** Individual or group — and be exact. */
  role?: string;

  /** Results that are documented somewhere you can point to. */
  outcomes?: string[];
  /** Honest limits and trade-offs. */
  limitations?: string[];
  /** Only add genuine reflections. The section is hidden when empty. */
  lessons?: string[];

  /** Where each claim on this page comes from. Shown at the bottom of the page. */
  evidence: string[];

  /** Set false to keep an entry in the data but hide it everywhere. Default true. */
  published?: boolean;
}
