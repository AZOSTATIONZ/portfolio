/**
 * Data validation, shared by `npm run check:data` and the unit tests.
 * File-system access is injected so this module stays pure.
 */
import type { Project } from "../types/project.ts";
import { CATEGORIES, STATUSES } from "../data/taxonomy.ts";
import type { SkillGroup } from "../data/skills.ts";
import type { Capability } from "../data/capabilities.ts";
import type { Achievement } from "../data/achievements.ts";

export interface ValidationInput {
  projects: Project[];
  skillGroups: SkillGroup[];
  capabilities: Capability[];
  achievements: Achievement[];
  /** Returns true if a site-relative path (e.g. "/projects/x/a.png") exists under /public. */
  publicFileExists: (sitePath: string) => boolean;
  /** Extra text to scan for private identifiers (profile, education, …). */
  extraText?: string[];
  /** The one email address allowed to appear in the data. */
  allowedEmail?: string;
}

export interface ValidationResult {
  errors: string[];
  warnings: string[];
}

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Patterns that must never be published by accident. */
const PRIVACY_PATTERNS: { name: string; pattern: RegExp }[] = [
  { name: "NUST student number", pattern: /\bN0\d{7}[A-Z]\b/i },
  { name: "Zimbabwean phone number", pattern: /(?:\+263|\b0)\s?7[1-9][\s-]?\d{3}[\s-]?\d{4}\b/ },
  { name: "GitHub token", pattern: /\bgh[pousr]_[A-Za-z0-9]{20,}\b/ },
  { name: "API key", pattern: /\b(?:sk|pk|rk)[-_](?:live|test|ant|proj)?[-_]?[A-Za-z0-9]{24,}\b/ },
];

const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;

function isHttps(url: string): boolean {
  try {
    return new URL(url).protocol === "https:";
  } catch {
    return false;
  }
}

function collectStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) for (const v of value) collectStrings(v, out);
  else if (value && typeof value === "object") for (const v of Object.values(value)) collectStrings(v, out);
  return out;
}

export function validateData(input: ValidationInput): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const err = (where: string, msg: string) => errors.push(`${where}: ${msg}`);
  const warn = (where: string, msg: string) => warnings.push(`${where}: ${msg}`);

  const slugs = new Set<string>();
  /** Only published projects have a page, so only they can be linked to. */
  const published = new Set<string>();
  const ids = new Set<string>();

  for (const p of input.projects) {
    const where = `project "${p.slug || p.id || "?"}"`;

    if (!p.id) err(where, "missing id");
    else if (ids.has(p.id)) err(where, `duplicate id "${p.id}"`);
    ids.add(p.id);

    if (!SLUG.test(p.slug ?? "")) err(where, `slug must be lowercase letters, digits and hyphens (got "${p.slug}")`);
    else if (slugs.has(p.slug)) err(where, `duplicate slug "${p.slug}"`);
    slugs.add(p.slug);
    if (p.published !== false) published.add(p.slug);

    if (!p.title?.trim()) err(where, "missing title");
    if (p.shortTitle !== undefined && (!p.shortTitle.trim() || p.shortTitle.length > 28))
      warn(where, `shortTitle should be 1–28 characters (got ${p.shortTitle.length})`);
    if (p.priority !== undefined && !Number.isFinite(p.priority)) err(where, "priority must be a number");
    if (!p.shortDescription?.trim()) err(where, "missing shortDescription");
    else if (p.shortDescription.length > 340) warn(where, "shortDescription is long for a card (>340 chars)");
    if (!p.detailedDescription?.length) err(where, "detailedDescription needs at least one paragraph");
    if (!p.technologies?.length) err(where, "technologies needs at least one entry");
    if (!p.evidence?.length) err(where, "evidence is required: say where the claims come from");

    if (!(p.category in CATEGORIES)) err(where, `unknown category "${p.category}"`);
    for (const c of p.secondaryCategories ?? []) {
      if (!(c in CATEGORIES)) err(where, `unknown secondary category "${c}"`);
      if (c === p.category) err(where, `secondary category "${c}" repeats the primary one`);
    }
    if (!(p.status in STATUSES)) err(where, `unknown status "${p.status}"`);

    for (const [field, url] of [
      ["repositoryUrl", p.repositoryUrl],
      ["liveDemoUrl", p.liveDemoUrl],
      ...(p.links ?? []).map((l) => [`links[${l.label}]`, l.url] as const),
    ] as const) {
      if (url && !isHttps(url)) err(where, `${field} must be a valid https URL (got "${url}")`);
    }

    if (p.year !== undefined && (!Number.isInteger(p.year) || p.year < 2000 || p.year > 2100))
      err(where, `implausible year ${p.year}`);
    if (p.published !== false && p.year === undefined) warn(where, "no year set — it will sort last and show “year to be confirmed”");

    for (const img of p.images ?? []) {
      const at = `${where} image "${img.src}"`;
      if (!img.src.startsWith("/")) err(at, "src must start with / (a path under /public)");
      else if (!input.publicFileExists(img.src)) err(at, "file not found under /public");
      if (!img.alt || img.alt.trim().length < 12) err(at, "alt text is required and should describe the image");
      if (!(img.width > 0 && img.height > 0)) err(at, "width and height must be positive");
    }
    if (p.thumbnail && !input.publicFileExists(p.thumbnail)) err(where, `thumbnail "${p.thumbnail}" not found under /public`);
    if (p.simulator !== undefined && !["railway-gate", "axle-interlock"].includes(p.simulator))
      err(where, `unknown simulator "${p.simulator}" (see SimulatorId in src/types/project.ts)`);

    if (p.architecture) {
      const nodeIds = new Set<string>();
      for (const n of p.architecture.nodes) {
        if (nodeIds.has(n.id)) err(where, `architecture has duplicate node id "${n.id}"`);
        nodeIds.add(n.id);
        if (!Number.isInteger(n.col) || n.col < 0) err(where, `architecture node "${n.id}" needs a whole-number col ≥ 0`);
        if (n.row !== undefined && n.row < 0) err(where, `architecture node "${n.id}" has a negative row`);
      }
      for (const l of p.architecture.links) {
        if (!nodeIds.has(l.from)) err(where, `architecture link starts at unknown node "${l.from}"`);
        if (!nodeIds.has(l.to)) err(where, `architecture link ends at unknown node "${l.to}"`);
      }
    }

    for (const t of p.tables ?? []) {
      t.rows.forEach((row, i) => {
        if (row.length !== t.columns.length)
          err(where, `table "${t.title}" row ${i + 1} has ${row.length} cells but ${t.columns.length} columns`);
      });
    }
  }

  // Cross-references
  const checkRef = (where: string, slug: string) => {
    if (published.has(slug)) return;
    err(
      where,
      slugs.has(slug)
        ? `links to project "${slug}", which is unpublished (published: false), so the link would lead to a 404`
        : `references unknown project "${slug}"`,
    );
  };
  for (const g of input.skillGroups)
    for (const s of g.skills) for (const slug of s.projects ?? []) checkRef(`skill "${s.name}"`, slug);
  for (const c of input.capabilities) for (const pt of c.points) checkRef(`capability "${c.id}"`, pt.project);
  for (const a of input.achievements) if (a.projectSlug) checkRef(`achievement "${a.id}"`, a.projectSlug);

  // Privacy scan over everything that could be published
  const everything = [
    ...collectStrings(input.projects),
    ...collectStrings(input.skillGroups),
    ...collectStrings(input.capabilities),
    ...collectStrings(input.achievements),
    ...(input.extraText ?? []),
  ];
  const allowed = input.allowedEmail?.toLowerCase();
  for (const text of everything) {
    for (const { name, pattern } of PRIVACY_PATTERNS)
      if (pattern.test(text)) err("privacy", `${name} found in published data: “${text.slice(0, 60)}…”`);
    for (const email of text.match(EMAIL) ?? [])
      if (email.toLowerCase() !== allowed && !/^[^@]+@types\//.test(email))
        err("privacy", `unexpected email address in published data: ${email}`);
  }

  return { errors, warnings };
}
