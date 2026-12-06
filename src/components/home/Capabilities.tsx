"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { capabilities, integrationNote } from "@/data/capabilities";

export type ProjectTitles = Record<string, string>;

/**
 * The Embedded Systems & IoT section, as a signal chain. It is a proper tab
 * list (arrow keys, Home/End), and every panel is in the HTML so nothing is
 * hidden from search engines or when JavaScript is off.
 */
export function Capabilities({ titles }: { titles: ProjectTitles }) {
  const [active, setActive] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const count = capabilities.length;

  function move(to: number) {
    const next = (to + count) % count;
    setActive(next);
    tabRefs.current[next]?.focus();
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    switch (e.key) {
      case "ArrowRight":
      case "ArrowDown":
        e.preventDefault();
        move(active + 1);
        break;
      case "ArrowLeft":
      case "ArrowUp":
        e.preventDefault();
        move(active - 1);
        break;
      case "Home":
        e.preventDefault();
        move(0);
        break;
      case "End":
        e.preventDefault();
        move(count - 1);
        break;
    }
  }

  return (
    <div>
      {/* The chain: five stages joined by a trace. The active stage lights up. */}
      <div role="tablist" aria-label="Stages of an embedded system" onKeyDown={onKeyDown} className="relative grid grid-cols-5">
        <span aria-hidden="true" className="absolute left-[10%] right-[10%] top-[1.05rem] h-0.5 rounded-full bg-line" />
        <span
          aria-hidden="true"
          className="absolute left-[10%] top-[1.05rem] h-0.5 rounded-full bg-accent transition-[width] duration-500 ease-out"
          style={{ width: `${(active / (count - 1)) * 80}%` }}
        />
        {capabilities.map((c, i) => {
          const selected = i === active;
          return (
            <button
              key={c.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`cap-tab-${c.id}`}
              aria-selected={selected}
              aria-controls={`cap-panel-${c.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(i)}
              className="group relative flex flex-col items-center gap-3 pb-2 text-center"
            >
              <span
                aria-hidden="true"
                className={`relative z-10 grid size-[2.1rem] place-items-center rounded-full border-2 text-[0.75rem] font-semibold transition-colors duration-200 ${
                  selected
                    ? "border-link bg-link text-white"
                    : i < active
                      ? "border-accent bg-paper text-link"
                      : "border-line bg-paper text-ink-3 group-hover:border-accent group-hover:text-link"
                }`}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <span
                className={`text-[0.72rem] font-medium leading-tight sm:text-[0.9rem] ${selected ? "text-link" : "text-ink-2 group-hover:text-link"}`}
              >
                {c.stage}
              </span>
            </button>
          );
        })}
      </div>

      <div className="card mt-10">
        {capabilities.map((c, i) => (
          <div
            key={c.id}
            role="tabpanel"
            id={`cap-panel-${c.id}`}
            aria-labelledby={`cap-tab-${c.id}`}
            hidden={i !== active}
            tabIndex={0}
            className="grid gap-8 p-6 md:p-10 lg:grid-cols-[1fr_1.5fr] lg:gap-12"
          >
            <div>
              <p className="label text-link">
                Stage {String(i + 1).padStart(2, "0")} of {String(count).padStart(2, "0")}
              </p>
              <h3 className="h-section mt-2 !text-[clamp(1.5rem,3vw,2rem)]">{c.title}</h3>
              <p className="mt-4 text-[1.02rem] text-ink-2">{c.summary}</p>
            </div>
            <ul className="divide-y divide-line-soft border-y border-line-soft">
              {c.points.map((pt) => (
                <li key={pt.text} className="grid gap-2 py-4 sm:grid-cols-[1fr_auto] sm:items-baseline sm:gap-6">
                  <p className="text-[1rem] text-ink">{pt.text}</p>
                  <Link
                    href={`/projects/${pt.project}`}
                    className="link-u inline-flex items-center gap-1 text-[0.88rem] font-medium text-link"
                  >
                    {titles[pt.project] ?? pt.project}
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="card mt-6 grid gap-3 p-6 md:px-10 lg:grid-cols-[auto_1fr_auto] lg:items-baseline lg:gap-8">
        <h3 className="h-card !text-[1rem]">{integrationNote.title}</h3>
        <p className="text-[1rem] text-ink-2">{integrationNote.text}</p>
        <Link
          href={`/projects/${integrationNote.project}`}
          className="link-u inline-flex items-center gap-1 text-[0.88rem] font-medium text-link"
        >
          {titles[integrationNote.project] ?? integrationNote.project}
          <ArrowUpRight size={13} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
