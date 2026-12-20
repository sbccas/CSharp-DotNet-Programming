/**
 * StepPlayer contract shared by every interactive lab (see docs/STEPPLAYER.md).
 *
 * A lab turns its input into a trace with a pure, deterministic function
 * (`buildTrace(input) => Step<S>[]`). The StepPlayer only moves an index through
 * that array; it never knows what a step means.
 */
export interface Step<S> {
  /** Stable id, unique within the trace (used for keys and tests). */
  id: string;
  /** Short title shown in the step list, e.g. "JIT compiles Main". */
  title: string;
  /** Sentence announced to screen readers when the step becomes current. */
  announce: string;
  /** Everything the lab's views need to draw this step. */
  state: S;
}

export const SPEEDS = [0.5, 1, 1.5, 2] as const;
export type Speed = (typeof SPEEDS)[number];

/** Time a step stays on screen during auto-play at speed 1. */
export const BASE_INTERVAL_MS = 2600;

export function intervalFor(speed: Speed): number {
  return Math.round(BASE_INTERVAL_MS / speed);
}
