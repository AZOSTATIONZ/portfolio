/**
 * Sequence of the Arduino Mega railway level-crossing gate controller, as described
 * in the group report and the sketches: three track sensors (an outer sensor on
 * each side and a middle "passing" sensor); the first outer sensor to trigger gives
 * the direction of travel and starts the gate closing; the gate stops when the
 * closed limit switch trips; once the train has left and a 5-second timer has
 * run, the gate reopens until the open limit switch trips.
 *
 * The 5-second timer comes from the report. The gate speed, train speed and train
 * length are made up for the demonstration and are NOT measurements.
 *
 * Only erasable TypeScript and relative imports: Node runs the unit tests directly.
 */

export type GatePhase = "open" | "closing" | "closed" | "waiting" | "opening";
export type Direction = 1 | -1;

/** Track positions are 0–100; a train travelling in `dir` has its head at `p` and tail at `p - length` along that direction. */
export const CONFIG = {
  /** Time for the gate to close, from the open limit switch to the closed one (demo value). */
  closeMs: 1500,
  /** Time for the gate to reopen (demo value). */
  openMs: 1500,
  /** The report's reopen delay after the train has left. */
  waitMs: 5000,
  /** Track units per millisecond (demo value). */
  speed: 0.02,
  length: 22,
  /** Distance of each outer sensor from its end of the track, and of the middle sensor from either end. */
  outer: 14,
  middle: 50,
} as const;

export interface GateSim {
  phase: GatePhase;
  /** 0 = fully open (open limit switch tripped), 1 = fully closed (closed limit switch tripped). */
  gate: number;
  /** Null when no train is on the track. `p` is how far the head has travelled. */
  train: { dir: Direction; p: number } | null;
  /** Direction detected from the first outer sensor to trigger; null until a train arrives. */
  detected: Direction | null;
  /** Milliseconds left on the reopen timer, while waiting. */
  timerMs: number;
  /** Total elapsed time, used only for flashing the warning lights. */
  clock: number;
}

export const initialGate: GateSim = { phase: "open", gate: 0, train: null, detected: null, timerMs: 0, clock: 0 };

export function canSendTrain(s: GateSim): boolean {
  return s.train === null && s.phase === "open";
}

export function sendTrain(s: GateSim, dir: Direction): GateSim {
  if (!canSendTrain(s)) return s;
  return { ...s, train: { dir, p: 0 }, detected: null };
}

export function resetGate(): GateSim {
  return initialGate;
}

/** World x (0–100, left to right) of the head and tail of the train. */
export function trainSpan(train: { dir: Direction; p: number }): { head: number; tail: number } {
  const head = train.dir === 1 ? train.p : 100 - train.p;
  const tail = train.dir === 1 ? train.p - CONFIG.length : 100 - (train.p - CONFIG.length);
  return { head, tail };
}

export interface Sensors {
  a: boolean;
  middle: boolean;
  b: boolean;
}

/** A sensor trips while any part of the train is over it (wheels short the two rails). */
export function sensors(s: GateSim): Sensors {
  if (!s.train) return { a: false, middle: false, b: false };
  const { head, tail } = trainSpan(s.train);
  const lo = Math.min(head, tail);
  const hi = Math.max(head, tail);
  const over = (x: number) => x >= lo && x <= hi;
  return { a: over(CONFIG.outer), middle: over(CONFIG.middle), b: over(100 - CONFIG.outer) };
}

/** Advance the simulation by `dt` milliseconds. Pure: returns a new state. */
export function step(s: GateSim, dt: number): GateSim {
  let { phase, gate, train, detected, timerMs } = s;
  const clock = s.clock + dt;

  if (train) {
    const p = train.p + CONFIG.speed * dt;
    train = { dir: train.dir, p };
    // The first outer sensor to trigger gives the direction and starts the gate closing.
    if (phase === "open" && p >= CONFIG.outer) {
      detected = train.dir;
      phase = "closing";
    }
    if (p >= 100 + CONFIG.length) train = null; // fully off the far end
  }

  if (phase === "closing") {
    gate = Math.min(1, gate + dt / CONFIG.closeMs);
    if (gate >= 1) phase = "closed"; // closed limit switch trips
  }

  // The train has left once its tail is clear of the far outer sensor.
  const trainHasLeft = !train || train.p - CONFIG.length > 100 - CONFIG.outer;
  if (phase === "closed" && trainHasLeft) {
    phase = "waiting";
    timerMs = CONFIG.waitMs;
  }

  if (phase === "waiting") {
    timerMs = Math.max(0, timerMs - dt);
    if (timerMs === 0) phase = "opening";
  }

  if (phase === "opening") {
    gate = Math.max(0, gate - dt / CONFIG.openMs);
    if (gate <= 0) {
      phase = "open"; // open limit switch trips
      if (!train) detected = null;
    }
  }

  return { phase, gate, train, detected, timerMs, clock };
}

export function limitSwitches(s: GateSim): { open: boolean; closed: boolean } {
  return { open: s.gate <= 0, closed: s.gate >= 1 };
}
