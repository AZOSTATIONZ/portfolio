import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { profile } from "@/data/profile";
import { education } from "@/data/education";

const facts = [
  { k: "Based in", v: profile.location },
  { k: "Studying", v: `${education.degree.qualification}, NUST` },
  { k: "Year", v: `${education.degree.current} · ${education.degree.period}` },
  { k: "Works with", v: "PIC16F877A · Arduino Uno / Mega · ESP32" },
  { k: "Simulates in", v: "Proteus · Wokwi" },
];

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="py-16 md:py-24">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <SectionHeading label="About" id="about-title" title="Reliability over novelty." />

        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
          <Reveal>
            <div className="prose-body text-[1.02rem] text-ink-2">
              {profile.about.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.12}>
            <div className="card overflow-hidden">
              <h3 className="h-card border-b border-line-soft bg-paper-2 px-5 py-3.5 !text-[1.05rem]">At a glance</h3>
              <dl className="divide-y divide-line-soft">
                {facts.map((f) => (
                  <div key={f.k} className="grid grid-cols-[6.5rem_1fr] gap-4 px-5 py-3 text-[0.95rem]">
                    <dt className="label pt-0.5 text-ink-3">{f.k}</dt>
                    <dd>{f.v}</dd>
                  </div>
                ))}
                <div className="px-5 py-4">
                  <dt className="label mb-2.5 text-ink-3">Interests</dt>
                  <dd>
                    <ul className="flex flex-wrap gap-1.5">
                      {profile.interests.map((i) => (
                        <li key={i} className="chip">
                          {i}
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              </dl>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
