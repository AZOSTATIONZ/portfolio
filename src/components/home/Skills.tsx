import Link from "next/link";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { skillGroups } from "@/data/skills";
import { getAllProjects } from "@/lib/projects";
import { projectsForSkill } from "@/lib/evidence";

export function Skills() {
  const all = getAllProjects();

  return (
    <section id="skills" aria-labelledby="skills-title" className="band py-16 md:py-24">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <SectionHeading label="Technical skills" id="skills-title" title="Skills, with the work that shows them.">
          I don&rsquo;t score myself out of ten. Each skill links to the projects where it was actually used, so you can judge it
          from the work.
        </SectionHeading>

        <div className="gap-5 md:columns-2 xl:columns-3">
          {skillGroups.map((group, gi) => (
            <Reveal key={group.id} delay={(gi % 3) * 0.07} className="mb-5 break-inside-avoid">
              <div className="card overflow-hidden">
                <div className="border-b border-line-soft px-5 py-4">
                  <h3 className="h-card">{group.title}</h3>
                  <p className="mt-1 text-[0.95rem] text-ink-3">{group.blurb}</p>
                </div>
                <ul className="divide-y divide-line-soft">
                  {group.skills.map((skill) => {
                    const evidence = projectsForSkill(skill, all);
                    return (
                      <li key={skill.name} className="px-5 py-3.5">
                        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1.5">
                          <span className="font-medium">{skill.name}</span>
                          {evidence.length > 0 ? (
                            <ul className="flex flex-wrap gap-1.5" aria-label={`Projects using ${skill.name}`}>
                              {evidence.map((p) => (
                                <li key={p.slug}>
                                  <Link href={`/projects/${p.slug}`} className="chip" title={p.title}>
                                    {p.shortTitle ?? p.title}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          ) : skill.href ? (
                            <Link href={skill.href} className="label link-u text-link">
                              {skill.note ?? "See GitHub"}
                            </Link>
                          ) : (
                            <span className="label text-ink-3">No project linked yet</span>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
