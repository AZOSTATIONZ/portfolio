/** The "TM" monogram: a T drawn as a circuit trace ending in a via, in a rounded tile. */
export function Logo({ size = 34, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <rect x="1" y="1" width="30" height="30" rx="8" fill="#2f56c9" />
      <path d="M8 11h16M16 11v13" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="16" cy="11" r="3" fill="#2f56c9" stroke="#fff" strokeWidth="1.8" />
    </svg>
  );
}
