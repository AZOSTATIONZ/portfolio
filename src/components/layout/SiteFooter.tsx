import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { profile } from "@/data/profile";

const links = [
  { href: "/#about", label: "About" },
  { href: "/projects", label: "Projects" },
  { href: "/#capabilities", label: "Embedded & IoT" },
  { href: "/#education", label: "Education" },
  { href: "/#achievements", label: "Achievements" },
  { href: "/#github", label: "GitHub" },
  { href: "/#contact", label: "Contact" },
];

/** Full-width light footer with centred links, as in the template. */
export function SiteFooter() {
  return (
    <footer className="band relative border-t border-line-soft">
      <div className="mx-auto flex max-w-[1320px] flex-col items-center px-5 py-12 text-center sm:px-8 lg:px-12">
        <nav aria-label="Footer">
          <ul className="flex flex-wrap justify-center gap-x-8 gap-y-3">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-[0.95rem] font-medium text-ink hover:text-link">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p className="mt-6 max-w-[60ch] text-[0.85rem] text-ink-3">
          {profile.roles.join(" · ")} · {profile.location}
        </p>
        <p className="mt-2 text-[0.8rem] text-ink-3">
          © {new Date().getFullYear()} {profile.name}. Project facts are kept in one data file per topic.
        </p>
        <a href="#top" className="mt-5 inline-flex items-center gap-2 text-[0.85rem] font-medium text-link hover:text-highlight">
          Back to top <ArrowUp size={14} aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
}
