import type { Metadata } from "next";
import { Suspense } from "react";
import { ProjectExplorer } from "@/components/projects/ProjectExplorer";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { getExplorerItems } from "@/lib/projects";
import { CATEGORIES } from "@/data/taxonomy";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Project library",
  description:
    "Every engineering project by Tafadzwa Musendo, searchable by name, technology, microcontroller, language and category — each with an honest status: tested on hardware, simulated, or in development.",
  alternates: { canonical: "/projects" },
};

export default function ProjectsPage() {
  const items = getExplorerItems();
  const categoryCount = new Set(items.flatMap((i) => i.categories)).size;

  const listJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Project library",
    url: absoluteUrl("/projects"),
    mainEntity: {
      "@type": "ItemList",
      itemListElement: items.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: absoluteUrl(`/projects/${p.slug}`),
        name: p.title,
      })),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(listJsonLd).replace(/</g, "\\u003c") }}
      />
      <div className="mx-auto max-w-[1320px] px-5 pb-24 pt-12 sm:px-8 md:pt-16 lg:px-12">
        <header className="mb-10 md:mb-14">
          <p className="label flex items-center gap-3 text-link">
            <span className="inline-block size-2 rounded-full bg-accent" aria-hidden="true" />
            Project library
          </p>
          <h1 className="display-xl mt-3">All projects</h1>
          <p className="lede mt-6 max-w-[62ch]">
            {items.length} projects across {categoryCount} categories. Search by name, technology, board or language, narrow
            with filters, and open any project for the design, the evidence and the honest limits.
          </p>
        </header>

        {/* useSearchParams needs a Suspense boundary on a statically generated page. The
            fallback is the full list as plain HTML, so the page is complete before any JavaScript runs. */}
        <Suspense
          fallback={
            <div>
              <p className="label border-t border-line-soft pt-3 text-ink-2">{items.length} projects</p>
              <ul className="mt-5 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {items.map((item) => (
                  <li key={item.slug}>
                    <ProjectCard project={item} />
                  </li>
                ))}
              </ul>
            </div>
          }
        >
          <ProjectExplorer items={items} />
        </Suspense>

        <p className="mt-16 max-w-[70ch] text-[0.85rem] text-ink-3">
          Categories: {Object.values(CATEGORIES).map((c) => c.label).join(" · ")}. Status labels are explained on each project
          page; a project is never listed as tested unless the evidence says so.
        </p>
      </div>
    </>
  );
}
