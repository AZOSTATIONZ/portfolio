"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import {
  axleEnters,
  axleLeaves,
  initialAxle,
  isOccupied,
  setRoute,
  signals,
  stationReset,
  type AxleState,
  type Route,
} from "@/lib/sim/axle";

/**
 * An interactive version of the interlock rule from the PIC16F877A source header:
 * Timer0 counts axles in, Timer1 counts axles out; equal means clear, different means
 * occupied, and while occupied the points motor is locked and the route switch is
 * ignored. The logic lives in src/lib/sim/axle.ts and is unit-tested.
 */

const TRAIN_AXLES = 4;
const PULSE_GAP = 420; // ms between pulses in the auto-run (demo timing only)

const LED = {
  green: { on: "#22a559", off: "#cfe9da" },
  amber: { on: "#f2a516", off: "#f6e6c4" },
  red: { on: "#dc3b3b", off: "#f2cccc" },
} as const;

function Led({ colour, lit, label }: { colour: keyof typeof LED; lit: boolean; label: string }) {
  return (
    <li className="flex items-center gap-2">
      <span
        aria-hidden="true"
        className="size-4 rounded-full border border-black/15"
        style={{ background: lit ? LED[colour].on : LED[colour].off, boxShadow: lit ? `0 0 10px ${LED[colour].on}` : "none" }}
      />
      <span className="text-[0.92rem]">
        {label} <span className="text-ink-3">{lit ? "on" : "off"}</span>
      </span>
    </li>
  );
}

export function AxleInterlockSim() {
  const [s, setS] = useState<AxleState>(initialAxle);
  const [running, setRunning] = useState(false);
  const [flash, setFlash] = useState<{ in: boolean; out: boolean }>({ in: false, out: false });
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const occupied = isOccupied(s);
  const sig = signals(s);

  function clearTimers() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }
  useEffect(() => clearTimers, []);

  function blink(which: "in" | "out") {
    setFlash((f) => ({ ...f, [which]: true }));
    timers.current.push(setTimeout(() => setFlash((f) => ({ ...f, [which]: false })), 260));
  }
  function enter() {
    setS(axleEnters);
    blink("in");
  }
  function leave() {
    setS(axleLeaves);
    blink("out");
  }
  function reset() {
    clearTimers();
    setRunning(false);
    setFlash({ in: false, out: false });
    setS(stationReset);
  }
  function runTrain() {
    if (running) return;
    setRunning(true);
    let at = 0;
    for (let i = 0; i < TRAIN_AXLES; i++, at += PULSE_GAP) timers.current.push(setTimeout(enter, at));
    at += PULSE_GAP * 2; // the train crosses the section
    for (let i = 0; i < TRAIN_AXLES; i++, at += PULSE_GAP) timers.current.push(setTimeout(leave, at));
    timers.current.push(setTimeout(() => setRunning(false), at));
  }
  function chooseRoute(route: Route) {
    setS((cur) => setRoute(cur, route));
  }

  const message = occupied
    ? `Section occupied: ${s.entered} axles in, ${s.left} out. Red and amber on. Points motor locked on ${s.points}.`
    : `Section clear. Green on. Points follow the route switch and are on ${s.points}.`;

  // Drawing geometry (decorative; every value is repeated in text beside it)
  const branchActive = s.points === "branch";

  return (
    <div className="card overflow-hidden">
      <noscript>
        <p className="border-b border-line-soft bg-paper-2 px-5 py-3 text-[0.9rem] text-ink-2 sm:px-6">
          This simulator needs JavaScript, so its buttons do nothing right now. The rule it illustrates is described in the
          sections of this page.
        </p>
      </noscript>
      <div className={`border-b border-line-soft px-5 py-4 sm:px-6 ${occupied ? "bg-[#fff4e0]" : "bg-[#e8f6ee]"}`}>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-semibold text-ink">
          <span
            aria-hidden="true"
            className="size-3 rounded-full"
            style={{ background: occupied ? LED.red.on : LED.green.on }}
          />
          {occupied ? "Section occupied — points locked" : "Section clear — points follow the route switch"}
        </p>
        <p className="mt-1 text-[0.9rem] text-ink-2">
          {occupied
            ? "The counts differ, so the motor inputs are forced low and the route switch is ignored."
            : "Both counters match. Move the route switch and the points follow."}
        </p>
      </div>

      <svg viewBox="0 0 640 210" className="h-auto w-full bg-paper-2" aria-hidden="true" focusable="false">
        {/* the track section between the two axle sensors */}
        <rect x="130" y="70" width="200" height="80" rx="10" fill={occupied ? "#fbe3b4" : "#cfe9da"} opacity="0.85" />
        <text x="230" y="62" textAnchor="middle" fontSize="15" fontWeight="600" fill="#3b3f47">
          Track section
        </text>

        {/* rails */}
        <g fill="none" stroke="#1a1c20" strokeWidth="3" strokeLinecap="round">
          <path d="M20 110H440" />
          <path d="M440 110H620" stroke={branchActive ? "#b9c3dc" : "#1a1c20"} />
          <path d="M440 110C490 110 510 168 560 168H620" stroke={branchActive ? "#1a1c20" : "#b9c3dc"} />
        </g>
        {/* the route actually set: thicker blue overlay */}
        <path
          d={branchActive ? "M440 110C490 110 510 168 560 168H620" : "M440 110H620"}
          fill="none"
          stroke="#4a76ee"
          strokeWidth="6"
          strokeLinecap="round"
          opacity="0.55"
        />
        <text x="626" y={branchActive ? 173 : 115} fontSize="14" fontWeight="600" fill="#2f56c9" textAnchor="end" dy="-12">
          {branchActive ? "points: branch" : "points: main"}
        </text>

        {/* axle sensors */}
        {[
          { x: 130, label: "IN", on: flash.in },
          { x: 330, label: "OUT", on: flash.out },
        ].map((sensor) => (
          <g key={sensor.label}>
            <circle cx={sensor.x} cy="110" r={sensor.on ? 17 : 12} fill={sensor.on ? "#4a76ee" : "#ffffff"} stroke="#1a1c20" strokeWidth="2.5" />
            <text x={sensor.x} y="148" textAnchor="middle" fontSize="15" fontWeight="600" fill="#1a1c20">
              {sensor.label}
            </text>
          </g>
        ))}

        {/* points motor */}
        <g transform="translate(440 110)">
          <rect x="-22" y="-62" width="44" height="30" rx="7" fill={sig.motorLocked ? "#dc3b3b" : "#1a1c20"} />
          <text x="0" y="-42" textAnchor="middle" fontSize="14" fontWeight="600" fill="#ffffff">
            {sig.motorLocked ? "LOCK" : "M"}
          </text>
          <path d="M0 -32V-4" stroke="#1a1c20" strokeWidth="2" strokeDasharray="3 3" />
        </g>
      </svg>

      <div className="grid gap-6 p-5 sm:p-6 md:grid-cols-[1.1fr_1fr]">
        <div className="space-y-5">
          <dl className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-paper-2 p-4">
              <dt className="label text-ink-3">Timer0 · axles in</dt>
              <dd className="mt-1 font-mono text-[2rem] font-medium leading-none text-ink" aria-live="off">
                {String(s.entered).padStart(3, "0")}
              </dd>
            </div>
            <div className="rounded-xl bg-paper-2 p-4">
              <dt className="label text-ink-3">Timer1 · axles out</dt>
              <dd className="mt-1 font-mono text-[2rem] font-medium leading-none text-ink">{String(s.left).padStart(3, "0")}</dd>
            </div>
          </dl>
          <ul className="grid gap-2" aria-label="Signal lamps">
            <Led colour="green" lit={sig.green} label="Green — section clear" />
            <Led colour="amber" lit={sig.amber} label="Amber — points locked" />
            <Led colour="red" lit={sig.red} label="Red — section occupied" />
          </ul>
          <p className="text-[0.95rem] text-ink-2">
            Points motor:{" "}
            <strong className="text-ink">
              {sig.motorLocked ? `locked on ${s.points} (L293D inputs forced low)` : `following the route switch — set to ${s.points}`}
            </strong>
          </p>
        </div>

        <div className="space-y-4">
          <div className="grid gap-2 sm:grid-cols-2">
            <button type="button" className="btn btn-ghost !justify-center" onClick={enter} disabled={running}>
              Axle enters
            </button>
            <button type="button" className="btn btn-ghost !justify-center" onClick={leave} disabled={running}>
              Axle leaves
            </button>
          </div>
          <button type="button" className="btn btn-solid w-full !justify-center" onClick={runTrain} disabled={running}>
            {running ? "Train running…" : `Run a ${TRAIN_AXLES}-axle train`}
          </button>

          <fieldset>
            <legend className="label mb-2 text-ink-3">Route switch</legend>
            <div className="grid grid-cols-2 gap-2">
              {(["main", "branch"] as const).map((r) => (
                <label
                  key={r}
                  className={`flex cursor-pointer items-center justify-center rounded-full border-2 px-4 py-2 text-[0.92rem] font-medium focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-link ${
                    s.route === r ? "border-link bg-link text-white" : "border-accent text-link hover:bg-paper-2"
                  }`}
                >
                  <input
                    type="radio"
                    name="route-switch"
                    value={r}
                    checked={s.route === r}
                    onChange={() => chooseRoute(r)}
                    className="sr-only"
                  />
                  {r === "main" ? "Main" : "Branch"}
                </label>
              ))}
            </div>
          </fieldset>

          <button type="button" className="btn btn-ghost w-full !justify-center" onClick={reset}>
            <RotateCcw size={15} aria-hidden="true" /> Station-master reset
          </button>
        </div>
      </div>

      <p role="status" className="sr-only">
        {message}
      </p>

      <p className="border-t border-line-soft bg-paper-2 px-5 py-4 text-[0.88rem] text-ink-2 sm:px-6">
        <strong className="text-ink">Try it:</strong> press <em>Axle enters</em> four times and <em>Axle leaves</em> only three
        times — the section stays locked, which is why the station-master reset exists. <strong className="text-ink">What this is:</strong>{" "}
        an illustration of the rule documented in the project&apos;s source header (equal counts = clear, different = occupied,
        route switch ignored while occupied). The timing of the automatic train is for the demonstration only. It is not
        a recording of the hardware or of the Proteus simulation.
      </p>
    </div>
  );
}
