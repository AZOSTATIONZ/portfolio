import { useId } from "react";
import type { ProjectCategory } from "@/types/project";

/**
 * A procedurally generated PCB-style thumbnail. It is seeded from the project's
 * slug, so each project always gets the same unique image, and a new project gets
 * one automatically. The label inside the chip comes from the project's board.
 */

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function rng(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ACCENT: Record<ProjectCategory, { fill: string; text: string }> = {
  "embedded-systems": { fill: "#1a1c20", text: "#ffffff" },
  iot: { fill: "#2f56c9", text: "#ffffff" },
  electronics: { fill: "#0c0cf2", text: "#ffffff" },
  "wireless-communication": { fill: "#4a76ee", text: "#ffffff" },
  "industrial-automation": { fill: "#1f3a8a", text: "#ffffff" },
  "monitoring-control": { fill: "#3b3f47", text: "#ffffff" },
  "software-simulation": { fill: "#dbe4fb", text: "#1a1c20" },
};

const MCU_LABEL: Record<string, string> = {
  ESP32: "ESP32",
  "Arduino Mega 2560": "MEGA",
  "Arduino Uno": "UNO",
  PIC16F877A: "PIC",
  "Raspberry Pi 5": "PI 5",
};

const LANG_LABEL: Record<string, string> = { TypeScript: "TS", Python: "PY", JavaScript: "JS" };

export function glyphLabel(microcontrollers: string[], languages: string[], title: string): string {
  const mcu = microcontrollers[0];
  if (mcu) return MCU_LABEL[mcu] ?? mcu.slice(0, 4).toUpperCase();
  const lang = languages[0];
  if (lang) return LANG_LABEL[lang] ?? lang.slice(0, 3).toUpperCase();
  const initials = title
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  return initials.slice(0, 3);
}

export function ProjectGlyph({
  slug,
  category,
  label,
  className = "",
  anchor = "center",
}: {
  slug: string;
  category: ProjectCategory;
  label: string;
  className?: string;
  /**
   * Which side survives when the box is narrower than the drawing. "end" keeps the
   * chip (right-hand side) and crops the trace starts instead, which reads better
   * in the tall, narrow panel of the featured card.
   */
  anchor?: "center" | "end";
}) {
  const rand = rng(hash(slug));
  // Unique per instance, so the same glyph can appear twice on a page without clashing ids.
  const patternId = `grid${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const accent = ACCENT[category];
  const W = 400;
  const H = 300;

  // Software projects get an application window instead of a circuit board.
  if (category === "software-simulation") {
    const bars = Array.from({ length: 13 }, () => 14 + Math.floor(rand() * 54));
    const lines = [118, 96, 112, 84].map((w) => w + Math.floor(rand() * 14));
    return (
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className={className}
        aria-hidden="true"
        focusable="false"
        preserveAspectRatio={anchor === "end" ? "xMaxYMid slice" : "xMidYMid slice"}
      >
        <defs>
          <pattern id={patternId} width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M20 0H0V20" fill="none" stroke="#4a76ee" strokeOpacity="0.12" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width={W} height={H} fill="#f3f5fb" />
        <rect width={W} height={H} fill={`url(#${patternId})`} />
        <rect x="46" y="48" width="308" height="204" rx="14" fill="#ffffff" stroke="#1a1c20" strokeWidth="2" />
        <path d="M46 84H354" stroke="#1a1c20" strokeOpacity="0.15" strokeWidth="2" />
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={66 + i * 18} cy="66" r="5" fill={i === 0 ? "#4a76ee" : "#dbe4fb"} stroke="#1a1c20" strokeWidth="1.5" />
        ))}
        <rect x="70" y="106" width="104" height="124" rx="10" fill="#f3f5fb" />
        <g fill="#4a76ee">
          {bars.map((h, i) => (
            <rect key={i} x={78 + i * 7.2} y={168 - h / 2} width="4" height={h} rx="2" />
          ))}
        </g>
        <path d="M184 168H206" stroke="#1a1c20" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M200 161l8 7-8 7" fill="none" stroke="#1a1c20" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <g fill="#1a1c20" fillOpacity="0.8">
          {lines.map((w, i) => (
            <rect key={i} x="218" y={114 + i * 22} width={Math.min(w, 118)} height="9" rx="4.5" />
          ))}
        </g>
        <rect x="218" y="214" width="52" height="10" rx="5" fill="#4a76ee" />
        <rect x="278" y="196" width="62" height="36" rx="9" fill={accent.fill} />
        <text x="309" y="220" textAnchor="middle" fontFamily="var(--font-display)" fontWeight={600} fontSize="17" fill={accent.text}>
          {label}
        </text>
      </svg>
    );
  }

  const pins = 6;
  const pitch = 30;
  const top = (H - pins * pitch) / 2;
  const icX = 262;
  const icW = 92;
  const traces = Array.from({ length: pins }, (_, i) => {
    const y = top + pitch / 2 + i * pitch;
    const jog = 7 + Math.floor(rand() * 4); // 7–10 px, so neighbours never touch
    const dir = rand() > 0.5 ? 1 : -1;
    const x1 = 70 + Math.floor(rand() * 60);
    const x2 = x1 + 40 + Math.floor(rand() * 50);
    const hasJog = rand() > 0.18;
    const d = hasJog
      ? `M26 ${y}H${x1}L${x1 + jog} ${y + dir * jog}H${x2}L${x2 + jog} ${y}H${icX - 12}`
      : `M26 ${y}H${icX - 12}`;
    return { y, d };
  });
  const viaIndex = Math.floor(rand() * pins);
  const rightStubs = [0, 2, 4].filter(() => rand() > 0.2);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={className}
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio={anchor === "end" ? "xMaxYMid slice" : "xMidYMid slice"}
    >
      <defs>
        <pattern id={patternId} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" stroke="#4a76ee" strokeOpacity="0.12" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width={W} height={H} fill="#f3f5fb" />
      <rect width={W} height={H} fill={`url(#${patternId})`} />

      <g fill="none" stroke="#1a1c20" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        {traces.map((t, i) => (
          <g key={i}>
            <path d={t.d} stroke={i === viaIndex ? "#4a76ee" : "#1a1c20"} strokeWidth={i === viaIndex ? 2.6 : 1.7} />
            <circle cx={26} cy={t.y} r={5} fill={i === viaIndex ? "#4a76ee" : "#ffffff"} />
          </g>
        ))}
        {rightStubs.map((i) => {
          const y = top + pitch / 2 + i * pitch;
          return (
            <g key={`r${i}`}>
              <path d={`M${icX + icW + 12} ${y}H${W - 34}`} />
              <circle cx={W - 30} cy={y} r={5} fill="#ffffff" />
            </g>
          );
        })}
      </g>

      <g stroke="#1a1c20" strokeWidth="2" strokeLinecap="round">
        {traces.map((t, i) => (
          <line key={`p${i}`} x1={icX - 12} y1={t.y} x2={icX} y2={t.y} />
        ))}
        {rightStubs.map((i) => {
          const y = top + pitch / 2 + i * pitch;
          return <line key={`q${i}`} x1={icX + icW} y1={y} x2={icX + icW + 12} y2={y} />;
        })}
      </g>

      <rect x={icX} y={top} width={icW} height={pins * pitch} rx={10} fill={accent.fill} />
      <circle cx={icX + 12} cy={top + 12} r={3.5} fill={accent.text} opacity="0.85" />
      <text
        x={icX + icW / 2}
        y={top + (pins * pitch) / 2 + 6}
        textAnchor="middle"
        fontFamily="var(--font-display)"
        fontWeight={600}
        fontSize={label.length > 3 ? 20 : 26}
        letterSpacing="1"
        fill={accent.text}
      >
        {label}
      </text>
    </svg>
  );
}
