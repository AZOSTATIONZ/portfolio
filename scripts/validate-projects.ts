/**
 * `npm run check:data` — validates every project and cross-reference.
 * Run directly by Node (type stripping), so imports are relative with extensions.
 */
import { existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { allProjects } from "../src/data/projects.ts";
import { skillGroups } from "../src/data/skills.ts";
import { capabilities } from "../src/data/capabilities.ts";
import { achievements } from "../src/data/achievements.ts";
import { profile } from "../src/data/profile.ts";
import { education } from "../src/data/education.ts";
import { githubSnapshot } from "../src/data/github-snapshot.ts";
import { validateData } from "../src/lib/validate.ts";

const root = join(fileURLToPath(import.meta.url), "..", "..");
const publicDir = join(root, "public");

const { errors, warnings } = validateData({
  projects: allProjects,
  skillGroups,
  capabilities,
  achievements,
  publicFileExists: (sitePath) => existsSync(join(publicDir, sitePath)),
  extraText: [JSON.stringify(profile), JSON.stringify(education), JSON.stringify(githubSnapshot)],
  allowedEmail: profile.email,
});

const published = allProjects.filter((p) => p.published !== false).length;
console.log(`Checked ${allProjects.length} projects (${published} published, ${allProjects.length - published} hidden).`);

for (const w of warnings) console.warn(`  warning  ${w}`);
for (const e of errors) console.error(`  ERROR    ${e}`);

if (errors.length > 0) {
  console.error(`\n${errors.length} error(s). Fix the data above and run again.`);
  process.exit(1);
}
console.log(warnings.length ? `\nOK with ${warnings.length} warning(s).` : "\nAll project data is valid.");
