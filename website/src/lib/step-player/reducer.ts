import type { Speed } from './types';

/** Player state: which step is shown and whether auto-play is running. Pure data. */
export interface PlayerState {
  index: number;
  count: number;
  playing: boolean;
  speed: Speed;
}

export type PlayerAction =
  | { type: 'next' }
  | { type: 'prev' }
  | { type: 'first' }
  | { type: 'last' }
  | { type: 'goto'; index: number }
  | { type: 'restart' }
  | { type: 'play' }
  | { type: 'pause' }
  | { type: 'toggle' }
  | { type: 'tick' }
  | { type: 'speed'; speed: Speed }
  | { type: 'load'; count: number };

export function initialPlayerState(count: number, speed: Speed = 1): PlayerState {
  return { index: 0, count: Math.max(0, count), playing: false, speed };
}

const clamp = (i: number, count: number) => Math.min(Math.max(0, i), Math.max(0, count - 1));

/**
 * Pure transition function. Rules:
 * - manual navigation (next, prev, first, last, goto) pauses auto-play;
 * - play from the last step starts again from the first step;
 * - tick (auto-play timer) advances one step and stops playing on the last step;
 * - restart goes to the first step and pauses; load resets for a new trace.
 */
export function playerReducer(s: PlayerState, a: PlayerAction): PlayerState {
  const last = Math.max(0, s.count - 1);
  switch (a.type) {
    case 'next':
      return { ...s, index: clamp(s.index + 1, s.count), playing: false };
    case 'prev':
      return { ...s, index: clamp(s.index - 1, s.count), playing: false };
    case 'first':
      return { ...s, index: 0, playing: false };
    case 'last':
      return { ...s, index: last, playing: false };
    case 'goto':
      return { ...s, index: clamp(Math.trunc(a.index), s.count), playing: false };
    case 'restart':
      return { ...s, index: 0, playing: false };
    case 'play':
      if (s.count < 2) return s;
      return { ...s, index: s.index >= last ? 0 : s.index, playing: true };
    case 'pause':
      return { ...s, playing: false };
    case 'toggle':
      return playerReducer(s, { type: s.playing ? 'pause' : 'play' });
    case 'tick': {
      if (!s.playing) return s;
      const index = clamp(s.index + 1, s.count);
      return { ...s, index, playing: index < last };
    }
    case 'speed':
      return { ...s, speed: a.speed };
    case 'load':
      return initialPlayerState(a.count, s.speed);
    default:
      return s;
  }
}

/** Keyboard shortcuts understood by the player (documented in docs/STEPPLAYER.md). */
export function actionForKey(key: string): PlayerAction | null {
  switch (key) {
    case 'ArrowRight':
      return { type: 'next' };
    case 'ArrowLeft':
      return { type: 'prev' };
    case 'Home':
      return { type: 'first' };
    case 'End':
      return { type: 'last' };
    case 'k':
    case 'K':
      return { type: 'toggle' };
    case 'r':
    case 'R':
      return { type: 'restart' };
    default:
      return null;
  }
}
