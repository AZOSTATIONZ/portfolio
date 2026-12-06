import Link from "next/link";
import { ArrowUpRight, ExternalLink } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { achievements, type AchievementKind } from "@/data/achievements";
import { getProject } from "@/lib/projects";

const KIND_ORDER: { kind: AchievementKind; heading: string }[] = [
  { kind: "award", heading: "Awards" },
  { kind: "certification", heading: "Certifications" },
  { kind: "recognition", heading: "Recognition" },
  { kind: "milestone", heading: "Engineering milestones" },
];

export function Achievements() {
  const groups = KIND_ORDER.map((g) => ({ ...g, items: achievements.filter((a) => a.kind === g.kind) })).filter(
    (g) => g.items.length > 0,
  );

  return (
    <section id="achievements" aria-labelledby="achievements-title" className="band py-16 md:py-24">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <SectionHeading label="Achievements" id="achievements-title" title="Results I can point to.">
          Milestones are engineering results documented in a project&rsquo;s own evidence. Awards and certificates will be added
          here when I have them &mdash; nothing is listed that I can&rsquo;t show.
        </SectionHeading>

        <div className="space-y-12">
          {groups.map((group) => (
            <div key={group.kind}>
              <h3 className="h-card mb-4 !text-[1.1rem]">{group.heading}</h3>
              <ul className="grid gap-5 md:grid-cols-2">
                {group.items.map((a, i) => {
                  const project = a.projectSlug ? getProject(a.projectSlug) : undefined;
                  return (
                    <li key={a.id}>
                      <Reveal delay={(i % 2) * 0.08} className="h-full">
                        <article className="card flex h-full flex-col p-6">
                          <div className="flex items-baseline justify-between gap-4">
                            <span className="label text-link">{a.issuer ?? "Milestone"}</span>
                            {a.date ? <span className="label text-ink-3">{a.date}</span> : null}
                          </div>
                          <h4 className="h-card mt-3">{a.title}</h4>
                          {a.description ? <p className="mt-3 text-[0.98rem] text-ink-2">{a.description}</p> : null}
                          <div className="mt-auto flex flex-wrap gap-x-5 gap-y-2 pt-5">
                            {project ? (
                              <Link href={`/projects/${project.slug}`} className="link-u inline-flex items-center gap-1 text-[0.88rem] font-medium text-link">
                                Evidence: {project.shortTitle ?? project.title} <ArrowUpRight size={13} aria-hidden="true" />
                              </Link>
                            ) : null}
                            {a.url ? (
                              <a
                                href={a.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="link-u inline-flex items-center gap-1 text-[0.88rem] font-medium text-link"
                              >
                                View source <ExternalLink size={13} aria-hidden="true" />
                                <span className="sr-only"> (opens in a new tab)</span>
                              </a>
                            ) : null}
                          </div>
                        </article>
                      </Reveal>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
