import Link from "next/link";
import { ArrowRight, GitBranch, Mail } from "lucide-react";
import { ProfileAvatar } from "./ProfileAvatar";
import { profile } from "@/data/profile";

/**
 * Hero in the free-to-engineer template's layout: text on the left and a circular
 * portrait on the right at wide widths; portrait above centred text below that.
 */
export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="mx-auto max-w-[1320px] px-5 py-12 sm:px-8 md:py-20 lg:px-12 xl:py-28">
      <div className="flex flex-col-reverse items-center gap-10 text-center xl:flex-row xl:justify-between xl:gap-16 xl:text-left">
        <div className="xl:flex-[5]">
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 xl:justify-start">
            <h1 id="hero-title" className="display-xl">
              {profile.name}
            </h1>
            <div className="flex items-center gap-1">
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="grid size-10 place-items-center rounded-full text-ink hover:bg-paper-2 hover:text-link"
              >
                <GitBranch size={22} aria-hidden="true" />
                <span className="sr-only">GitHub profile (opens in a new tab)</span>
              </a>
              <a
                href={`mailto:${profile.email}`}
                className="grid size-10 place-items-center rounded-full text-ink hover:bg-paper-2 hover:text-link"
              >
                <Mail size={22} aria-hidden="true" />
                <span className="sr-only">Email {profile.name}</span>
              </a>
            </div>
          </div>

          <ul
            aria-label="Professional roles"
            className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[1.05rem] font-medium text-ink-2 xl:justify-start xl:text-[1.15rem]"
          >
            {profile.roles.map((role, i) => (
              <li key={role} className="flex items-center gap-3">
                {i > 0 ? <span className="text-accent" aria-hidden="true">•</span> : null}
                {role}
              </li>
            ))}
          </ul>

          <p className="lede mx-auto mt-5 max-w-[56ch] xl:mx-0">{profile.intro}</p>

          <div className="mt-8 flex flex-wrap justify-center gap-3 xl:justify-start">
            <Link href="/projects" className="btn btn-solid">
              Projects <ArrowRight size={16} className="arrow" aria-hidden="true" />
            </Link>
            <Link href="/#skills" className="btn btn-ghost">
              Skills
            </Link>
            <Link href="/#contact" className="btn btn-ghost">
              Contact me
            </Link>
          </div>
        </div>

        <div className="flex w-full justify-center xl:flex-[3] xl:justify-end">
          <ProfileAvatar className="w-[min(78vw,300px)] md:w-[340px] xl:w-[400px]" />
        </div>
      </div>
    </section>
  );
}
