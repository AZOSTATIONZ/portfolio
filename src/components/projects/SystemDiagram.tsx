import type { Architecture, ArchitectureLink, ArchitectureNode, NodeTone } from "@/types/project";

/**
 * Draws a project's `architecture` data as a block diagram: columns left to right,
 * orthogonal connectors, labelled links, dashed = planned. Below the `lg` breakpoint
 * (where the drawing would be too small to read) the same data is shown as a list,
 * which is also what screen readers get.
 */

const NW = 164; // node width
const GX = 78; // horizontal gap between columns
const GY = 26; // vertical gap between rows
const PAD = 20;
const LINE_PITCH = 10; // spacing between connectors that share one side of a node
const LABEL_CHARS = 16;
const DETAIL_CHARS = 19;
const LABEL_LEADING = 20;
const DETAIL_LEADING = 15;

const TONES: Record<NodeTone, { fill: string; stroke: string; text: string; sub: string; name: string }> = {
  mcu: { fill: "#2f56c9", stroke: "#2f56c9", text: "#ffffff", sub: "#dbe4fb", name: "Microcontroller" },
  radio: { fill: "#dbe4fb", stroke: "#4a76ee", text: "#13265e", sub: "#2b3f7a", name: "Radio" },
  io: { fill: "#ffffff", stroke: "#1a1c20", text: "#1a1c20", sub: "#3b3f47", name: "Sensor / I/O" },
  ui: { fill: "#f3f5fb", stroke: "#1a1c20", text: "#1a1c20", sub: "#3b3f47", name: "Interface" },
  power: { fill: "#1a1c20", stroke: "#1a1c20", text: "#ffffff", sub: "#d5d8df", name: "Power / drive" },
  software: { fill: "#eef2fd", stroke: "#4a76ee", text: "#1a1c20", sub: "#3b3f47", name: "Software" },
};

function wrap(text: string, max: number, maxLines: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    if (line && `${line} ${w}`.length > max) {
      lines.push(line);
      line = w;
    } else {
      line = line ? `${line} ${w}` : w;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, maxLines);
}

interface Placed extends ArchitectureNode {
  x: number;
  y: number;
  labelLines: string[];
  detailLines: string[];
}

interface Edge {
  link: ArchitectureLink;
  d: string;
  /** Where the label sits. */
  lx: number;
  ly: number;
}

type Side = "left" | "right" | "top" | "bottom";
const opposite: Record<Side, Side> = { left: "right", right: "left", top: "bottom", bottom: "top" };

function layout(arch: Architecture) {
  const nodes = arch.nodes.map((n) => ({
    ...n,
    labelLines: wrap(n.label, LABEL_CHARS, 2),
    detailLines: n.detail ? wrap(n.detail, DETAIL_CHARS, 3) : [],
  }));
  // One node height for the whole drawing keeps rows aligned: the tallest node decides.
  const NH = Math.max(
    64,
    ...nodes.map((n) => 16 + n.labelLines.length * LABEL_LEADING + (n.detailLines.length ? 7 + n.detailLines.length * DETAIL_LEADING : 0) + 12),
  );

  const maxCol = Math.max(...nodes.map((n) => n.col));
  const maxRow = Math.max(...nodes.map((n) => n.row ?? 0));
  const placed = new Map<string, Placed>(
    nodes.map((n) => [n.id, { ...n, x: PAD + n.col * (NW + GX), y: PAD + (n.row ?? 0) * (NH + GY) }]),
  );
  const width = PAD * 2 + (maxCol + 1) * NW + maxCol * GX;
  const height = PAD * 2 + maxRow * (NH + GY) + NH;

  const sideOf = (a: Placed, b: Placed): Side => {
    if (a.col < b.col) return "right";
    if (a.col > b.col) return "left";
    return (a.row ?? 0) <= (b.row ?? 0) ? "bottom" : "top";
  };

  // Which side of each node every link uses, so parallel links can be spread apart.
  type Slot = { link: ArchitectureLink; end: "from" | "to"; other: Placed };
  const slots = new Map<string, Slot[]>();
  const add = (nodeId: string, side: Side, entry: Slot) => {
    const key = `${nodeId}:${side}`;
    slots.set(key, [...(slots.get(key) ?? []), entry]);
  };
  const valid = arch.links.filter((l) => placed.has(l.from) && placed.has(l.to));
  for (const link of valid) {
    const a = placed.get(link.from)!;
    const b = placed.get(link.to)!;
    const s = sideOf(a, b);
    add(a.id, s, { link, end: "from", other: b });
    add(b.id, opposite[s], { link, end: "to", other: a });
  }

  const anchor = (node: Placed, side: Side, link: ArchitectureLink, end: "from" | "to") => {
    const list = slots.get(`${node.id}:${side}`) ?? [];
    // Order by the other end's position so that lines do not cross.
    const ordered = [...list].sort((p, q) =>
      side === "left" || side === "right"
        ? (p.other.row ?? 0) - (q.other.row ?? 0) || p.other.col - q.other.col
        : p.other.col - q.other.col,
    );
    const i = ordered.findIndex((e) => e.link === link && e.end === end);
    const offset = (i - (ordered.length - 1) / 2) * LINE_PITCH;
    switch (side) {
      case "left":
        return { x: node.x, y: node.y + NH / 2 + offset };
      case "right":
        return { x: node.x + NW, y: node.y + NH / 2 + offset };
      case "top":
        return { x: node.x + NW / 2 + offset, y: node.y };
      case "bottom":
        return { x: node.x + NW / 2 + offset, y: node.y + NH };
    }
  };

  const edges: Edge[] = valid.map((link) => {
    const a = placed.get(link.from)!;
    const b = placed.get(link.to)!;
    const s = sideOf(a, b);
    const p1 = anchor(a, s, link, "from");
    const p2 = anchor(b, opposite[s], link, "to");
    if (s === "top" || s === "bottom") {
      return { link, d: `M${p1.x} ${p1.y}V${p2.y}`, lx: p1.x, ly: (p1.y + p2.y) / 2 };
    }
    if (p1.y === p2.y) {
      return { link, d: `M${p1.x} ${p1.y}H${p2.x}`, lx: (p1.x + p2.x) / 2, ly: p1.y };
    }
    const midX = (p1.x + p2.x) / 2;
    // The label sits on the vertical run, in the gap between two columns.
    return { link, d: `M${p1.x} ${p1.y}H${midX}V${p2.y}H${p2.x}`, lx: midX, ly: (p1.y + p2.y) / 2 };
  });

  return { placed: [...placed.values()], edges, width, height, NH };
}

export function SystemDiagram({ architecture, title }: { architecture: Architecture; title: string }) {
  const { placed, edges, width, height, NH } = layout(architecture);
  const byId = new Map(architecture.nodes.map((n) => [n.id, n]));
  const tonesUsed = [...new Set(architecture.nodes.map((n) => n.tone ?? "io"))];
  const hasPlanned = architecture.links.some((l) => l.planned);
  const markerId = `arrow-${title.replace(/[^a-z0-9]/gi, "").toLowerCase()}`;

  return (
    <figure>
      {/* Drawing, for wide screens */}
      <div className="card hidden overflow-hidden p-3 lg:block" aria-hidden="true">
        <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" focusable="false">
          <defs>
            <marker id={markerId} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
              <path d="M0 0L10 5L0 10z" fill="#1a1c20" />
            </marker>
          </defs>

          {edges.map((e, i) => (
            <path
              key={i}
              d={e.d}
              fill="none"
              stroke="#1a1c20"
              strokeWidth={1.8}
              strokeDasharray={e.link.planned ? "6 5" : undefined}
              markerEnd={`url(#${markerId})`}
              markerStart={e.link.both ? `url(#${markerId})` : undefined}
            />
          ))}

          {placed.map((n) => {
            const t = TONES[n.tone ?? "io"];
            return (
              <g key={n.id}>
                <rect x={n.x} y={n.y} width={NW} height={NH} rx={10} fill={t.fill} stroke={t.stroke} strokeWidth={2} />
                <text
                  x={n.x + 11}
                  y={n.y + 26}
                  fill={t.text}
                  fontFamily="var(--font-display)"
                  fontWeight={600}
                  fontSize={15}
                >
                  {n.labelLines.map((line, i) => (
                    <tspan key={i} x={n.x + 11} dy={i === 0 ? 0 : LABEL_LEADING}>
                      {line}
                    </tspan>
                  ))}
                </text>
                {n.detailLines.map((line, i) => (
                  <text
                    key={i}
                    x={n.x + 11}
                    y={n.y + 26 + (n.labelLines.length - 1) * LABEL_LEADING + 22 + i * DETAIL_LEADING}
                    fill={t.sub}
                    fontFamily="var(--font-mono)"
                    fontSize={11.5}
                  >
                    {line}
                  </text>
                ))}
              </g>
            );
          })}

          {edges.map((e, i) =>
            e.link.label ? (
              <g key={`l${i}`}>
                <rect
                  x={e.lx - (e.link.label.length * 3.6 + 6)}
                  y={e.ly - 10}
                  width={e.link.label.length * 7.2 + 12}
                  height={20}
                  rx={10}
                  fill="#ffffff"
                  stroke="#4a76ee"
                  strokeWidth={1.2}
                />
                <text x={e.lx} y={e.ly + 4} textAnchor="middle" fontFamily="var(--font-mono)" fontSize={11.5} fill="#1a1c20">
                  {e.link.label}
                </text>
              </g>
            ) : null,
          )}
        </svg>
      </div>

      {/* The same information as text: shown on small screens, read out for everyone else */}
      <div className="lg:sr-only">
        <h3 className="label mb-3 text-ink-3 lg:hidden">Components</h3>
        <ul className="grid gap-2 sm:grid-cols-2 lg:hidden">
          {architecture.nodes.map((n) => (
            <li key={n.id} className="card px-4 py-3">
              <span className="font-medium">{n.label}</span>
              {n.detail ? <span className="block text-[0.88rem] text-ink-3">{n.detail}</span> : null}
            </li>
          ))}
        </ul>
        <h3 className="label mb-3 mt-6 text-ink-3 lg:mt-0">Connections</h3>
        <ul className="space-y-1.5 text-[0.95rem]">
          {architecture.links.map((l, i) => (
            <li key={i}>
              {byId.get(l.from)?.label} <span aria-hidden="true">{l.both ? "⇄" : "→"}</span>
              <span className="sr-only">{l.both ? " connects in both directions to " : " connects to "}</span>{" "}
              {byId.get(l.to)?.label}
              {l.label ? <span className="text-ink-3"> ({l.label})</span> : null}
              {l.planned ? <span className="text-link"> — planned, not yet built</span> : null}
            </li>
          ))}
        </ul>
      </div>

      <figcaption className="mt-4 flex flex-col gap-3 text-[0.92rem] text-ink-3 lg:flex-row lg:items-start lg:justify-between lg:gap-8">
        {architecture.caption ? <span className="max-w-[70ch]">{architecture.caption}</span> : <span />}
        <ul className="hidden min-w-0 flex-wrap gap-x-4 gap-y-1.5 lg:flex lg:max-w-[24rem] lg:justify-end" aria-hidden="true">
          {tonesUsed.map((tone) => (
            <li key={tone} className="flex items-center gap-1.5 whitespace-nowrap text-[0.78rem] font-medium">
              <span className="inline-block size-3 rounded-[4px] border" style={{ background: TONES[tone].fill, borderColor: TONES[tone].stroke }} />
              {TONES[tone].name}
            </li>
          ))}
          {hasPlanned ? (
            <li className="flex items-center gap-1.5 whitespace-nowrap text-[0.78rem] font-medium">
              <span className="inline-block w-5 border-t-2 border-dashed border-ink" /> Planned
            </li>
          ) : null}
        </ul>
      </figcaption>
    </figure>
  );
}
