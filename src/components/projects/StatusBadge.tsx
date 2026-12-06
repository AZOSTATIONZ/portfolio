import type { ProjectStatus } from "@/types/project";
import { STATUSES } from "@/data/taxonomy";

const TONE: Record<"verified" | "progress" | "design", string> = {
  verified: "border-[#b9e0c8] bg-[#e8f6ee] text-[#14532d]",
  progress: "border-[#f0d49a] bg-[#fff5dd] text-[#7a4a00]",
  design: "border-[#c9d7fb] bg-[#eef2fd] text-[#1f3fa0]",
};

/** The status is always written out, never conveyed by colour alone. */
export function StatusBadge({ status, className = "" }: { status: ProjectStatus; className?: string }) {
  const s = STATUSES[status];
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[0.78rem] font-medium leading-snug ${TONE[s.tone]} ${className}`}
      title={s.meaning}
    >
      <span className="inline-block size-1.5 rounded-full bg-current" aria-hidden="true" />
      {s.label}
    </span>
  );
}
