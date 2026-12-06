import { test } from "node:test";
import assert from "node:assert/strict";

import {
  axleEnters,
  axleLeaves,
  initialAxle,
  isOccupied,
  setRoute,
  signals,
  stationReset,
} from "./axle.ts";
import { CONFIG, canSendTrain, initialGate, limitSwitches, sendTrain, sensors, step, trainSpan } from "./gate.ts";
import type { Direction, GateSim } from "./gate.ts";

/* ------------------------- axle-counter interlock ------------------------- */

test("axle interlock: equal counts mean clear — green, and the points follow the route switch", () => {
  let s = initialAxle;
  assert.equal(isOccupied(s), false);
  assert.deepEqual(signals(s), { green: true, amber: false, red: false, motorLocked: false });
  s = setRoute(s, "branch");
  assert.equal(s.points, "branch");
});

test("axle interlock: an axle entering makes the section occupied — red and amber, motor locked", () => {
  const s = axleEnters(initialAxle);
  assert.equal(isOccupied(s), true);
  assert.deepEqual(signals(s), { green: false, amber: true, red: true, motorLocked: true });
});

test("axle interlock: while occupied the route switch is ignored; the points move only once the section clears", () => {
  let s = axleEnters(initialAxle); // occupied, points on main
  s = setRoute(s, "branch");
  assert.equal(s.route, "branch");
  assert.equal(s.points, "main", "points must not move while the section is occupied");
  s = axleLeaves(s); // counts match again
  assert.equal(isOccupied(s), false);
  assert.equal(s.points, "branch", "points follow the switch again once clear");
});

test("axle interlock: a 4-axle train clears only when all 4 axles have left", () => {
  let s = initialAxle;
  for (let i = 0; i < 4; i++) s = axleEnters(s);
  for (let i = 0; i < 3; i++) s = axleLeaves(s);
  assert.equal(isOccupied(s), true);
  s = axleLeaves(s);
  assert.equal(isOccupied(s), false);
  assert.equal(s.entered, 4);
  assert.equal(s.left, 4);
});

test("axle interlock: a missed exit pulse keeps the section locked until the station-master reset", () => {
  let s = initialAxle;
  for (let i = 0; i < 4; i++) s = axleEnters(s);
  for (let i = 0; i < 3; i++) s = axleLeaves(s);
  assert.equal(signals(s).motorLocked, true);
  s = stationReset(s);
  assert.equal(s.entered, 0);
  assert.equal(s.left, 0);
  assert.equal(signals(s).motorLocked, false);
});

/* ------------------------- level-crossing gate ------------------------- */

/** Run the simulation in small steps until `done` or a time limit; returns every state visited. */
function run(start: GateSim, until: (s: GateSim) => boolean, limitMs = 60000, dt = 20): GateSim[] {
  const out = [start];
  let s = start;
  for (let t = 0; t < limitMs && !until(s); t += dt) {
    s = step(s, dt);
    out.push(s);
  }
  return out;
}

test("gate: with no train the gate stays open and nothing happens", () => {
  const states = run(initialGate, () => false, 10000);
  assert.ok(states.every((s) => s.phase === "open" && s.gate === 0));
});

for (const dir of [1, -1] as Direction[]) {
  test(`gate: a train travelling ${dir === 1 ? "A → B" : "B → A"} is detected, and the gate is fully closed before the train reaches the crossing`, () => {
    const start = sendTrain(initialGate, dir);
    assert.ok(start.train);
    const states = run(start, (s) => s.phase === "open" && s.train === null && s.clock > 1000);
    const firstClosing = states.find((s) => s.phase === "closing");
    assert.ok(firstClosing, "the gate must start closing");
    assert.equal(firstClosing.detected, dir, "direction comes from the first outer sensor to trigger");

    // The crossing is at the middle sensor: the gate must be closed by the time the head gets there.
    const atCrossing = states.find((s) => s.train && sensors(s).middle);
    assert.ok(atCrossing, "the train must reach the middle sensor");
    assert.equal(atCrossing.gate, 1, "gate must be fully closed when the train reaches the crossing");
    assert.equal(limitSwitches(atCrossing).closed, true);
  });

  test(`gate: the gate does not reopen until the 5 s timer has run after the ${dir === 1 ? "A → B" : "B → A"} train has left`, () => {
    const states = run(sendTrain(initialGate, dir), (s) => s.phase === "open" && s.train === null && s.clock > 1000);
    const waiting = states.find((s) => s.phase === "waiting");
    assert.ok(waiting, "must enter the waiting phase after the train leaves");
    // The timer starts at 5 s and has already ticked down by at most one step.
    assert.ok(waiting.timerMs <= CONFIG.waitMs && waiting.timerMs >= CONFIG.waitMs - 20, `timer started at ${waiting.timerMs}`);
    assert.equal(waiting.gate, 1, "gate is still closed while waiting");
    const opening = states.find((s) => s.phase === "opening");
    assert.ok(opening);
    const elapsedWaiting = states.filter((s) => s.phase === "waiting").length * 20;
    assert.ok(elapsedWaiting >= CONFIG.waitMs - 40 && elapsedWaiting <= CONFIG.waitMs + 40, `waited ${elapsedWaiting} ms`);
    const last = states[states.length - 1];
    assert.ok(last);
    assert.equal(last.phase, "open");
    assert.equal(last.gate, 0);
    assert.equal(limitSwitches(last).open, true);
  });
}

test("gate: the gate never opens while any part of the train is still on the crossing", () => {
  const states = run(sendTrain(initialGate, 1), (s) => s.phase === "open" && s.train === null && s.clock > 1000);
  for (const s of states) {
    if (s.train && sensors(s).middle) assert.ok(s.gate === 1, "gate must be closed with the train over the middle sensor");
  }
});

test("gate: a second train cannot be sent until the first cycle has finished", () => {
  const s1 = sendTrain(initialGate, 1);
  assert.equal(canSendTrain(s1), false);
  assert.equal(sendTrain(s1, -1), s1, "ignored while a train is on the track");
  const mid = step(s1, 5000);
  assert.equal(canSendTrain(mid), false);
});

test("gate: train span mirrors for the opposite direction", () => {
  const a = trainSpan({ dir: 1, p: 40 });
  const b = trainSpan({ dir: -1, p: 40 });
  assert.equal(a.head, 40);
  assert.equal(b.head, 60);
  assert.equal(a.head - a.tail, CONFIG.length);
  assert.equal(b.tail - b.head, CONFIG.length);
});
