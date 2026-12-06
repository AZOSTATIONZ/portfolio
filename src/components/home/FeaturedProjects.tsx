import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { ProjectCard, toCardData } from "@/components/projects/ProjectCard";
import { getAllProjects, getFeaturedProjects } from "@/lib/projects";

/** Quick starting points for the project explorer. Each one is a real search. */
const QUICK_SEARCHES = ["LoRa", "ESP32", "PIC16F877A", "Arduino", "Python", "MQTT", "Proteus"];

export function FeaturedProjects() {
  const featured = getFeaturedProjects();
  const total = getAllProjects().length;
  const [lead, ...rest] = featured;

  return (
    <section id="featured" aria-labelledby="featured-title" className="py-16 md:py-24">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <SectionHeading label="Featured projects" id="featured-title" title="Selected work.">
          The embedded and IoT projects I would start with. Every card says plainly whether it was built and tested, simulated,
          or is still in development. My software projects are just below.
        </SectionHeading>

        {lead ? (
          <Reveal>
            <ProjectCard project={toCardData(lead)} variant="feature" priority />
          </Reveal>
        ) : null}

        {rest.length > 0 ? (
          <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((p, i) => (
              <li key={p.slug}>
                <Reveal delay={i * 0.07} className="h-full">
                  <ProjectCard project={toCardData(p)} />
                </Reveal>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-12 grid gap-8 border-t border-line-soft pt-8 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <p className="label mb-3 flex items-center gap-2 text-ink-2">
              <Search size={14} aria-hidden="true" /> Search the library by what you care about
            </p>
            <ul className="flex flex-wrap gap-2">
              {QUICK_SEARCHES.map((q) => (
                <li key={q}>
                  <Link href={`/projects?q=${encodeURIComponent(q)}`} className="chip !px-3.5 !py-1.5 !text-[0.85rem]">
                    {q}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <Link href="/projects" className="btn btn-solid justify-self-start md:justify-self-end">
            Browse all {total} projects <ArrowRight size={16} className="arrow" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
