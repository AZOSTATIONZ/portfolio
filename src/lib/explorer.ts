/**
 * The explorer's search / filter / sort engine and query model.
 * Pure functions only (no React, no browser APIs, and no project data), so it can be
 * imported by client components without shipping the whole data set, and unit-tested
 * with `node --test`. Relative imports + erasable TypeScript only.
 */
import type { Project, ProjectCategory, ProjectStatus } from "../types/project.ts";
import { CATEGORIES, CATEGORY_ORDER, STATUSES, STATUS_ORDER } from "../data/taxonomy.ts";

/* -------------------------------------------------------------------------- */
/* Text normalisation and the lightweight record sent to the browser          */
/* -------------------------------------------------------------------------- */

/** Lowercase, strip accents, keep letters, digits, "+" and "#" (so "C++" ≠ "C"). */
export function normalise(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9+#]+/g, " ")
    .trim();
}

export interface SearchFields {
  title: string;
  tags: string;
  prose: string;
}

/** Everything the explorer needs about a project, and nothing more. */
export interface ExplorerItem {
  slug: string;
  title: string;
  tagline?: string;
  shortDescription: string;
  category: ProjectCategory;
  categories: ProjectCategory[];
  status: ProjectStatus;
  featured: boolean;
  priority?: number;
  year?: number;
  period?: string;
  microcontrollers: string[];
  languages: string[];
  communication: string[];
  technologies: string[];
  thumbnail?: string;
  /** True when the project page has an interactive simulator. */
  interactive?: boolean;
  search: SearchFields;
}

export function toExplorerItem(p: Project): ExplorerItem {
  const categories = [p.category, ...(p.secondaryCategories ?? [])];
  const tagList = [
    ...p.technologies,
    ...(p.hardware ?? []),
    ...(p.microcontrollers ?? []),
    ...(p.software ?? []),
    ...(p.programmingLanguages ?? []),
    ...(p.communication ?? []),
  ];
  return {
    slug: p.slug,
    title: p.title,
    tagline: p.tagline,
    shortDescription: p.shortDescription,
    category: p.category,
    categories,
    status: p.status,
    featured: Boolean(p.featured),
    priority: p.priority,
    year: p.year,
    period: p.period,
    microcontrollers: p.microcontrollers ?? [],
    languages: p.programmingLanguages ?? [],
    communication: p.communication ?? [],
    technologies: p.technologies,
    thumbnail: p.thumbnail,
    interactive: Boolean(p.simulator),
    search: {
      title: normalise(p.title),
      tags: normalise(tagList.join(" ")),
      prose: normalise(
        [
          p.tagline ?? "",
          p.shortDescription,
          ...categories.map((c) => CATEGORIES[c].label),
          STATUSES[p.status].label,
          p.year ? String(p.year) : "",
        ].join(" "),
      ),
    },
  };
}

/* -------------------------------------------------------------------------- */
/* Query model                                                                */
/* -------------------------------------------------------------------------- */

export type SortKey = "featured" | "newest" | "oldest" | "title";
export type FacetKey = "categories" | "mcus" | "languages" | "communications" | "statuses";

export const FACET_KEYS: FacetKey[] = ["categories", "mcus", "languages", "communications", "statuses"];

export const FACET_TITLES: Record<FacetKey, string> = {
  categories: "Category",
  mcus: "Board / microcontroller",
  languages: "Language",
  communications: "Communication",
  statuses: "Status",
};

/** URL parameter used for each facet. */
export const FACET_PARAMS: Record<FacetKey, string> = {
  categories: "cat",
  mcus: "mcu",
  languages: "lang",
  communications: "comm",
  statuses: "status",
};

export const SORT_KEYS: SortKey[] = ["featured", "newest", "oldest", "title"];

export interface ExplorerQuery {
  q: string;
  categories: string[];
  mcus: string[];
  languages: string[];
  communications: string[];
  statuses: string[];
  sort: SortKey;
}

export const EMPTY_QUERY: ExplorerQuery = {
  q: "",
  categories: [],
  mcus: [],
  languages: [],
  communications: [],
  statuses: [],
  sort: "featured",
};

interface ParamsLike {
  get(name: string): string | null;
  getAll(name: string): string[];
}

export function parseQuery(params: ParamsLike): ExplorerQuery {
  const sort = params.get("sort");
  const clean = (name: string) => [...new Set(params.getAll(name).map((v) => v.trim()).filter(Boolean))];
  return {
    q: (params.get("q") ?? "").slice(0, 100),
    categories: clean(FACET_PARAMS.categories),
    mcus: clean(FACET_PARAMS.mcus),
    languages: clean(FACET_PARAMS.languages),
    communications: clean(FACET_PARAMS.communications),
    statuses: clean(FACET_PARAMS.statuses),
    sort: SORT_KEYS.includes(sort as SortKey) ? (sort as SortKey) : "featured",
  };
}

/** Omits defaults so that clean URLs stay clean. */
export function serializeQuery(query: ExplorerQuery): URLSearchParams {
  const out = new URLSearchParams();
  if (query.q.trim()) out.set("q", query.q.trim());
  for (const key of FACET_KEYS) for (const value of query[key]) out.append(FACET_PARAMS[key], value);
  if (query.sort !== "featured") out.set("sort", query.sort);
  return out;
}

export function hasActiveFilters(query: ExplorerQuery): boolean {
  return Boolean(query.q.trim()) || FACET_KEYS.some((k) => query[k].length > 0);
}

export function facetValueLabel(facet: FacetKey, value: string): string {
  if (facet === "categories") return CATEGORIES[value as ProjectCategory]?.label ?? value;
  if (facet === "statuses") return STATUSES[value as ProjectStatus]?.label ?? value;
  return value;
}

export function getFacetValues(item: ExplorerItem, facet: FacetKey): string[] {
  switch (facet) {
    case "categories":
      return item.categories;
    case "mcus":
      return item.microcontrollers;
    case "languages":
      return item.languages;
    case "communications":
      return item.communication;
    case "statuses":
      return [item.status];
  }
}

/* -------------------------------------------------------------------------- */
/* Search, filter, sort                                                       */
/* -------------------------------------------------------------------------- */

export function tokenise(q: string): string[] {
  const n = normalise(q);
  return n ? n.split(" ") : [];
}

function tokenScore(item: ExplorerItem, token: string): number {
  const { title, tags, prose } = item.search;
  const wordsOf = (s: string) => s.split(" ");
  const short = token.length <= 2;
  let score = 0;
  // Very short tokens ("c", "io") must match a whole word to avoid noise.
  if (short) {
    if (wordsOf(title).includes(token)) score += 10;
    if (wordsOf(tags).includes(token)) score += 5;
    if (wordsOf(prose).includes(token)) score += 1;
    return score;
  }
  if (title.includes(token)) score += wordsOf(title).includes(token) ? 15 : 10;
  const squashedTitle = title.replace(/ /g, "");
  if (!score && squashedTitle.includes(token)) score += 8;
  if (tags.includes(token)) score += wordsOf(tags).includes(token) ? 6 : 4;
  else if (tags.replace(/ /g, "").includes(token)) score += 3;
  if (prose.includes(token)) score += 1;
  return score;
}

/** Every token must match somewhere (AND), so adding words narrows the results. */
export function scoreItem(item: ExplorerItem, tokens: string[]): number {
  if (tokens.length === 0) return 0;
  let total = 0;
  for (const token of tokens) {
    const s = tokenScore(item, token);
    if (s === 0) return -1;
    total += s;
  }
  return total;
}

function passesFacets(item: ExplorerItem, query: ExplorerQuery, skip?: FacetKey): boolean {
  for (const facet of FACET_KEYS) {
    if (facet === skip) continue;
    const selected = query[facet];
    if (selected.length === 0) continue;
    const values = getFacetValues(item, facet);
    if (!selected.some((v) => values.includes(v))) return false;
  }
  return true;
}

export function filterItems(items: ExplorerItem[], query: ExplorerQuery, skip?: FacetKey): ExplorerItem[] {
  const tokens = tokenise(query.q);
  return items.filter((item) => scoreItem(item, tokens) !== -1 && passesFacets(item, query, skip));
}

export function sortItems<T extends { title: string; featured?: boolean; priority?: number; year?: number }>(
  items: T[],
  sort: SortKey,
  tokens: string[],
  scores?: Map<T, number>,
): T[] {
  const copy = [...items];
  const title = (a: T, b: T) => a.title.localeCompare(b.title);
  const year = (a: T, b: T) => (b.year ?? 0) - (a.year ?? 0);
  // Manual order (lower first); projects without a priority keep the default order after those with one.
  const rank = (a: T, b: T) => {
    const pa = a.priority ?? Number.MAX_SAFE_INTEGER;
    const pb = b.priority ?? Number.MAX_SAFE_INTEGER;
    return pa === pb ? 0 : pa < pb ? -1 : 1;
  };
  // While searching, the default "featured" order becomes best-match order.
  if (sort === "featured" && tokens.length > 0 && scores) {
    return copy.sort(
      (a, b) =>
        (scores.get(b) ?? 0) - (scores.get(a) ?? 0) ||
        Number(b.featured) - Number(a.featured) ||
        rank(a, b) ||
        year(a, b) ||
        title(a, b),
    );
  }
  switch (sort) {
    case "featured":
      return copy.sort((a, b) => Number(b.featured) - Number(a.featured) || rank(a, b) || year(a, b) || title(a, b));
    case "newest":
      return copy.sort((a, b) => year(a, b) || title(a, b));
    case "oldest": {
      const withYear = (x: T) => x.year ?? Number.POSITIVE_INFINITY;
      return copy.sort((a, b) => withYear(a) - withYear(b) || title(a, b));
    }
    case "title":
      return copy.sort(title);
  }
}

/** Search + filter + sort in one call. */
export function runExplorer(items: ExplorerItem[], query: ExplorerQuery): ExplorerItem[] {
  const tokens = tokenise(query.q);
  const filtered = filterItems(items, query);
  const scores = new Map<ExplorerItem, number>(filtered.map((i) => [i, scoreItem(i, tokens)]));
  return sortItems(filtered, query.sort, tokens, scores);
}

/* -------------------------------------------------------------------------- */
/* Facets                                                                     */
/* -------------------------------------------------------------------------- */

export interface FacetOption {
  value: string;
  label: string;
}

/** Every value that exists in the data, in a sensible order. */
export function getFacetOptions(items: ExplorerItem[]): Record<FacetKey, FacetOption[]> {
  const collect = (facet: FacetKey): Map<string, number> => {
    const counts = new Map<string, number>();
    for (const item of items) for (const v of getFacetValues(item, facet)) counts.set(v, (counts.get(v) ?? 0) + 1);
    return counts;
  };
  const byFrequency = (facet: FacetKey): FacetOption[] =>
    [...collect(facet).entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([value]) => ({ value, label: value }));
  const present = (facet: FacetKey) => new Set(collect(facet).keys());
  const categories = present("categories");
  const statuses = present("statuses");
  return {
    categories: CATEGORY_ORDER.filter((c) => categories.has(c)).map((value) => ({
      value,
      label: CATEGORIES[value].label,
    })),
    mcus: byFrequency("mcus"),
    languages: byFrequency("languages"),
    communications: byFrequency("communications"),
    statuses: STATUS_ORDER.filter((s) => statuses.has(s)).map((value) => ({
      value,
      label: STATUSES[value].label,
    })),
  };
}

/**
 * How many results each option would give if selected, given the search text and
 * the *other* facets (so picking a value within a facet widens, not narrows, it).
 */
export function getFacetCounts(
  items: ExplorerItem[],
  query: ExplorerQuery,
): Record<FacetKey, Record<string, number>> {
  const out = {} as Record<FacetKey, Record<string, number>>;
  for (const facet of FACET_KEYS) {
    const pool = filterItems(items, query, facet);
    const counts: Record<string, number> = {};
    for (const item of pool) for (const v of getFacetValues(item, facet)) counts[v] = (counts[v] ?? 0) + 1;
    out[facet] = counts;
  }
  return out;
}

export interface ActiveFilter {
  facet: FacetKey | "q";
  value: string;
  label: string;
}

export function getActiveFilters(query: ExplorerQuery): ActiveFilter[] {
  const out: ActiveFilter[] = [];
  if (query.q.trim()) out.push({ facet: "q", value: query.q.trim(), label: `“${query.q.trim()}”` });
  for (const facet of FACET_KEYS)
    for (const value of query[facet]) out.push({ facet, value, label: facetValueLabel(facet, value) });
  return out;
}

