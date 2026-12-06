/**
 * Project selectors. The search / filter / sort engine lives in ./explorer.ts and is
 * re-exported here so existing imports keep working. Relative imports + erasable
 * TypeScript only (executed directly by Node in tests and `npm run check:data`).
 */
import type { Project } from "../types/project.ts";
import { projects } from "../data/projects.ts";
import { normalise, sortItems, toExplorerItem, type ExplorerItem } from "./explorer.ts";

export * from "./explorer.ts";

/* -------------------------------------------------------------------------- */
/* Selectors                                                                  */
/* -------------------------------------------------------------------------- */

export function getAllProjects(): Project[] {
  return projects;
}

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export function getFeaturedProjects(): Project[] {
  return sortItems(
    projects.filter((p) => p.featured),
    "featured",
    [],
  );
}

/** Previous / next project in the default order, wrapping around. */
export function getAdjacentProjects(slug: string): { prev?: Project; next?: Project } {
  const ordered = sortItems(projects, "featured", []);
  const index = ordered.findIndex((p) => p.slug === slug);
  if (index === -1 || ordered.length < 2) return {};
  return {
    prev: ordered[(index - 1 + ordered.length) % ordered.length],
    next: ordered[(index + 1) % ordered.length],
  };
}

/** Projects that share the most microcontrollers / technologies with this one. */
export function getRelatedProjects(project: Project, limit = 3): Project[] {
  const own = new Set(
    [...(project.microcontrollers ?? []), ...(project.communication ?? []), ...project.technologies].map(normalise),
  );
  return projects
    .filter((p) => p.slug !== project.slug)
    .map((p) => {
      const theirs = [...(p.microcontrollers ?? []), ...(p.communication ?? []), ...p.technologies].map(normalise);
      const shared = theirs.filter((t) => own.has(t)).length;
      const sameCategory = p.category === project.category ? 1 : 0;
      return { p, score: shared * 2 + sameCategory };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.p.title.localeCompare(b.p.title))
    .slice(0, limit)
    .map((x) => x.p);
}

export function getExplorerItems(): ExplorerItem[] {
  return projects.map(toExplorerItem);
}
