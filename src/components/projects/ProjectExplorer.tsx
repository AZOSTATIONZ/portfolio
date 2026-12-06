"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ArrowDownUp, SlidersHorizontal, Search, X } from "lucide-react";
import {
  EMPTY_QUERY,
  FACET_KEYS,
  FACET_TITLES,
  getActiveFilters,
  getFacetCounts,
  getFacetOptions,
  hasActiveFilters,
  parseQuery,
  runExplorer,
  serializeQuery,
  type ExplorerItem,
  type ExplorerQuery,
  type FacetKey,
  type SortKey,
} from "@/lib/explorer";
import { ProjectCard } from "./ProjectCard";
import { LIBRARY_URL_KEY } from "./BackLink";

const SORT_LABELS: Record<SortKey, string> = {
  featured: "Featured first",
  newest: "Newest first",
  oldest: "Oldest first",
  title: "Title A–Z",
};

/** Suggestions for the empty state: things that are known to match something. */
const SUGGESTIONS = ["LoRa", "ESP32", "PIC16F877A", "Arduino", "Python"];

const plural = (n: number) => `${n} ${n === 1 ? "project" : "projects"}`;

/* -------------------------------------------------------------------------- */
/* Filter panel (used in the desktop sidebar and the mobile drawer)           */
/* -------------------------------------------------------------------------- */

function FilterPanel({
  idPrefix,
  options,
  counts,
  query,
  onToggle,
}: {
  idPrefix: string;
  options: ReturnType<typeof getFacetOptions>;
  counts: ReturnType<typeof getFacetCounts>;
  query: ExplorerQuery;
  onToggle: (facet: FacetKey, value: string) => void;
}) {
  return (
    <div className="space-y-6">
      {FACET_KEYS.map((facet) => {
        const list = options[facet];
        if (list.length === 0) return null;
        return (
          <fieldset key={facet} className="min-w-0 border-0 p-0">
            <legend className="mb-3 w-full border-b border-line-soft pb-2 text-[0.95rem] font-semibold">{FACET_TITLES[facet]}</legend>
            <ul className="space-y-1">
              {list.map((opt) => {
                const id = `${idPrefix}-${facet}-${opt.value.replace(/[^a-z0-9]+/gi, "-")}`;
                const checked = query[facet].includes(opt.value);
                const count = counts[facet][opt.value] ?? 0;
                const disabled = !checked && count === 0;
                return (
                  <li key={opt.value}>
                    <label
                      htmlFor={id}
                      className={`flex min-h-9 items-center gap-3 rounded-lg px-2 py-1 text-[0.95rem] ${
                        disabled ? "cursor-not-allowed text-ink-3/70" : "cursor-pointer hover:bg-paper-2"
                      }`}
                    >
                      <input
                        id={id}
                        type="checkbox"
                        checked={checked}
                        disabled={disabled}
                        onChange={() => onToggle(facet, opt.value)}
                        className="size-[1.05rem] shrink-0 accent-[#2f56c9]"
                      />
                      <span className="flex-1">{opt.label}</span>
                      <span className="label tabular-nums text-ink-3">
                        <span aria-hidden="true">{count}</span>
                        <span className="sr-only"> {count} {count === 1 ? "project" : "projects"}</span>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </fieldset>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Explorer                                                                   */
/* -------------------------------------------------------------------------- */

export function ProjectExplorer({ items }: { items: ExplorerItem[] }) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");

  const [query, setQuery] = useState<ExplorerQuery>(() => parseQuery(searchParams));
  const dialogRef = useRef<HTMLDialogElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  /* ----- URL <-> state ------------------------------------------------------
     State is the source of truth while the page is open, and is mirrored to the
     address bar with history.replaceState (no extra history entries, no server
     round-trip). Updates that arrive from outside — e.g. clicking "Projects" in
     the header while filters are on — are recognised because we remember what we
     wrote ourselves; anything else resets the explorer to what the URL says. */
  const written = useRef<{ s: string; t: number }[]>([]);
  const firstWrite = useRef(true);
  const lastUrl = useRef(searchParams.toString());

  useEffect(() => {
    if (firstWrite.current) {
      firstWrite.current = false;
      return;
    }
    const qs = serializeQuery(query).toString();
    if (qs === window.location.search.replace(/^\?/, "")) return;
    written.current.push({ s: qs, t: Date.now() });
    window.history.replaceState(null, "", qs ? `${pathname}?${qs}` : pathname);
  }, [query, pathname]);

  // Remember the current search so a project page can offer "back to results".
  useEffect(() => {
    try {
      const qs = serializeQuery(query).toString();
      sessionStorage.setItem(LIBRARY_URL_KEY, qs ? `${pathname}?${qs}` : pathname);
    } catch {
      /* storage unavailable: the back link falls back to /projects */
    }
  }, [query, pathname]);

  const urlString = searchParams.toString();
  useEffect(() => {
    if (urlString === lastUrl.current) return;
    lastUrl.current = urlString;
    const now = Date.now();
    written.current = written.current.filter((w) => now - w.t < 3000);
    const index = written.current.findIndex((w) => w.s === urlString);
    if (index !== -1) {
      written.current.splice(0, index + 1); // our own write, possibly delivered late
      return;
    }
    written.current = [];
    setQuery(parseQuery(new URLSearchParams(urlString)));
  }, [urlString]);

  /* ----- Derived data ----------------------------------------------------- */
  const options = useMemo(() => getFacetOptions(items), [items]);
  const results = useMemo(() => runExplorer(items, query), [items, query]);
  const counts = useMemo(() => getFacetCounts(items, query), [items, query]);
  const active = useMemo(() => getActiveFilters(query), [query]);
  const searching = query.q.trim().length > 0;
  const filtered = hasActiveFilters(query);
  const facetCount = FACET_KEYS.reduce((n, k) => n + query[k].length, 0);

  /* ----- Handlers --------------------------------------------------------- */
  const toggle = useCallback((facet: FacetKey, value: string) => {
    setQuery((q) => ({
      ...q,
      [facet]: q[facet].includes(value) ? q[facet].filter((v) => v !== value) : [...q[facet], value],
    }));
  }, []);

  const removeFilter = (facet: FacetKey | "q", value: string) => {
    if (facet === "q") setQuery((q) => ({ ...q, q: "" }));
    else toggle(facet, value);
  };

  const clearAll = () => setQuery((q) => ({ ...EMPTY_QUERY, sort: q.sort }));
  const clearFacets = () =>
    setQuery((q) => ({ ...q, categories: [], mcus: [], languages: [], communications: [], statuses: [] }));

  const openFilters = () => {
    dialogRef.current?.showModal();
    document.body.style.overflow = "hidden";
  };
  const closeFilters = () => dialogRef.current?.close();

  // Never leave the page scroll-locked if the explorer unmounts with the drawer open.
  useEffect(
    () => () => {
      document.body.style.overflow = "";
    },
    [],
  );

  const searchId = `${uid}-search`;
  const sortId = `${uid}-sort`;
  const resultsId = `${uid}-results`;

  return (
    <MotionConfig reducedMotion="user">
      <div className="grid gap-8 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-10 xl:grid-cols-[18rem_minmax(0,1fr)]">
        {/* ---- Sidebar (desktop) ---- */}
        <aside aria-label="Filters" className="hidden lg:sticky lg:top-24 lg:block lg:max-h-[calc(100dvh-7rem)] lg:self-start lg:overflow-y-auto lg:pr-2">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="h-card flex items-center gap-2 !text-[1.05rem]">
              <SlidersHorizontal size={16} aria-hidden="true" /> Filters
            </h2>
            {facetCount > 0 ? (
              <button type="button" onClick={clearFacets} className="link-u text-[0.88rem] font-medium text-link">
                Reset ({facetCount})
              </button>
            ) : null}
          </div>
          <FilterPanel idPrefix={`${uid}-d`} options={options} counts={counts} query={query} onToggle={toggle} />
        </aside>

        {/* ---- Main column ---- */}
        <div className="min-w-0">
          <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
            <form role="search" onSubmit={(e) => e.preventDefault()}>
              <label htmlFor={searchId} className="mb-2 block text-[0.9rem] font-medium">
                Search projects
              </label>
              <div className="relative">
                <Search size={18} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3" />
                <input
                  ref={searchRef}
                  id={searchId}
                  type="search"
                  value={query.q}
                  onChange={(e) => {
                    const q = e.target.value;
                    setQuery((prev) => ({ ...prev, q }));
                  }}
                  placeholder="LoRa, ESP32, mega2560, Python…"
                  autoComplete="off"
                  spellCheck={false}
                  enterKeyHint="search"
                  aria-describedby={`${searchId}-hint`}
                  className="h-12 w-full appearance-none rounded-xl border-2 border-line bg-paper pl-11 pr-11 font-sans text-base placeholder:text-ink-3/80 focus-visible:outline-offset-2 [&::-webkit-search-cancel-button]:hidden"
                />
                {query.q ? (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery((prev) => ({ ...prev, q: "" }));
                      searchRef.current?.focus();
                    }}
                    className="absolute right-1.5 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg hover:bg-paper-2"
                    aria-label="Clear search"
                  >
                    <X size={18} aria-hidden="true" />
                  </button>
                ) : null}
              </div>
              <p id={`${searchId}-hint`} className="mt-2 text-[0.85rem] text-ink-3">
                Searches names, boards, languages, technologies and descriptions.
              </p>
            </form>

            <div className="flex items-end gap-3">
              <button
                type="button"
                onClick={openFilters}
                className="btn btn-ghost h-12 lg:hidden"
                aria-haspopup="dialog"
              >
                <SlidersHorizontal size={16} aria-hidden="true" />
                Filters{facetCount > 0 ? ` (${facetCount})` : ""}
              </button>
              <div>
                <label htmlFor={sortId} className="mb-2 flex items-center gap-1.5 text-[0.9rem] font-medium">
                  <ArrowDownUp size={13} aria-hidden="true" /> Sort
                </label>
                <select
                  id={sortId}
                  value={query.sort}
                  onChange={(e) => setQuery((q) => ({ ...q, sort: e.target.value as SortKey }))}
                  className="h-12 rounded-xl border-2 border-line bg-paper px-3 pr-8 text-[0.95rem]"
                >
                  {(Object.keys(SORT_LABELS) as SortKey[]).map((key) => (
                    <option key={key} value={key}>
                      {key === "featured" && searching ? "Best match" : SORT_LABELS[key]}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Active filters */}
          {active.length > 0 ? (
            <div className="mt-5 flex flex-wrap items-center gap-2" aria-label="Active filters" role="group">
              {active.map((f) => (
                <button
                  key={`${f.facet}:${f.value}`}
                  type="button"
                  onClick={() => removeFilter(f.facet, f.value)}
                  className="chip !border-link !bg-link !px-3.5 !py-1.5 !text-[0.85rem] !text-white hover:!bg-highlight"
                  aria-label={`Remove filter: ${f.facet === "q" ? "search " : ""}${f.label}`}
                >
                  {f.label}
                  <X size={13} aria-hidden="true" />
                </button>
              ))}
              <button type="button" onClick={clearAll} className="link-u ml-1 text-[0.88rem] font-medium text-link">
                Clear all
              </button>
            </div>
          ) : null}

          {/* Result count, announced politely to screen readers */}
          <p id={resultsId} role="status" aria-live="polite" className="label mt-6 border-t border-line-soft pt-3 text-ink-2">
            {results.length === 0
              ? "No projects match."
              : filtered
                ? `Showing ${results.length} of ${plural(items.length)}`
                : `${plural(items.length)}`}
            {searching && results.length > 0 && query.sort === "featured" ? " · best match first" : ""}
          </p>

          {/* Results */}
          <h2 className="sr-only">Projects</h2>
          {results.length > 0 ? (
            <ul aria-labelledby={resultsId} className="mt-5 grid gap-6 md:grid-cols-2 3xl:grid-cols-3">
              <AnimatePresence initial={false} mode="popLayout">
                {results.map((item) => (
                  <motion.li
                    key={item.slug}
                    layout="position"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <ProjectCard project={item} />
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          ) : (
            <div className="mt-5 rounded-2xl border-2 border-dashed border-line bg-paper p-8 md:p-12" data-testid="no-results">
              <p className="label text-link">0 results</p>
              <h3 className="h-card mt-3 max-w-[28ch]">
                {searching ? <>Nothing matches &ldquo;{query.q.trim()}&rdquo;{facetCount > 0 ? " with those filters" : ""}.</> : "No project has all of those filters."}
              </h3>
              <p className="mt-3 max-w-[56ch] text-ink-2">
                Try fewer or shorter words, search for a board or language (for example ESP32 or Python), or remove a filter.
                Every search term has to match, so each extra word narrows the list.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                {searching ? (
                  <button type="button" className="btn btn-ghost" onClick={() => setQuery((q) => ({ ...q, q: "" }))}>
                    Clear search
                  </button>
                ) : null}
                <button type="button" className="btn btn-solid" onClick={clearAll}>
                  Reset search and filters
                </button>
              </div>
              <p className="label mt-8 text-ink-3">Try one of these</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => (
                  <li key={s}>
                    <button
                      type="button"
                      className="chip !px-3.5 !py-1.5 !text-[0.85rem] hover:!bg-link hover:!text-white"
                      onClick={() => setQuery({ ...EMPTY_QUERY, q: s, sort: query.sort })}
                    >
                      {s}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* ---- Filter drawer (mobile / tablet) ---- */}
      <dialog
        ref={dialogRef}
        aria-label="Filter projects"
        onClose={() => {
          document.body.style.overflow = "";
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) closeFilters();
        }}
        className="m-0 ml-auto h-dvh max-h-none w-[min(24rem,100%)] max-w-none bg-paper p-0 text-ink backdrop:bg-ink/50 lg:hidden"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-line-soft px-5 py-4">
            <h2 className="h-card">Filters</h2>
            <button type="button" onClick={closeFilters} className="grid size-10 place-items-center rounded-lg hover:bg-paper-2" aria-label="Close filters">
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-5">
            <FilterPanel idPrefix={`${uid}-m`} options={options} counts={counts} query={query} onToggle={toggle} />
          </div>
          <div className="flex gap-3 border-t border-line-soft bg-paper-2 px-5 py-4">
            {facetCount > 0 ? (
              <button type="button" className="btn btn-ghost" onClick={clearFacets}>
                Reset
              </button>
            ) : null}
            <button type="button" className="btn btn-solid flex-1 justify-center" onClick={closeFilters}>
              Show {plural(results.length)}
            </button>
          </div>
        </div>
      </dialog>
    </MotionConfig>
  );
}
