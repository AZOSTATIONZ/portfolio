/**
 * Links skills to the projects that evidence them. Pure and relative-import only
 * so `npm run check:data` and the tests can run it directly.
 */
import type { Project } from "../types/project.ts";
import type { Skill, SkillField } from "../data/skills.ts";
import { normalise } from "./explorer.ts";

const ALL_FIELDS: SkillField[] = [
  "technologies",
  "hardware",
  "microcontrollers",
  "software",
  "programmingLanguages",
  "communication",
];

/** Whole-word (or whole-phrase) containment, so "C" never matches "C++" or "Arduino". */
function containsPhrase(haystack: string, needle: string): boolean {
  return ` ${haystack} `.includes(` ${needle} `);
}

export function projectsForSkill(skill: Skill, all: Project[]): Project[] {
  const bySlug = new Set(skill.projects ?? []);
  const needles = (skill.match ?? []).map(normalise);
  const fields = skill.fields ?? ALL_FIELDS;
  return all.filter((project) => {
    if (bySlug.has(project.slug)) return true;
    if (needles.length === 0) return false;
    return fields.some((field) =>
      (project[field] ?? []).some((value) => needles.some((needle) => containsPhrase(normalise(value), needle))),
    );
  });
}
