/**
 * Logic of the PIC16F877A axle-counter interlock, as described in the project's
 * source header (Railway_Interlock.c): Timer0 counts axles entering a track
 * section, Timer1 counts axles leaving it. Equal counts mean the section is clear;
 * different counts mean it is occupied. When occupied the points motor lines are
 * forced low and the route switch is ignored. A station-master reset zeroes both.
 *
 * Only erasable TypeScript and relative imports: Node runs the unit tests directly.
 */

export type Route = "main" | "branch";

export interface AxleState {
  /** Timer0 on RA4/T0CKI: axles that entered the section. */
  entered: number;
  /** Timer1 on RC0/T1CKI: axles that left the section. */
  left: number;
  /** The route switch (RB4): open = main, closed = branch. */
  route: Route;
  /** Where the points actually are. They only follow the switch while the section is clear. */
  points: Route;
}

export const initialAxle: AxleState = { entered: 0, left: 0, route: "main", points: "main" };

export function isOccupied(s: AxleState): boolean {
  return s.entered !== s.left;
}

/** The points follow the route switch only when the section is clear. */
function settle(s: AxleState): AxleState {
  return isOccupied(s) ? s : { ...s, points: s.route };
}

export function axleEnters(s: AxleState): AxleState {
  return settle({ ...s, entered: s.entered + 1 });
}

export function axleLeaves(s: AxleState): AxleState {
  return settle({ ...s, left: s.left + 1 });
}

export function setRoute(s: AxleState, route: Route): AxleState {
  return settle({ ...s, route });
}

/** The station-master reset on RB0/INT: both counters back to zero. */
export function stationReset(s: AxleState): AxleState {
  return settle({ ...s, entered: 0, left: 0 });
}

export interface Signals {
  green: boolean;
  amber: boolean;
  red: boolean;
  /** True when the L293D inputs are forced low, so the points cannot move. */
  motorLocked: boolean;
}

export function signals(s: AxleState): Signals {
  return isOccupied(s)
    ? { green: false, amber: true, red: true, motorLocked: true }
    : { green: true, amber: false, red: false, motorLocked: false };
}
