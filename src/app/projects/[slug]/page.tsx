import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import type { Project } from "@/types/project";
import { CATEGORIES, STATUSES } from "@/data/taxonomy";
import { getAdjacentProjects, getAllProjects, getProject, getRelatedProjects } from "@/lib/projects";
import { absoluteUrl } from "@/lib/site";
import { profile } from "@/data/profile";
import { BackLink } from "@/components/projects/BackLink";
import { StatusBadge } from "@/components/projects/StatusBadge";
import { SystemDiagram } from "@/components/projects/SystemDiagram";
import { Gallery } from "@/components/projects/Gallery";
import { ProjectSimulator } from "@/components/projects/simulators/ProjectSimulator";
import { ProjectCard, toCardData } from "@/components/projects/ProjectCard";
import { ProjectGlyph, glyphLabel } from "@/components/projects/ProjectGlyph";

type Params = { slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return getAllProjects().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return { title: "Project not found" };
  const description = project.tagline ? `${project.tagline} ${project.shortDescription}` : project.shortDescription;
  return {
    title: project.title,
    description,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      type: "article",
      title: `${project.title} — ${profile.name}`,
      description: project.shortDescription,
      url: `/projects/${project.slug}`,
    },
    twitter: { card: "summary_large_image", title: project.title, description: project.shortDescription },
  };
}

/* ------------------------------ small pieces ------------------------------ */

function ExternalA({ href, children, className = "" }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
      <ExternalLink size={14} aria-hidden="true" className="shrink-0" />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-24 border-t border-line-soft pt-8">
      <h2 id={`${id}-h`} className="h-section !text-[clamp(1.5rem,3vw,2rem)]">
        {title}
      </h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="max-w-[72ch] space-y-3">
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <span className="mt-[0.7em] size-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
          <span className="min-w-0 [overflow-wrap:anywhere]">{item}</span>
        </li>
      ))}
    </ul>
  );
}

function techGroups(p: Project): { title: string; items: string[] }[] {
  const groups = [
    { title: "Microcontrollers", items: p.microcontrollers ?? [] },
    { title: "Hardware", items: p.hardware ?? [] },
    { title: "Software and tools", items: p.software ?? [] },
    { title: "Languages", items: p.programmingLanguages ?? [] },
    { title: "Communication", items: p.communication ?? [] },
  ];
  const seen = new Set(groups.flatMap((g) => g.items.map((i) => i.toLowerCase())));
  const other = p.technologies.filter((t) => !seen.has(t.toLowerCase()));
  return [...groups, { title: "Also involved", items: other }].filter((g) => g.items.length > 0);
}

/* --------------------------------- page ----------------------------------- */

export default async function ProjectPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const { prev, next } = getAdjacentProjects(project.slug);
  const related = getRelatedProjects(project, 3);
  const groups = techGroups(project);
  const status = STATUSES[project.status];
  const label = glyphLabel(project.microcontrollers ?? [], project.programmingLanguages ?? [], project.title);
  const when = project.period ?? (project.year ? String(project.year) : "Year to be confirmed");

  const toc = [
    { id: "overview", label: "Overview", show: true },
    { id: "problem", label: "Problem and purpose", show: Boolean(project.problem || project.purpose) },
    { id: "approach", label: "Technical approach", show: Boolean(project.approach?.length) },
    { id: "features", label: "Features", show: Boolean(project.features?.length) },
    { id: "simulator", label: "Interactive simulator", show: Boolean(project.simulator) },
    { id: "architecture", label: "System architecture", show: Boolean(project.architecture) },
    { id: "details", label: "Technical details", show: Boolean(project.tables?.length) },
    { id: "technology", label: "Technology", show: groups.length > 0 },
    { id: "images", label: "Images", show: Boolean(project.images?.length) },
    { id: "outcomes", label: "Outcomes", show: Boolean(project.outcomes?.length) },
    { id: "limitations", label: "Limitations", show: Boolean(project.limitations?.length) },
    { id: "lessons", label: "Lessons", show: Boolean(project.lessons?.length) },
    { id: "evidence", label: "Evidence", show: true },
  ].filter((s) => s.show);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: project.shortDescription,
    url: absoluteUrl(`/projects/${project.slug}`),
    author: { "@type": "Person", name: profile.name, url: absoluteUrl("/") },
    keywords: project.technologies.join(", "),
    ...(project.year ? { dateCreated: String(project.year) } : {}),
    ...(project.repositoryUrl ? { sameAs: [project.repositoryUrl] } : {}),
  };

  const links: { label: string; url: string }[] = [
    ...(project.repositoryUrl ? [{ label: "Source code on GitHub", url: project.repositoryUrl }] : []),
    ...(project.liveDemoUrl ? [{ label: "Live site", url: project.liveDemoUrl }] : []),
    ...(project.links ?? []),
  ];

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      {/* ------------------------------- Header ------------------------------ */}
      <header className="band border-b border-line-soft">
        <div className="mx-auto grid max-w-[1320px] gap-10 px-5 pb-12 pt-8 sm:px-8 md:pb-16 lg:grid-cols-[1.5fr_1fr] lg:gap-14 lg:px-12">
          <div>
            <BackLink />
            <p className="label mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 text-link">
              <span className="inline-block size-2 rounded-full bg-accent" aria-hidden="true" />
              {[project.category, ...(project.secondaryCategories ?? [])].map((c) => CATEGORIES[c].label).join(" · ")}
            </p>
            <h1 className="display-xl mt-3 !text-[clamp(2.2rem,5.6vw,3.5rem)]">{project.title}</h1>
            {project.tagline ? <p className="lede mt-6 max-w-[40ch]">{project.tagline}</p> : null}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <StatusBadge status={project.status} />
              <span className="label text-ink-3">{when}</span>
            </div>
            {project.statusNote ? <p className="mt-3 max-w-[62ch] text-[0.98rem] text-ink-2">{project.statusNote}</p> : null}
          </div>

          <div className="card overflow-hidden">
            <div className="relative aspect-[16/9] overflow-hidden bg-paper-2">
              {project.thumbnail ? (
                <Image
                  src={project.thumbnail}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  className="object-cover object-top"
                  priority
                />
              ) : (
                <ProjectGlyph slug={project.slug} category={project.category} label={label} className="size-full" />
              )}
            </div>
            <dl className="divide-y divide-line-soft text-[0.95rem]">
              <div className="grid grid-cols-[6.5rem_1fr] gap-3 px-4 py-3">
                <dt className="label pt-0.5 text-ink-3">Status</dt>
                <dd>{status.meaning}</dd>
              </div>
              {project.role ? (
                <div className="grid grid-cols-[6.5rem_1fr] gap-3 px-4 py-3">
                  <dt className="label pt-0.5 text-ink-3">My role</dt>
                  <dd>{project.role}</dd>
                </div>
              ) : null}
              {project.context ? (
                <div className="grid grid-cols-[6.5rem_1fr] gap-3 px-4 py-3">
                  <dt className="label pt-0.5 text-ink-3">Context</dt>
                  <dd>{project.context}</dd>
                </div>
              ) : null}
              {links.length > 0 ? (
                <div className="grid grid-cols-[6.5rem_1fr] gap-3 px-4 py-3">
                  <dt className="label pt-0.5 text-ink-3">Links</dt>
                  <dd>
                    <ul className="space-y-1.5">
                      {links.map((l) => (
                        <li key={l.url}>
                          <ExternalA href={l.url} className="link-u inline-flex items-center gap-1.5 font-medium">
                            {l.label}
                          </ExternalA>
                        </li>
                      ))}
                    </ul>
                    {project.repositoryNote ? <p className="mt-2 text-[0.88rem] text-ink-3">{project.repositoryNote}</p> : null}
                  </dd>
                </div>
              ) : (
                <div className="grid grid-cols-[6.5rem_1fr] gap-3 px-4 py-3">
                  <dt className="label pt-0.5 text-ink-3">Links</dt>
                  <dd className="text-ink-3">No public repository or live site yet.</dd>
                </div>
              )}
            </dl>
          </div>
        </div>
      </header>

      {/* -------------------------------- Body -------------------------------- */}
      <div className="mx-auto grid max-w-[1320px] gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[11rem_minmax(0,1fr)] lg:gap-12 lg:px-12 lg:py-20">
        <nav aria-label="On this page" className="hidden lg:block">
          <div className="sticky top-24">
            <p className="h-card mb-3 border-b border-line-soft pb-2 !text-[0.95rem]">On this page</p>
            <ul className="space-y-1.5">
              {toc.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="link-u block py-1 text-[0.9rem] text-ink-2 hover:text-link">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        <div className="min-w-0 space-y-14">
          <Section id="overview" title="Overview">
            <div className="prose-body text-[1.08rem] text-ink-2">
              {project.detailedDescription.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </Section>

          {project.problem || project.purpose ? (
            <Section id="problem" title="Problem and purpose">
              <div className="grid gap-8 md:grid-cols-2">
                {project.problem ? (
                  <div>
                    <h3 className="label mb-2 text-link">The problem</h3>
                    <p className="max-w-[60ch]">{project.problem}</p>
                  </div>
                ) : null}
                {project.purpose ? (
                  <div>
                    <h3 className="label mb-2 text-link">The purpose</h3>
                    <p className="max-w-[60ch]">{project.purpose}</p>
                  </div>
                ) : null}
              </div>
            </Section>
          ) : null}

          {project.approach?.length ? (
            <Section id="approach" title="Technical approach">
              <Bullets items={project.approach} />
            </Section>
          ) : null}

          {project.features?.length ? (
            <Section id="features" title="Features">
              <Bullets items={project.features} />
            </Section>
          ) : null}

          {project.simulator ? (
            <Section id="simulator" title="Interactive simulator">
              <ProjectSimulator id={project.simulator} />
            </Section>
          ) : null}

          {project.architecture ? (
            <Section id="architecture" title="System architecture">
              <SystemDiagram architecture={project.architecture} title={project.title} />
            </Section>
          ) : null}

          {project.tables?.length ? (
            <Section id="details" title="Technical details">
              <div className="space-y-10">
                {project.tables.map((t) => (
                  <figure key={t.title}>
                    <figcaption className="h-card mb-3">{t.title}</figcaption>
                    <div className="card overflow-x-auto" tabIndex={0} role="region" aria-label={`${t.title} (scrollable table)`}>
                      <table className="w-full min-w-[34rem] border-collapse text-left text-[0.93rem]">
                        <thead>
                          <tr className="bg-paper-2 text-ink">
                            {t.columns.map((c) => (
                              <th key={c} scope="col" className="label px-4 py-3 font-semibold">
                                {c}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {t.rows.map((row, ri) => (
                            <tr key={ri} className="border-t border-line-soft align-top even:bg-paper-2/50">
                              {row.map((cell, ci) =>
                                ci === 0 ? (
                                  <th key={ci} scope="row" className="px-4 py-2.5 font-mono text-[0.85rem] font-medium">
                                    {cell}
                                  </th>
                                ) : (
                                  <td key={ci} className="px-4 py-2.5">
                                    {cell}
                                  </td>
                                ),
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {t.note ? <p className="mt-2 text-[0.88rem] text-ink-3">{t.note}</p> : null}
                  </figure>
                ))}
              </div>
            </Section>
          ) : null}

          {groups.length > 0 ? (
            <Section id="technology" title="Technology">
              <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
                {groups.map((g) => (
                  <div key={g.title} className="min-w-0">
                    <dt className="label mb-2 text-ink-3">{g.title}</dt>
                    <dd>
                      <ul className="flex flex-wrap gap-1.5">
                        {g.items.map((i) => (
                          <li key={i} className="chip">
                            {i}
                          </li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                ))}
              </dl>
            </Section>
          ) : null}

          {project.images?.length ? (
            <Section id="images" title="Images">
              <Gallery images={project.images} title={project.title} />
            </Section>
          ) : null}

          {project.outcomes?.length ? (
            <Section id="outcomes" title="Outcomes">
              <Bullets items={project.outcomes} />
            </Section>
          ) : null}

          {project.limitations?.length ? (
            <Section id="limitations" title="Limitations">
              <Bullets items={project.limitations} />
            </Section>
          ) : null}

          {project.lessons?.length ? (
            <Section id="lessons" title="Lessons">
              <Bullets items={project.lessons} />
            </Section>
          ) : null}

          <Section id="evidence" title="Evidence">
            <p className="mb-4 max-w-[62ch] text-ink-2">
              Where the statements on this page come from, so you can check them.
            </p>
            <ul className="max-w-[72ch] divide-y divide-line-soft border-y border-line-soft">
              {project.evidence.map((e) => (
                <li key={e} className="py-3 text-[0.95rem]">
                  {e}
                </li>
              ))}
            </ul>
          </Section>
        </div>
      </div>

      {/* ----------------------------- Prev / next ----------------------------- */}
      {prev && next ? (
        <nav aria-label="Other projects" className="border-y border-line-soft">
          <div className="mx-auto grid max-w-[1320px] sm:grid-cols-2">
            <Link href={`/projects/${prev.slug}`} className="group border-b border-line-soft px-5 py-8 hover:bg-paper-2 sm:border-b-0 sm:border-r sm:px-8 lg:px-12">
              <span className="label flex items-center gap-2 text-ink-3">
                <ArrowLeft size={14} aria-hidden="true" /> Previous project
              </span>
              <span className="h-card mt-2 block">{prev.title}</span>
            </Link>
            <Link href={`/projects/${next.slug}`} className="group px-5 py-8 text-left hover:bg-paper-2 sm:px-8 sm:text-right lg:px-12">
              <span className="label flex items-center gap-2 text-ink-3 sm:justify-end">
                Next project <ArrowRight size={14} aria-hidden="true" />
              </span>
              <span className="h-card mt-2 block">{next.title}</span>
            </Link>
          </div>
        </nav>
      ) : null}

      {/* -------------------------------- Related ------------------------------- */}
      {related.length > 0 ? (
        <section aria-labelledby="related-h" className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 lg:px-12">
          <h2 id="related-h" className="h-section">
            Related projects
          </h2>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <li key={p.slug}>
                <ProjectCard project={toCardData(p)} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </article>
  );
}
