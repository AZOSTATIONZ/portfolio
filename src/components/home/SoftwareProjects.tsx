import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { ProjectCard, toCardData, type CardAction } from "@/components/projects/ProjectCard";
import { getAllProjects } from "@/lib/projects";

/**
 * The software projects (web apps and desktop tools), kept apart from the embedded
 * work so that someone looking for software finds it without searching. It lists
 * every published project in the "software-simulation" category, so a new one
 * appears here as soon as it is added to src/data/projects.ts.
 */
export function SoftwareProjects() {
  const projects = getAllProjects().filter((p) => p.category === "software-simulation");
  if (projects.length === 0) return null;

  return (
    <section id="software" aria-labelledby="software-title" className="border-t border-line-soft py-16 md:py-24">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <SectionHeading label="Software projects" id="software-title" title="Software, not just circuits.">
          I also build full applications. EngiSync, a collaboration app for students&rsquo; engineering group projects, is live on
          the web; VoiceFlow AI is a local voice-dictation tool for Windows. Both have public repositories.
        </SectionHeading>

        <ul className="grid gap-6">
          {projects.map((p, i) => {
            const actions: CardAction[] = [
              ...(p.repositoryUrl ? [{ label: "GitHub", href: p.repositoryUrl }] : []),
              ...(p.liveDemoUrl ? [{ label: "Live site", href: p.liveDemoUrl }] : []),
            ];
            return (
              <li key={p.slug}>
                <Reveal>
                  <ProjectCard project={toCardData(p)} variant="feature" reverse={i % 2 === 1} actions={actions} />
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
