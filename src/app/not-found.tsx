import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getAllProjects } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  const suggestions = getAllProjects().slice(0, 3);
  return (
    <div className="mx-auto max-w-[1320px] px-5 py-24 sm:px-8 md:py-32 lg:px-12">
      <p className="label text-link">Error 404</p>
      <h1 className="display-xl mt-4 !text-[clamp(3rem,10vw,8rem)]">Open circuit.</h1>
      <p className="lede mt-6 max-w-[48ch]">
        There is no page at this address. It may have moved, or the link may have a typo.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className="btn btn-solid">
          Back to the home page
        </Link>
        <Link href="/projects" className="btn btn-ghost">
          Browse projects <ArrowRight size={16} className="arrow" aria-hidden="true" />
        </Link>
      </div>
      {suggestions.length > 0 ? (
        <div className="mt-14">
          <p className="label mb-3 text-ink-3">Or start with one of these</p>
          <ul className="flex flex-wrap gap-2">
            {suggestions.map((p) => (
              <li key={p.slug}>
                <Link href={`/projects/${p.slug}`} className="chip !px-3 !py-1.5 !text-[0.85rem]">
                  {p.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
