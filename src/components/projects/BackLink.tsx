"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

/** Remembered by the explorer so "Back" returns to the same search and filters. */
export const LIBRARY_URL_KEY = "portfolio:library-url";

const FALLBACK = "/projects";

// sessionStorage is read once per render; nothing here needs to subscribe to changes.
const subscribe = () => () => {};

function readSavedUrl(): string {
  try {
    const saved = sessionStorage.getItem(LIBRARY_URL_KEY);
    // Only ever trust a path inside this site.
    if (saved && saved.startsWith("/projects") && !saved.startsWith("//")) return saved;
  } catch {
    /* sessionStorage can be unavailable (private mode); the plain link still works. */
  }
  return FALLBACK;
}

export function BackLink() {
  const href = useSyncExternalStore(subscribe, readSavedUrl, () => FALLBACK);
  return (
    <Link href={href} className="label link-u inline-flex items-center gap-2">
      <ArrowLeft size={15} aria-hidden="true" /> Back to project library
    </Link>
  );
}
