import { SectionHeading } from "@/components/ui/SectionHeading";
import { Capabilities, type ProjectTitles } from "./Capabilities";
import { getAllProjects } from "@/lib/projects";

/** Embedded systems and IoT as a signal chain, on the template's light-blue band. */
export function SystemsSection() {
  const titles: ProjectTitles = Object.fromEntries(getAllProjects().map((p) => [p.slug, p.shortTitle ?? p.title]));
  return (
    <section
      id="capabilities"
      aria-labelledby="capabilities-title"
      className="band py-16 md:py-24"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <SectionHeading label="Embedded systems & IoT" id="capabilities-title" title="From the sensor to the actuator.">
          <span>
            Most of what I build follows one path: sense something, process it, send it, collect it, act on it. Pick a stage to
            see what I have built there &mdash; each statement links to the project behind it.
          </span>
        </SectionHeading>
        <Capabilities titles={titles} />
      </div>
    </section>
  );
}
