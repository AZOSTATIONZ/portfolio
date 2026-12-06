import Link from "next/link";
import { ArrowUpRight, ExternalLink, GitBranch } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { getGithubData } from "@/lib/github";
import { getAllProjects } from "@/lib/projects";
import { profile } from "@/data/profile";

const monthYear = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });
const fullDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export async function GithubSection() {
  const { repos, source, asOf } = await getGithubData();
  const projects = getAllProjects();
  const latest = repos[0];

  return (
    <section id="github" aria-labelledby="github-title" className="py-16 md:py-24">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <SectionHeading label="GitHub" id="github-title" title="The code, in public.">
          Public repositories from{" "}
          <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer" className="link-u font-medium text-ink">
            github.com/{profile.githubUser}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          . Where a repository belongs to a project in this portfolio, the description is the one I verified.
        </SectionHeading>

        <dl className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-3">
          <div className="card px-5 py-4">
            <dt className="label text-ink-3">Public repositories</dt>
            <dd className="mt-1.5 text-[2rem] font-semibold leading-none text-link">
              {repos.length}
            </dd>
          </div>
          <div className="card px-5 py-4">
            <dt className="label text-ink-3">Most recent push</dt>
            <dd className="mt-1.5 text-[2rem] font-semibold leading-none text-link">
              {latest ? monthYear.format(new Date(latest.pushedAt)) : "—"}
            </dd>
          </div>
          <div className="card col-span-2 px-5 py-4 md:col-span-1">
            <dt className="label text-ink-3">Data source</dt>
            <dd className="mt-1.5 text-[0.95rem]">
              {source === "live" ? (
                <>Live from the GitHub API, refreshed hourly.</>
              ) : (
                <>
                  Saved copy from {fullDate.format(new Date(asOf))} &mdash; the live GitHub data could not be loaded just now.
                </>
              )}
            </dd>
          </div>
        </dl>

        <ul className="card overflow-hidden">
          {repos.map((repo, i) => {
            const project = projects.find((p) => p.repositoryUrl?.toLowerCase() === repo.url.toLowerCase());
            return (
              <li key={repo.name} className={i > 0 ? "border-t border-line-soft" : ""}>
                <Reveal>
                  <article className="grid gap-4 px-5 py-5 md:grid-cols-[minmax(0,1.1fr)_minmax(0,2fr)_auto] md:items-start md:gap-8 md:px-6">
                    <div>
                      <h3 className="flex items-center gap-2 font-mono text-[1rem] font-medium">
                        <GitBranch size={16} aria-hidden="true" className="shrink-0 text-link" />
                        <span className="break-all">{repo.name}</span>
                      </h3>
                      <p className="label mt-2 text-ink-3">
                        {repo.language ?? "Language not reported"} · Pushed {monthYear.format(new Date(repo.pushedAt))}
                      </p>
                    </div>

                    <div>
                      <p className="text-[0.97rem] text-ink-2">{project ? project.shortDescription : (repo.description ?? "No description.")}</p>
                      {repo.topics.length > 0 ? (
                        <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Repository topics">
                          {repo.topics.slice(0, 6).map((t) => (
                            <li key={t} className="chip">
                              {t}
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap gap-x-5 gap-y-2 md:flex-col md:items-end md:gap-y-2">
                      {project ? (
                        <Link href={`/projects/${project.slug}`} className="link-u inline-flex items-center gap-1 text-[0.88rem] font-medium text-link">
                          Project page <ArrowUpRight size={13} aria-hidden="true" />
                        </Link>
                      ) : null}
                      <a
                        href={repo.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link-u inline-flex items-center gap-1 text-[0.88rem] font-medium text-ink-2 hover:text-link"
                      >
                        Repository <ExternalLink size={13} aria-hidden="true" />
                        <span className="sr-only"> {repo.name} (opens in a new tab)</span>
                      </a>
                    </div>
                  </article>
                </Reveal>
              </li>
            );
          })}
        </ul>

        <p className="mt-6">
          <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
            View full profile on GitHub <ExternalLink size={15} aria-hidden="true" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
      </div>
    </section>
  );
}
