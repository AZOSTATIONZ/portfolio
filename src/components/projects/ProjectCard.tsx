import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, ExternalLink, Play } from "lucide-react";
import type { Project, ProjectCategory, ProjectStatus } from "@/types/project";
import { CATEGORIES } from "@/data/taxonomy";
import { StatusBadge } from "./StatusBadge";
import { ProjectGlyph, glyphLabel } from "./ProjectGlyph";

/**
 * The small slice of a project that a card needs. The explorer's `ExplorerItem`
 * already has this shape, so search results and featured cards share one component.
 */
export interface CardData {
  slug: string;
  title: string;
  shortDescription: string;
  category: ProjectCategory;
  status: ProjectStatus;
  period?: string;
  year?: number;
  thumbnail?: string;
  interactive?: boolean;
  microcontrollers: string[];
  languages: string[];
  communication: string[];
  technologies: string[];
}

export function toCardData(p: Project): CardData {
  return {
    slug: p.slug,
    title: p.title,
    shortDescription: p.shortDescription,
    category: p.category,
    status: p.status,
    period: p.period,
    year: p.year,
    thumbnail: p.thumbnail,
    interactive: Boolean(p.simulator),
    microcontrollers: p.microcontrollers ?? [],
    languages: p.programmingLanguages ?? [],
    communication: p.communication ?? [],
    technologies: p.technologies,
  };
}

/** The handful of tags shown on a card: boards first, then languages, radios, then the rest. */
export function cardTags(p: CardData, max = 5): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const tag of [...p.microcontrollers, ...p.languages, ...p.communication, ...p.technologies]) {
    const key = tag.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(tag);
    }
  }
  return out.slice(0, max);
}

/**
 * One project, as a single clickable card. The title is the real link and a
 * pseudo-element stretches it over the whole card, so there is only one tab stop.
 */
export interface CardAction {
  label: string;
  href: string;
}

export function ProjectCard({
  project,
  variant = "default",
  priority = false,
  reverse = false,
  actions = [],
}: {
  project: CardData;
  variant?: "default" | "feature";
  priority?: boolean;
  /** Feature variant only: put the picture on the right. */
  reverse?: boolean;
  /** Extra external links (repository, live site). They sit above the card's stretched link. */
  actions?: CardAction[];
}) {
  const label = glyphLabel(project.microcontrollers, project.languages, project.title);
  const feature = variant === "feature";
  const tags = cardTags(project, feature ? 6 : 4);

  return (
    <article
      className={`card group relative flex h-full flex-col overflow-hidden transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-card-hover focus-within:-translate-y-0.5 focus-within:shadow-card-hover ${
        feature ? (reverse ? "md:grid md:grid-cols-[1fr_1.1fr]" : "md:grid md:grid-cols-[1.1fr_1fr]") : ""
      }`}
    >
      <div className={`relative overflow-hidden bg-paper-2 ${feature && reverse ? "md:order-2" : ""}`}>
        <div className={`relative ${feature ? "aspect-[4/3] md:aspect-auto md:h-full md:min-h-[320px]" : "aspect-[4/3]"}`}>
          {project.thumbnail ? (
            <Image
              src={project.thumbnail}
              alt=""
              fill
              sizes={feature ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"}
              className="object-cover"
              priority={priority}
            />
          ) : (
            <ProjectGlyph
              slug={project.slug}
              category={project.category}
              label={label}
              anchor={feature ? "end" : "center"}
              className="absolute inset-0 size-full transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
          )}
        </div>
        <span className="absolute left-3 top-3 rounded-full bg-paper/95 px-3 py-1 text-[0.75rem] font-medium text-ink-2 shadow-sm">
          {CATEGORIES[project.category].label}
        </span>
        {project.interactive ? (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-link px-3 py-1 text-[0.75rem] font-medium text-white shadow-sm">
            <Play size={11} aria-hidden="true" className="fill-current" /> Interactive demo
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2">
          <StatusBadge status={project.status} />
          <span className="label text-ink-3">{project.period ?? (project.year ? String(project.year) : "Year to be confirmed")}</span>
        </div>

        <h3 className={feature ? "h-section !text-[clamp(2rem,4vw,3rem)]" : "h-card"}>
          <Link
            href={`/projects/${project.slug}`}
            className="outline-offset-4 after:absolute after:inset-0 after:content-['']"
          >
            {project.title}
          </Link>
        </h3>

        <p className={`mt-3 text-ink-2 ${feature ? "text-[1.05rem]" : "text-[0.97rem]"}`}>{project.shortDescription}</p>

        {tags.length > 0 ? (
          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Key technologies">
            {tags.map((t) => (
              <li key={t} className="chip">
                {t}
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2.5 pt-5">
          <p className="flex items-center gap-1.5 text-[0.9rem] font-medium text-link">
            View project
            <ArrowUpRight
              size={15}
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </p>
          {actions.map((a) => (
            <a
              key={a.href}
              href={a.href}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost relative z-10 !px-4 !py-1.5 !text-[0.85rem]"
            >
              {a.label}
              <ExternalLink size={13} aria-hidden="true" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ))}
        </div>
      </div>
    </article>
  );
}
