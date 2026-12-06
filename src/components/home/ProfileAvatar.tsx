import Image from "next/image";
import { profile, profilePhoto } from "@/data/profile";

/**
 * The template's circular portrait. With a photo configured (see `profilePhoto` in
 * src/data/profile.ts) it shows the photo; otherwise it draws an original
 * circuit-board monogram: a chip with traces routed out to pads. Pure SVG + CSS, so
 * it is server-rendered and honours prefers-reduced-motion.
 */
const HALF = 62; // half the chip body
const STUB = 11; // pin length
const PITCH = 22;
const PIN_Y = [-2, -1, 0, 1, 2].map((i) => i * PITCH);
const TURN = 26; // straight run before the 45° bend
const REACH = 150; // distance from the chip centre to the pads
const TARGETS = [-100, -58, 0, 58, 100];

function tracePath(pinY: number, targetY: number): string {
  const startX = -(HALF + STUB);
  const turnX = startX - TURN;
  const dy = targetY - pinY;
  const diagX = turnX - Math.abs(dy);
  if (dy === 0) return `M${startX} ${pinY}H${-REACH}`;
  return `M${startX} ${pinY}H${turnX}L${diagX} ${targetY}H${-REACH}`;
}

export function ProfileAvatar({ className = "" }: { className?: string }) {
  if (profilePhoto) {
    return (
      <div className={`relative aspect-square overflow-hidden rounded-full bg-paper-2 ${className}`}>
        <Image
          src={profilePhoto.src}
          alt={profilePhoto.alt}
          fill
          sizes="(min-width: 1200px) 400px, 300px"
          className="object-cover"
          priority
        />
      </div>
    );
  }

  return (
    <svg
      viewBox="-200 -200 400 400"
      className={`aspect-square rounded-full ${className}`}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <clipPath id="avatar-clip">
          <circle r={200} />
        </clipPath>
      </defs>
      <g clipPath="url(#avatar-clip)">
        <circle r={200} fill="#f3f5fb" />
        {/* Faint rings, like the pads of a test fixture. */}
        <circle r={172} fill="none" stroke="#4a76ee" strokeOpacity={0.14} strokeWidth={1.5} />
        <circle r={128} fill="none" stroke="#4a76ee" strokeOpacity={0.1} strokeWidth={1.5} />

        {/* Traces and pads on all four sides */}
        {[0, 90, 180, 270].map((angle, ai) => (
          <g key={angle} transform={`rotate(${angle})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
            {PIN_Y.map((py, i) => {
              const target = TARGETS[i] ?? 0;
              const hot = i === 2 && angle === 0; // one highlighted net
              const delay = 0.15 + (ai * PIN_Y.length + i + 1) * 0.09;
              return (
                <g key={i}>
                  <path
                    d={tracePath(py, target)}
                    pathLength={1}
                    className="trace"
                    style={{ ["--d" as string]: `${delay.toFixed(2)}s` }}
                    stroke={hot ? "#4a76ee" : "#1a1c20"}
                    strokeWidth={hot ? 3 : 2}
                    opacity={hot ? 1 : 0.78}
                  />
                  <circle
                    cx={-REACH}
                    cy={target}
                    r={5.5}
                    fill={hot ? "#4a76ee" : "#ffffff"}
                    stroke={hot ? "#4a76ee" : "#1a1c20"}
                    strokeWidth={2}
                    className="pad-blink"
                    style={{ ["--d" as string]: `${((ai * 5 + i) * 0.41) % 3}s` }}
                  />
                </g>
              );
            })}
          </g>
        ))}

        {/* Chip body and pins */}
        {[0, 90, 180, 270].map((a) => (
          <g key={a} transform={`rotate(${a})`} stroke="#1a1c20" strokeWidth={2.2} strokeLinecap="round">
            {PIN_Y.map((py) => (
              <line key={py} x1={-HALF - STUB} y1={py} x2={-HALF} y2={py} />
            ))}
          </g>
        ))}
        <rect x={-HALF} y={-HALF} width={HALF * 2} height={HALF * 2} rx={12} fill="#2f56c9" />
        <circle cx={-HALF + 17} cy={-HALF + 17} r={4.5} fill="#ffffff" fillOpacity={0.85} />
        <text
          x={0}
          y={13}
          textAnchor="middle"
          fontFamily="var(--font-display)"
          fontWeight={600}
          fontSize={42}
          letterSpacing={1}
          fill="#ffffff"
        >
          {profile.name
            .split(" ")
            .map((w) => w[0])
            .join("")
            .slice(0, 2)}
        </text>
      </g>
    </svg>
  );
}
