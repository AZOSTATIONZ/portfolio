import type { ReactNode } from "react";

/**
 * Section title in the template's plain style: a small blue kicker, a semibold
 * heading and an optional lead paragraph. `index` and `dark` are accepted for
 * compatibility with older call sites and are ignored.
 */
export function SectionHeading({
  label,
  title,
  id,
  children,
}: {
  index?: string;
  label: string;
  title: ReactNode;
  id?: string;
  dark?: boolean;
  children?: ReactNode;
}) {
  return (
    <header className="mb-8 md:mb-10">
      <p className="label text-link">{label}</p>
      <h2 id={id} className="h-section mt-1.5 max-w-[26ch]">
        {title}
      </h2>
      {children ? <div className="lede mt-3 max-w-[62ch]">{children}</div> : null}
    </header>
  );
}
