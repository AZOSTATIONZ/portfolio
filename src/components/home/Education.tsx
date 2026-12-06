import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { education } from "@/data/education";

export function Education() {
  const { degree, aLevel, oLevel } = education;
  return (
    <section id="education" aria-labelledby="education-title" className="py-16 md:py-24">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <SectionHeading label="Education" id="education-title" title="Where the theory comes from." />

        <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <Reveal>
            <article className="card h-full overflow-hidden">
              <div className="flex items-center justify-between gap-4 border-b border-line-soft bg-paper-2 px-5 py-3.5">
                <h3 className="h-card !text-[1.05rem]">University</h3>
                <span className="chip !bg-paper">{degree.current}</span>
              </div>
              <div className="p-6 md:p-8">
                <p className="label text-link">{degree.period}</p>
                <p className="h-card mt-2 !text-[clamp(1.6rem,3vw,2.2rem)]">{degree.qualification}</p>
                <p className="mt-2 text-[1.05rem] text-ink-2">{degree.institution}</p>

                <h4 className="label mt-8 border-t border-line-soft pt-5 text-ink-2">Coursework in this portfolio</h4>
                <ul className="mt-3 space-y-2.5">
                  {degree.highlights.map((h) => (
                    <li key={h} className="flex gap-3 text-[0.98rem]">
                      <span className="mt-[0.7em] size-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          </Reveal>

          <div className="grid content-start gap-6">
            <Reveal delay={0.08}>
              <article className="card overflow-hidden">
                <h3 className="h-card border-b border-line-soft bg-paper-2 px-5 py-3.5 !text-[1.05rem]">{aLevel.title}</h3>
                <ul className="grid grid-cols-3 divide-x divide-line-soft">
                  {aLevel.results.map((r) => (
                    <li key={r.subject} className="flex flex-col items-start gap-1 px-4 py-5">
                      <span className="text-[2.75rem] font-semibold leading-none text-link">
                        {r.grade}
                      </span>
                      <span className="text-[0.88rem] leading-snug text-ink-2">{r.subject}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>

            <Reveal delay={0.16}>
              <article className="card overflow-hidden">
                <h3 className="h-card border-b border-line-soft bg-paper-2 px-5 py-3.5 !text-[1.05rem]">{oLevel.title}</h3>
                <p className="px-5 py-5 text-[1.35rem] font-semibold leading-snug">
                  {oLevel.summary}
                </p>
              </article>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
