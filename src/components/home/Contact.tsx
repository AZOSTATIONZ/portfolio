import { ExternalLink, Mail, MapPin } from "lucide-react";
import { CopyEmail } from "./CopyEmail";
import { profile } from "@/data/profile";

/**
 * No contact form on purpose: a form needs a backend and a place to deliver
 * messages, and a form that goes nowhere is worse than none. Email and GitHub
 * are real, working links. (A phone number is deliberately not published.)
 *
 * The layout follows the template's centred "Get in touch" block.
 */
export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="band py-16 md:py-24">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <div className="card mx-auto max-w-3xl px-6 py-10 text-center md:px-12 md:py-14">
          <p className="label text-link">Contact</p>
          <h2 id="contact-title" className="h-section mx-auto mt-1.5 max-w-[22ch]">
            Let&rsquo;s talk about what you&rsquo;re building.
          </h2>
          <p className="lede mx-auto mt-3 max-w-[52ch]">
            A question about a project, a collaboration, or an opportunity in embedded systems or IoT &mdash; email is the quickest
            way to reach me.
          </p>

          <a
            href={`mailto:${profile.email}`}
            className="link-u mt-8 inline-block text-[clamp(0.95rem,4.6vw,1.9rem)] font-semibold leading-tight text-link [overflow-wrap:anywhere]"
          >
            {profile.email}
          </a>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <a href={`mailto:${profile.email}`} className="btn btn-solid">
              <Mail size={16} aria-hidden="true" /> Send an email
            </a>
            <CopyEmail email={profile.email} />
          </div>

          <dl className="mt-10 grid gap-6 border-t border-line-soft pt-8 text-center sm:grid-cols-2">
            <div>
              <dt className="label flex items-center justify-center gap-2 text-ink-3">
                <MapPin size={14} aria-hidden="true" /> Based in
              </dt>
              <dd className="mt-1">{profile.location}</dd>
            </div>
            <div>
              <dt className="label text-ink-3">GitHub</dt>
              <dd className="mt-1">
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-u inline-flex items-center gap-1.5 text-link"
                >
                  github.com/{profile.githubUser} <ExternalLink size={14} aria-hidden="true" />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
