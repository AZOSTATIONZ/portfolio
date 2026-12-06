/**
 * `npm run new:project -- <slug> ["Project title"] [--category <id>] [--dry-run]`
 *
 * Appends a skeleton project to src/data/projects.ts and creates the asset folder
 * public/projects/<slug>/. The new entry is written with `published: false`, so
 * nothing half-finished appears on the site until you fill it in and flip the flag.
 *
 * Plain JavaScript on purpose: it only does text editing, so it needs no build step.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dataFile = join(root, "src", "data", "projects.ts");

const CATEGORIES = [
  "embedded-systems",
  "iot",
  "electronics",
  "wireless-communication",
  "industrial-automation",
  "monitoring-control",
  "software-simulation",
];

function fail(message) {
  console.error(`\n  ${message}\n`);
  process.exit(1);
}

// --- arguments ---------------------------------------------------------------
const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
let category = "embedded-systems";
const positional = [];
for (let i = 0; i < args.length; i += 1) {
  const a = args[i];
  if (a === "--dry-run") continue;
  if (a === "--category") {
    category = args[i + 1] ?? "";
    i += 1;
  } else if (a.startsWith("--category=")) {
    category = a.slice("--category=".length);
  } else if (a.startsWith("--")) {
    fail(`Unknown option "${a}".`);
  } else {
    positional.push(a);
  }
}

const [slug, titleArg] = positional;

if (!slug) {
  fail(
    'Usage: npm run new:project -- <slug> ["Project title"] [--category <id>] [--dry-run]\n' +
      `  Categories: ${CATEGORIES.join(", ")}`,
  );
}
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
  fail(`"${slug}" is not a valid slug. Use lower-case letters, numbers and single hyphens, e.g. "smart-irrigation-node".`);
}
if (!CATEGORIES.includes(category)) {
  fail(`"${category}" is not a category. Choose one of: ${CATEGORIES.join(", ")}`);
}

const title = (titleArg ?? slug.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ")).trim();
if (title.includes('"') || title.includes("\\") || title.includes("\n")) {
  fail("The title must not contain quotes, backslashes or line breaks.");
}

// --- checks ------------------------------------------------------------------
const source = readFileSync(dataFile, "utf8");
if (new RegExp(`\\bslug:\\s*["']${slug}["']`).test(source)) {
  fail(`A project with the slug "${slug}" already exists in src/data/projects.ts.`);
}

// The array ends with "];" immediately before the `projects` export.
const marker = "\n];\n\n/** Only published entries";
const at = source.lastIndexOf(marker);
if (at === -1) {
  fail(
    "Could not find the end of the allProjects array in src/data/projects.ts.\n" +
      "  The file has been edited in a way this script does not recognise; copy src/data/project-template.ts by hand instead.",
  );
}

// --- the skeleton ------------------------------------------------------------
const entry = `
  // ---------------------------------------------------------------------------
  // NEW: ${slug} — fill this in, then change \`published\` to true.
  {
    id: "${slug}",
    slug: "${slug}",
    title: "${title}",
    tagline: "One sentence on what it does.",
    category: "${category}",
    shortDescription: "One or two sentences for the card and the search results.",
    detailedDescription: ["Paragraph one: what it is.", "Paragraph two: how it works."],
    technologies: ["Technology one"],
    status: "in-development",
    statusNote: "What the status means for this project.",
    featured: false,
    year: ${new Date().getFullYear()},
    evidence: ["Where the claims on this page come from (repository README, report, bench test…)."],
    published: false, // flip to true when the entry is complete and verified
  },`;

if (dryRun) {
  console.log(`Dry run — would create public/projects/${slug}/ and append:\n${entry}\n`);
  process.exit(0);
}

writeFileSync(dataFile, source.slice(0, at) + entry + source.slice(at), "utf8");

const assetDir = join(root, "public", "projects", slug);
if (!existsSync(assetDir)) {
  mkdirSync(assetDir, { recursive: true });
  writeFileSync(join(assetDir, ".gitkeep"), "", "utf8");
}

console.log(`
  Added "${title}" (${slug}) to src/data/projects.ts as an unpublished draft.
  Image folder: public/projects/${slug}/

  Next:
    1. Open src/data/projects.ts, find "NEW: ${slug}" and fill in only what you can prove.
       Every optional field is documented in src/data/project-template.ts.
    2. Run  npm run check:data   to validate it.
    3. Change  published: false  to  published: true  and run  npm run dev.
`);
