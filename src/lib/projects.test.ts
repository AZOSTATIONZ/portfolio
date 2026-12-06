import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import {
  EMPTY_QUERY,
  facetValueLabel,
  getActiveFilters,
  getAdjacentProjects,
  getExplorerItems,
  getFacetCounts,
  getFacetOptions,
  getFeaturedProjects,
  getProject,
  getRelatedProjects,
  hasActiveFilters,
  normalise,
  parseQuery,
  runExplorer,
  serializeQuery,
  type ExplorerQuery,
} from "./projects.ts";
import { projectsForSkill } from "./evidence.ts";
import { validateData } from "./validate.ts";
import { allProjects, projects } from "../data/projects.ts";
import { skillGroups } from "../data/skills.ts";
import { capabilities } from "../data/capabilities.ts";
import { achievements } from "../data/achievements.ts";
import { profile } from "../data/profile.ts";

const items = getExplorerItems();
const q = (over: Partial<ExplorerQuery>): ExplorerQuery => ({ ...EMPTY_QUERY, ...over });
const slugsOf = (query: Partial<ExplorerQuery>) => runExplorer(items, q(query)).map((i) => i.slug);

/* ------------------------------------------------------------------ search */

test("normalise strips punctuation and accents but keeps + and #", () => {
  assert.equal(normalise("  Arduino  Mega-2560! "), "arduino mega 2560");
  assert.equal(normalise("C++"), "c++");
  assert.equal(normalise("Café"), "cafe");
  assert.equal(normalise("I²C"), "i2c");
});

test("empty query returns every published project", () => {
  assert.equal(runExplorer(items, EMPTY_QUERY).length, projects.length);
});

test("hidden (unpublished) projects never reach the explorer", () => {
  assert.ok(allProjects.some((p) => p.published === false), "fixture: at least one hidden project exists");
  assert.ok(!items.some((i) => i.slug === "cakemart"));
  assert.equal(getProject("cakemart"), undefined);
});

test("searches by technology", () => {
  assert.deepEqual(slugsOf({ q: "lora" }), ["lorasense"]);
  assert.ok(slugsOf({ q: "mqtt" }).includes("azo-ai"));
});

test("searches by microcontroller, tolerant of spacing and case", () => {
  assert.deepEqual(new Set(slugsOf({ q: "ESP32" })), new Set(["lorasense", "azo-ai"]));
  const pic = new Set(["pic-railway-interlock", "pic16f877a-toolkit"]);
  assert.deepEqual(new Set(slugsOf({ q: "pic16f877a" })), pic);
  assert.deepEqual(new Set(slugsOf({ q: "pic 16f877a" })), pic);
  assert.ok(slugsOf({ q: "mega2560" }).includes("lorasense"), "squashed spelling still matches");
});

test("searches by programming language without C matching C++", () => {
  const c = slugsOf({ q: "c" });
  assert.ok(c.includes("pic-railway-interlock") && c.includes("pic16f877a-toolkit"));
  assert.ok(!c.includes("lorasense"), "C-only search must not return C++ projects");
  const cpp = slugsOf({ q: "c++" });
  assert.ok(cpp.includes("lorasense") && !cpp.includes("pic-railway-interlock"));
});

test("searches by category and status wording", () => {
  assert.ok(slugsOf({ q: "wireless communication" }).includes("lorasense"));
  assert.ok(slugsOf({ q: "in development" }).includes("azo-ai"));
});

test("multiple words narrow the results (AND)", () => {
  assert.deepEqual(slugsOf({ q: "esp32 lora" }), ["lorasense"]);
});

test("a search with no matches returns nothing", () => {
  assert.deepEqual(slugsOf({ q: "zzzzqx" }), []);
});

test("best match is ranked first while searching", () => {
  assert.equal(slugsOf({ q: "lorasense" })[0], "lorasense");
  assert.equal(slugsOf({ q: "railway" }).length, 2);
});

/* ----------------------------------------------------------------- filters */

test("category filter matches primary and secondary categories", () => {
  assert.ok(slugsOf({ categories: ["wireless-communication"] }).includes("lorasense"));
  assert.ok(slugsOf({ categories: ["software-simulation"] }).includes("engisync"));
});

test("values within a facet are OR, facets together are AND", () => {
  assert.deepEqual(new Set(slugsOf({ mcus: ["ESP32", "PIC16F877A"] })), new Set(["lorasense", "azo-ai", "pic-railway-interlock", "pic16f877a-toolkit"]));
  assert.deepEqual(slugsOf({ mcus: ["ESP32"], statuses: ["in-development"] }), ["azo-ai"]);
  assert.deepEqual(slugsOf({ mcus: ["ESP32"], languages: ["JavaScript"] }), ["lorasense"]);
});

test("search and filters combine", () => {
  assert.deepEqual(slugsOf({ q: "railway", mcus: ["PIC16F877A"] }), ["pic-railway-interlock"]);
});

test("filters that exclude everything give an empty list", () => {
  assert.deepEqual(slugsOf({ mcus: ["Arduino Uno"], languages: ["Python"] }), []);
});

test("facet counts are disjunctive and respect search and other facets", () => {
  const base = getFacetCounts(items, EMPTY_QUERY);
  assert.equal(base.mcus["ESP32"], 2);
  assert.equal(base.mcus["Arduino Uno"], 1);
  // Selecting ESP32 must not zero the other MCU options (same facet is skipped)...
  const withEsp = getFacetCounts(items, q({ mcus: ["ESP32"] }));
  assert.equal(withEsp.mcus["Arduino Uno"], 1);
  // ...but it narrows other facets.
  assert.equal(withEsp.languages["Python"], 2);
  assert.equal(withEsp.languages["JavaScript"], 1);
  assert.equal(withEsp.statuses["in-development"], 1);
});

test("facet options come from the data, ordered sensibly", () => {
  const opts = getFacetOptions(items);
  assert.equal(opts.categories[0]?.value, "embedded-systems");
  assert.ok(opts.mcus.some((o) => o.value === "Arduino Mega 2560"));
  assert.ok(opts.languages.every((o) => typeof o.label === "string" && o.label.length > 0));
  assert.ok(!opts.statuses.some((o) => o.value === "concept"));
});

/* ------------------------------------------------------------------- sorting */

test("title sort is alphabetical", () => {
  const titles = runExplorer(items, q({ sort: "title" })).map((i) => i.title);
  assert.deepEqual(titles, [...titles].sort((a, b) => a.localeCompare(b)));
});

test("featured sort puts featured projects first", () => {
  const out = runExplorer(items, EMPTY_QUERY);
  const firstNonFeatured = out.findIndex((i) => !i.featured);
  assert.ok(out.slice(firstNonFeatured).every((i) => !i.featured));
  assert.equal(getFeaturedProjects().length, out.filter((i) => i.featured).length);
});

test("newest and oldest sort by year with unknown years last", () => {
  const newest = runExplorer(items, q({ sort: "newest" }));
  const oldest = runExplorer(items, q({ sort: "oldest" }));
  assert.equal(newest[newest.length - 1]?.year, undefined, "unknown year sorts last when newest-first");
  assert.equal(oldest[oldest.length - 1]?.year, undefined, "unknown year sorts last when oldest-first");
  const known = (xs: typeof newest) => xs.map((x) => x.year).filter((y): y is number => y !== undefined);
  assert.deepEqual(known(newest), [...known(newest)].sort((a, b) => b - a));
  assert.deepEqual(known(oldest), [...known(oldest)].sort((a, b) => a - b));
});

/* --------------------------------------------------------------- URL state */

test("query survives a URL round trip", () => {
  const query = q({ q: "lora", categories: ["iot"], mcus: ["ESP32", "Arduino Mega 2560"], sort: "newest" });
  const url = serializeQuery(query);
  assert.deepEqual(parseQuery(url), query);
});

test("the default query serialises to an empty string", () => {
  assert.equal(serializeQuery(EMPTY_QUERY).toString(), "");
  assert.equal(hasActiveFilters(EMPTY_QUERY), false);
});

test("hostile or malformed URL parameters are tamed", () => {
  const parsed = parseQuery(new URLSearchParams("sort=__proto__&q=" + "x".repeat(500) + "&mcu=&mcu=ESP32&mcu=ESP32"));
  assert.equal(parsed.sort, "featured");
  assert.equal(parsed.q.length, 100);
  assert.deepEqual(parsed.mcus, ["ESP32"]);
});

test("active filter chips describe every applied filter", () => {
  const chips = getActiveFilters(q({ q: "lora", categories: ["iot"], statuses: ["live"] }));
  assert.deepEqual(chips.map((c) => c.label), ["“lora”", "IoT", "Live"]);
  assert.equal(facetValueLabel("categories", "iot"), "IoT");
});

/* ---------------------------------------------------- selectors & evidence */

test("adjacent and related projects never point at themselves", () => {
  const { prev, next } = getAdjacentProjects("lorasense");
  assert.ok(prev && next && prev.slug !== "lorasense" && next.slug !== "lorasense");
  const related = getRelatedProjects(getProject("lorasense")!);
  assert.ok(related.length > 0 && related.every((p) => p.slug !== "lorasense"));
});

test("skills resolve to the projects that evidence them", () => {
  const find = (name: string) => skillGroups.flatMap((g) => g.skills).find((s) => s.name === name)!;
  const slugs = (name: string) => projectsForSkill(find(name), projects).map((p) => p.slug).sort();
  assert.deepEqual(slugs("PIC16F877A"), ["pic-railway-interlock", "pic16f877a-toolkit"]);
  assert.deepEqual(slugs("ESP32"), ["azo-ai", "lorasense"]);
  assert.deepEqual(slugs("C"), ["pic-railway-interlock", "pic16f877a-toolkit"]);
  assert.ok(slugs("Python").includes("lorasense"));
  assert.ok(slugs("LabVIEW").includes("motor-monitoring-digital-twin"));
  assert.deepEqual(slugs("AI-assisted technical research"), []);
});

/* --------------------------------------------------------- data integrity */

const publicDir = join(fileURLToPath(import.meta.url), "..", "..", "..", "public");
const validationInput = {
  projects: allProjects,
  skillGroups,
  capabilities,
  achievements,
  publicFileExists: (p: string) => existsSync(join(publicDir, p)),
  extraText: [JSON.stringify(profile)],
  allowedEmail: profile.email,
};

test("the shipped data passes validation", () => {
  const { errors } = validateData(validationInput);
  assert.deepEqual(errors, []);
});

test("validation catches the mistakes it exists to catch", () => {
  const base = allProjects[0]!;
  const bad = [
    { ...base, id: "dup", slug: "Bad Slug" },
    { ...base, id: "dup", slug: "lorasense" },
    { ...base, id: "other", slug: "other", images: [{ src: "/nope.png", alt: "short", kind: "photo" as const, width: 1, height: 1 }] },
    { ...base, id: "third", slug: "third", repositoryUrl: "http://insecure.example", evidence: [] },
    { ...base, id: "fourth", slug: "fourth", detailedDescription: ["Student N01234567X wrote this, call +263 71 234 5678"] },
    { ...base, id: "fifth", slug: "fifth", architecture: { nodes: [{ id: "a", label: "A", col: 0 }], links: [{ from: "a", to: "ghost" }] } },
    { ...base, id: "sixth", slug: "sixth", tables: [{ title: "T", columns: ["a", "b"], rows: [["only one"]] }] },
  ];
  const { errors } = validateData({ ...validationInput, projects: bad });
  const has = (s: string) => errors.some((e) => e.includes(s));
  assert.ok(has("lowercase letters"), "bad slug");
  assert.ok(has("duplicate"), "duplicate id/slug");
  assert.ok(has("file not found"), "missing image file");
  assert.ok(has("alt text"), "weak alt text");
  assert.ok(has("https"), "insecure URL");
  assert.ok(has("evidence is required"), "missing evidence");
  assert.ok(has("NUST student number"), "student number leak");
  assert.ok(has("Zimbabwean phone number"), "phone number leak");
  assert.ok(has("unknown node"), "diagram link to missing node");
  assert.ok(has("cells but"), "ragged table");
});

test("a manual priority puts the strongest project first among the featured ones", () => {
  const featured = getFeaturedProjects().map((p) => p.slug);
  assert.equal(featured[0], "lorasense");
  assert.deepEqual(featured.slice(0, 3), ["lorasense", "railway-level-crossing-controller", "pic-railway-interlock"]);
  // Without a priority, items keep the default order (featured, newest, A–Z) after prioritised ones.
  const withoutPriority = runExplorer(items, q({})).map((i) => i.slug);
  assert.equal(withoutPriority[0], "lorasense");
});

test("validation rejects links to unpublished projects, which would 404", () => {
  const hidden = allProjects.find((p) => p.published === false);
  assert.ok(hidden, "the data set contains an unpublished project");
  const { errors } = validateData({
    ...validationInput,
    achievements: [
      ...achievements,
      { id: "x", kind: "milestone" as const, title: "Test", projectSlug: hidden.slug },
    ],
  });
  assert.ok(errors.some((e) => e.includes("unpublished")), errors.join("\n"));
  // and the shipped data has no such reference
  assert.deepEqual(validateData(validationInput).errors, []);
});
