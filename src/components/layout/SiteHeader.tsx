"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { navigation, profile } from "@/data/profile";

/** Home-page section ids that light up a nav item while they are on screen. */
const SPY_TO_NAV: Record<string, string> = {
  about: "about",
  skills: "skills",
  featured: "projects",
  capabilities: "capabilities",
  education: "education",
  achievements: "education",
  github: "github",
  contact: "contact",
};

const mobileLinks = [
  { href: "/#about", label: "About" },
  { href: "/#skills", label: "Skills" },
  { href: "/projects", label: "Project library" },
  { href: "/#capabilities", label: "Embedded & IoT" },
  { href: "/#education", label: "Education" },
  { href: "/#achievements", label: "Achievements" },
  { href: "/#github", label: "GitHub" },
  { href: "/#contact", label: "Contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [spy, setSpy] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  // Scroll-spy, home page only.
  useEffect(() => {
    if (pathname !== "/") return;
    const targets = Object.keys(SPY_TO_NAV)
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (targets.length === 0) return;
    // Remember every section currently inside the band, so the highlight clears
    // when none is (back at the hero) instead of sticking on the last one.
    const inBand = new Map<string, number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) inBand.set(e.target.id, e.intersectionRatio);
          else inBand.delete(e.target.id);
        }
        let best: string | null = null;
        let bestRatio = -1;
        for (const [id, ratio] of inBand) {
          if (ratio > bestRatio) {
            best = id;
            bestRatio = ratio;
          }
        }
        setSpy(best ? (SPY_TO_NAV[best] ?? null) : null);
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0, 0.2, 0.5, 1] },
    );
    targets.forEach((t) => io.observe(t));
    return () => {
      io.disconnect();
      setSpy(null);
    };
  }, [pathname]);

  const closeMenu = useCallback(() => {
    // Release the scroll lock right away: the dialog's "close" event fires later, and
    // unlocking after a smooth scroll to the chosen section has started would cut it short.
    document.documentElement.style.overflow = "";
    dialogRef.current?.close();
  }, []);

  const openMenu = () => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    document.documentElement.style.overflow = "hidden";
    setOpen(true);
  };

  // Keep React state, scroll lock and focus in step with the native dialog.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClose = () => {
      document.documentElement.style.overflow = "";
      setOpen(false);
      triggerRef.current?.focus({ preventScroll: true });
    };
    dialog.addEventListener("close", onClose);
    return () => dialog.removeEventListener("close", onClose);
  }, []);

  // Close the menu after any navigation.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog?.open) dialog.close();
  }, [pathname]);

  const isActive = (id: string, href: string) => {
    if (id === "projects") return pathname.startsWith("/projects") || spy === "projects";
    return pathname === "/" && spy === id && href.startsWith("/#");
  };

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-line-soft bg-paper/95 backdrop-blur-[2px]">
      <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between px-5 sm:px-8 lg:px-12">
        <Link
          href="/"
          className="group flex items-center gap-3 text-ink"
          aria-label={`${profile.name} — home`}
        >
          <Logo size={32} />
          <span className="text-[1.15rem] font-semibold leading-none tracking-tight sm:text-[1.3rem]">
            {profile.name}
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {navigation.map((item) => {
              const active = isActive(item.id, item.href);
              const cta = item.id === "contact";
              return (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    aria-current={active ? "true" : undefined}
                    className={
                      cta
                        ? "ml-3 inline-flex items-center rounded-[10px] border-2 border-accent px-4 py-1.5 text-[0.95rem] font-medium text-link transition-colors hover:bg-paper-2 hover:text-ink"
                        : `relative block rounded-md px-3 py-2 text-[0.95rem] font-medium transition-colors hover:text-link ${
                            active ? "text-link" : "text-ink"
                          }`
                    }
                  >
                    {item.label}
                    {cta ? null : (
                      <span
                        className={`absolute inset-x-3 -bottom-px h-0.5 origin-left rounded bg-accent transition-transform duration-300 ${
                          active ? "scale-x-100" : "scale-x-0"
                        }`}
                        aria-hidden="true"
                      />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <button
          ref={triggerRef}
          type="button"
          className="inline-flex size-11 items-center justify-center rounded-lg border border-line text-ink hover:bg-paper-2 lg:hidden"
          aria-label="Open menu"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={openMenu}
        >
          <Menu size={22} aria-hidden="true" />
        </button>
      </div>

      <dialog
        ref={dialogRef}
        aria-label="Site menu"
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-paper p-0 text-ink backdrop:bg-ink/50"
        onClick={(e) => {
          if (e.target === dialogRef.current) closeMenu();
        }}
      >
        <div className="mx-auto flex h-full max-w-[1320px] flex-col px-5 pb-8 sm:px-8">
          <div className="flex h-16 items-center justify-between">
            <span className="text-[1.15rem] font-semibold">{profile.name}</span>
            <button
              type="button"
              className="inline-flex size-11 items-center justify-center rounded-lg border border-line hover:bg-paper-2"
              aria-label="Close menu"
              onClick={closeMenu}
            >
              <X size={22} aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="Mobile" className="mt-4 flex-1 overflow-y-auto">
            <ul className="divide-y divide-line-soft border-y border-line-soft">
              {mobileLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={closeMenu}
                    className="flex min-h-14 items-center py-3 text-[1.2rem] font-medium transition-colors hover:text-link"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <a
            href={`mailto:${profile.email}`}
            className="btn btn-solid mt-6 justify-between"
            onClick={closeMenu}
          >
            {profile.email}
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      </dialog>
    </header>
  );
}
