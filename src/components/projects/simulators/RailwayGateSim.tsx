"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import {
  CONFIG,
  canSendTrain,
  initialGate,
  limitSwitches,
  resetGate,
  sendTrain,
  sensors,
  step,
  trainSpan,
  type Direction,
  type GatePhase,
  type GateSim,
} from "@/lib/sim/gate";

/**
 * An interactive version of the gate sequence in the group report: three track
 * sensors give the direction, the gate closes until the closed limit switch trips,
 * and after the train has left a 5-second timer runs before the gate reopens until
 * the open limit switch trips. The logic lives in src/lib/sim/gate.ts and is
 * unit-tested. Speeds are demonstration values, not measurements.
 */

const X = (world: number) => 20 + world * 6; // world 0–100 → drawing x

const PHASE_LABEL: Record<GatePhase, string> = {
  open: "Open",
  closing: "Closing",
  closed: "Closed",
  waiting: "Closed — waiting to reopen",
  opening: "Opening",
};

/** Read out by screen readers when the phase changes. */
const ANNOUNCE: Record<GatePhase, string> = {
  open: "Gate open.",
  closing: "Train detected. Gate closing.",
  closed: "Closed limit switch tripped. Gate closed.",
  waiting: "Train has left. Five-second reopen timer running.",
  opening: "Timer finished. Gate opening.",
};

function oledLines(s: GateSim, middle: boolean): [string, string] {
  switch (s.phase) {
    case "open":
      return ["GATE OPEN", "NO TRAIN"];
    case "closing":
      return ["TRAIN DETECTED", "GATE CLOSING"];
    case "closed":
      return ["GATE CLOSED", middle ? "TRAIN PASSING" : "TRAIN NEAR"];
    case "waiting":
      return ["TRAIN HAS LEFT", `REOPEN IN ${Math.ceil(s.timerMs / 1000)} S`];
    case "opening":
      return ["GATE OPENING", ""];
  }
}

function usePrefersReducedMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduce(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduce;
}

function Boom({ px, py, dir, gate }: { px: number; py: number; dir: 1 | -1; gate: number }) {
  const len = 76;
  return (
    <g transform={`rotate(${-90 * (1 - gate)} ${px} ${py})`}>
      <line x1={px} y1={py} x2={px + dir * len} y2={py} stroke="#1a1c20" strokeWidth="7" strokeLinecap="round" />
      <line x1={px + dir * 8} y1={py} x2={px + dir * (len - 4)} y2={py} stroke="#ffffff" strokeWidth="4" strokeDasharray="9 9" />
    </g>
  );
}

function Lamp({ x, y, on }: { x: number; y: number; on: boolean }) {
  return (
    <g>
      <rect x={x - 3} y={y} width="6" height="26" fill="#1a1c20" />
      <circle cx={x} cy={y - 3} r="8" fill={on ? "#dc3b3b" : "#e6b9b9"} stroke="#1a1c20" strokeWidth="2" />
      {on ? <circle cx={x} cy={y - 3} r="13" fill="#dc3b3b" opacity="0.25" /> : null}
    </g>
  );
}

export function RailwayGateSim() {
  const [sim, setSim] = useState<GateSim>(initialGate);
  const reduce = usePrefersReducedMotion();
  const active = sim.train !== null || sim.phase !== "open";

  useEffect(() => {
    if (!active) return;
    let last = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      const dt = Math.min(now - last, 100);
      last = now;
      setSim((s) => step(s, dt));
    }, 33);
    return () => clearInterval(id);
  }, [active]);

  const announce = ANNOUNCE[sim.phase];
  const sens = sensors(sim);
  const limits = limitSwitches(sim);
  const [line1, line2] = oledLines(sim, sens.middle);
  const send = (d: Direction) => setSim((s) => sendTrain(s, d));
  const ready = canSendTrain(sim);
  const warning = sim.phase !== "open";
  const flashOn = reduce ? true : Math.floor(sim.clock / 380) % 2 === 0;
  const span = sim.train ? trainSpan(sim.train) : null;
  const dirText = sim.detected === 1 ? "A → B" : sim.detected === -1 ? "B → A" : "none yet";

  return (
    <div className="card overflow-hidden">
      <noscript>
        <p className="border-b border-line-soft bg-paper-2 px-5 py-3 text-[0.9rem] text-ink-2 sm:px-6">
          This simulator needs JavaScript, so its buttons do nothing right now. The sequence it illustrates is described in the
          sections of this page.
        </p>
      </noscript>
      <div
        className={`border-b border-line-soft px-5 py-4 sm:px-6 ${
          sim.phase === "open" ? "bg-[#e8f6ee]" : sim.phase === "waiting" || sim.phase === "opening" ? "bg-[#fff4e0]" : "bg-[#fde8e8]"
        }`}
      >
        <p className="font-semibold text-ink">Gate: {PHASE_LABEL[sim.phase]}</p>
        <p className="mt-1 text-[0.9rem] text-ink-2">
          {sim.phase === "open" && !sim.train
            ? "Send a train from either side and watch the sensors, the gate and the reopen timer."
            : sim.phase === "waiting"
              ? `The train has left. The gate reopens when the 5 s timer ends: ${(sim.timerMs / 1000).toFixed(1)} s left.`
              : `Direction detected from the first outer sensor to trigger: ${dirText}.`}
        </p>
      </div>

      <svg viewBox="0 0 640 250" className="h-auto w-full bg-paper-2" aria-hidden="true" focusable="false">
        {/* road */}
        <rect x="285" y="0" width="70" height="250" fill="#e4e9f6" />
        <path d="M320 0V250" stroke="#ffffff" strokeWidth="3" strokeDasharray="14 12" />

        {/* sleepers and rails */}
        <g stroke="#8a93a8" strokeWidth="3">
          {Array.from({ length: 40 }, (_, i) => (
            <line key={i} x1={8 + i * 16} y1="136" x2={8 + i * 16} y2="164" />
          ))}
        </g>
        <g stroke="#1a1c20" strokeWidth="3" strokeLinecap="round">
          <line x1="0" y1="141" x2="640" y2="141" />
          <line x1="0" y1="159" x2="640" y2="159" />
        </g>

        {/* sensors */}
        {[
          { w: CONFIG.outer, on: sens.a, label: "A" },
          { w: CONFIG.middle, on: sens.middle, label: "M" },
          { w: 100 - CONFIG.outer, on: sens.b, label: "B" },
        ].map((sn) => (
          <g key={sn.label}>
            <circle cx={X(sn.w)} cy="150" r={sn.on ? 13 : 9} fill={sn.on ? "#4a76ee" : "#ffffff"} stroke="#1a1c20" strokeWidth="2.5" />
            <text x={X(sn.w)} y="238" textAnchor="middle" fontSize="17" fontWeight="600" fill="#1a1c20">
              {sn.label}
            </text>
          </g>
        ))}

        {/* train */}
        {span ? (
          <g>
            {(() => {
              const x1 = X(Math.min(span.head, span.tail));
              const x2 = X(Math.max(span.head, span.tail));
              const right = sim.train!.dir === 1;
              return (
                <>
                  <rect x={x1} y="128" width={x2 - x1} height="44" rx="8" fill="#1a1c20" />
                  {Array.from({ length: 4 }, (_, i) => (
                    <rect key={i} x={x1 + 12 + i * ((x2 - x1 - 24) / 4)} y="136" width={(x2 - x1 - 24) / 4 - 8} height="14" rx="3" fill="#dbe4fb" />
                  ))}
                  <rect x={right ? x2 - 14 : x1} y="128" width="14" height="44" rx="6" fill="#4a76ee" />
                </>
              );
            })()}
          </g>
        ) : null}

        {/* gate booms and warning lamps */}
        <Boom px={279} py={112} dir={1} gate={sim.gate} />
        <Boom px={361} py={190} dir={-1} gate={sim.gate} />
        <circle cx="279" cy="112" r="6" fill="#1a1c20" />
        <circle cx="361" cy="190" r="6" fill="#1a1c20" />
        <Lamp x={262} y={68} on={warning && flashOn} />
        <Lamp x={378} y={214} on={warning && (reduce ? true : !flashOn)} />
      </svg>

      <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="space-y-5">
          <div>
            <p className="label mb-2 text-ink-3">Track sensors</p>
            <ul className="flex flex-wrap gap-2">
              {[
                { name: "A", on: sens.a },
                { name: "Middle", on: sens.middle },
                { name: "B", on: sens.b },
              ].map((x) => (
                <li
                  key={x.name}
                  className={`rounded-full border-2 px-4 py-1.5 text-[0.9rem] font-medium ${
                    x.on ? "border-link bg-link text-white" : "border-line text-ink-2"
                  }`}
                >
                  {x.name} <span className="sr-only">{x.on ? "triggered" : "clear"}</span>
                  <span aria-hidden="true">{x.on ? " ●" : ""}</span>
                </li>
              ))}
            </ul>
          </div>

          <dl className="grid grid-cols-2 gap-3 text-[0.92rem]">
            <div className="rounded-xl bg-paper-2 p-3.5">
              <dt className="label text-ink-3">Direction</dt>
              <dd className="mt-1 text-[1.05rem] font-semibold">{dirText}</dd>
            </div>
            <div className="rounded-xl bg-paper-2 p-3.5">
              <dt className="label text-ink-3">Reopen timer</dt>
              <dd className="mt-1 font-mono text-[1.05rem] font-medium">
                {sim.phase === "waiting" ? `${(sim.timerMs / 1000).toFixed(1)} s` : `${CONFIG.waitMs / 1000}.0 s`}
              </dd>
            </div>
            <div className="rounded-xl bg-paper-2 p-3.5">
              <dt className="label text-ink-3">Closed limit switch</dt>
              <dd className="mt-1 font-semibold">{limits.closed ? "Tripped" : "Not tripped"}</dd>
            </div>
            <div className="rounded-xl bg-paper-2 p-3.5">
              <dt className="label text-ink-3">Open limit switch</dt>
              <dd className="mt-1 font-semibold">{limits.open ? "Tripped" : "Not tripped"}</dd>
            </div>
          </dl>
        </div>

        <div className="space-y-4">
          <div>
            <p className="label mb-2 text-ink-3">Status display (wording illustrative)</p>
            <div
              className="rounded-xl bg-[#111318] px-4 py-3 font-mono text-[0.95rem] leading-relaxed tracking-wide text-[#e8eefc]"
              aria-hidden="true"
            >
              <div>{line1 || " "}</div>
              <div>{line2 || " "}</div>
            </div>
            <p className="sr-only">
              Status display: {line1} {line2}
            </p>
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            <button type="button" className="btn btn-solid !justify-center" onClick={() => send(1)} disabled={!ready}>
              Send train A <ArrowRight size={16} aria-hidden="true" /> B
            </button>
            <button type="button" className="btn btn-solid !justify-center" onClick={() => send(-1)} disabled={!ready}>
              <ArrowLeft size={16} aria-hidden="true" /> Send train B to A
            </button>
          </div>
          <button type="button" className="btn btn-ghost w-full !justify-center" onClick={() => setSim(resetGate())}>
            <RotateCcw size={15} aria-hidden="true" /> Reset
          </button>
          {!ready ? <p className="text-[0.88rem] text-ink-3">Wait for the gate to finish reopening before sending another train.</p> : null}
        </div>
      </div>

      <p role="status" className="sr-only">
        {announce}
      </p>

      <p className="border-t border-line-soft bg-paper-2 px-5 py-4 text-[0.88rem] text-ink-2 sm:px-6">
        <strong className="text-ink">What this is:</strong> an illustration of the sequence in the group report — the first
        outer sensor to trigger gives the direction, the gate closes until the closed limit switch trips, and the gate reopens
        5 seconds after the train has left. Train and gate speeds are for the demonstration only; they are not measurements
        from the prototype. Manual mode and the relay / contactor / motor stage are not shown.
      </p>
    </div>
  );
}
