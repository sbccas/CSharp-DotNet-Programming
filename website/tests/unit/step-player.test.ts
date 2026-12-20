import { describe, expect, it } from 'vitest';
import {
  actionForKey,
  initialPlayerState,
  intervalFor,
  playerReducer,
  SPEEDS,
  type PlayerAction,
  type PlayerState,
} from '../../src/lib/step-player';

const run = (s: PlayerState, ...actions: PlayerAction[]) => actions.reduce(playerReducer, s);
const s5 = () => initialPlayerState(5);

describe('StepPlayer reducer', () => {
  it('starts at the first step, paused', () => {
    expect(s5()).toEqual({ index: 0, count: 5, playing: false, speed: 1 });
  });
  it('next and prev move one step and stay inside the trace', () => {
    expect(run(s5(), { type: 'next' }).index).toBe(1);
    expect(run(s5(), { type: 'prev' }).index).toBe(0);
    expect(run(s5(), { type: 'last' }, { type: 'next' }).index).toBe(4);
  });
  it('goto clamps and truncates', () => {
    expect(run(s5(), { type: 'goto', index: 3 }).index).toBe(3);
    expect(run(s5(), { type: 'goto', index: 99 }).index).toBe(4);
    expect(run(s5(), { type: 'goto', index: -2 }).index).toBe(0);
    expect(run(s5(), { type: 'goto', index: 2.7 }).index).toBe(2);
  });
  it('manual navigation pauses auto-play', () => {
    for (const a of [{ type: 'next' }, { type: 'prev' }, { type: 'first' }, { type: 'last' }, { type: 'goto', index: 2 }] as PlayerAction[])
      expect(run(s5(), { type: 'play' }, a).playing).toBe(false);
  });
  it('tick advances only while playing and stops on the last step', () => {
    expect(run(s5(), { type: 'tick' }).index).toBe(0);
    const s = run(s5(), { type: 'play' }, { type: 'tick' }, { type: 'tick' }, { type: 'tick' });
    expect(s).toMatchObject({ index: 3, playing: true });
    const end = run(s, { type: 'tick' });
    expect(end).toMatchObject({ index: 4, playing: false });
    expect(run(end, { type: 'tick' }).index).toBe(4);
  });
  it('play from the last step starts again from the first', () => {
    expect(run(s5(), { type: 'last' }, { type: 'play' })).toMatchObject({ index: 0, playing: true });
  });
  it('toggle switches between play and pause; restart pauses at step 1', () => {
    expect(run(s5(), { type: 'toggle' }).playing).toBe(true);
    expect(run(s5(), { type: 'toggle' }, { type: 'toggle' }).playing).toBe(false);
    expect(run(s5(), { type: 'goto', index: 3 }, { type: 'play' }, { type: 'restart' })).toMatchObject({ index: 0, playing: false });
  });
  it('cannot play a trace with fewer than two steps', () => {
    expect(run(initialPlayerState(1), { type: 'play' }).playing).toBe(false);
    expect(run(initialPlayerState(0), { type: 'next' }).index).toBe(0);
  });
  it('speed changes keep position; load resets but keeps speed', () => {
    const s = run(s5(), { type: 'goto', index: 2 }, { type: 'speed', speed: 2 });
    expect(s).toMatchObject({ index: 2, speed: 2 });
    expect(run(s, { type: 'load', count: 8 })).toEqual({ index: 0, count: 8, playing: false, speed: 2 });
  });
  it('is deterministic: the same actions always give the same state', () => {
    const actions: PlayerAction[] = [{ type: 'play' }, { type: 'tick' }, { type: 'speed', speed: 1.5 }, { type: 'tick' }, { type: 'prev' }];
    expect(run(s5(), ...actions)).toEqual(run(s5(), ...actions));
  });
});

describe('StepPlayer keyboard and timing', () => {
  it('maps the documented keys', () => {
    expect(actionForKey('ArrowRight')).toEqual({ type: 'next' });
    expect(actionForKey('ArrowLeft')).toEqual({ type: 'prev' });
    expect(actionForKey('Home')).toEqual({ type: 'first' });
    expect(actionForKey('End')).toEqual({ type: 'last' });
    expect(actionForKey('k')).toEqual({ type: 'toggle' });
    expect(actionForKey('R')).toEqual({ type: 'restart' });
    expect(actionForKey('x')).toBeNull();
  });
  it('faster speeds give shorter intervals', () => {
    const ms = SPEEDS.map(intervalFor);
    expect(ms).toEqual([...ms].sort((a, b) => b - a));
    expect(intervalFor(1)).toBe(2600);
  });
});
