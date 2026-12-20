import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import { useId } from 'react';
import { SPEEDS, type Speed, type StepPlayerApi } from '../../lib/step-player';

interface Props<S> {
  player: StepPlayerApi<S>;
  /** Accessible name of the player, e.g. "Compilation journey". */
  label: string;
}

const btnBase =
  'inline-flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-chip border px-3 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50';
const btn = `${btnBase} border-line bg-surface text-ink hover:bg-surface-2`;

/**
 * Presentation-only controls for a StepPlayer: restart, previous, play/pause,
 * next, step selection, speed and a progress bar, plus a polite live region
 * that announces each step. All behaviour lives in the reducer.
 */
export default function StepPlayerControls<S>({ player, label }: Props<S>) {
  const { state, steps, step, dispatch } = player;
  const id = useId();
  const last = Math.max(0, state.count - 1);
  const pct = state.count > 1 ? Math.round((state.index / last) * 100) : 100;
  return (
    <div className="step-player rounded-card border border-line bg-surface-2 p-3" data-step-player>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label={`${label} controls`}>
        <button type="button" className={btn} onClick={() => dispatch({ type: 'restart' })} aria-label="Restart" title="Restart (R)">
          <RotateCcw className="size-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          className={btn}
          onClick={() => dispatch({ type: 'prev' })}
          aria-disabled={state.index === 0}
          aria-label="Previous step"
          title="Previous step (Left arrow)"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          className={`${btnBase} min-w-24 border-primary bg-primary text-on-primary hover:bg-primary-strong`}
          onClick={() => dispatch({ type: 'toggle' })}
          disabled={state.count < 2}
          aria-pressed={state.playing}
          title="Play or pause (K)"
          data-play
        >
          {state.playing ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
          {state.playing ? 'Pause' : 'Play'}
        </button>
        <button
          type="button"
          className={btn}
          onClick={() => dispatch({ type: 'next' })}
          aria-disabled={state.index >= last}
          aria-label="Next step"
          title="Next step (Right arrow)"
        >
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
        <label className="ml-auto flex items-center gap-2 text-sm text-muted" htmlFor={`${id}-speed`}>
          Speed
          <select
            id={`${id}-speed`}
            className="h-10 rounded-chip border border-line bg-surface px-2 text-sm text-ink"
            value={state.speed}
            onChange={(e) => dispatch({ type: 'speed', speed: Number(e.target.value) as Speed })}
          >
            {SPEEDS.map((s) => (
              <option key={s} value={s}>
                {s}×
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <label className="sr-only" htmlFor={`${id}-step`}>
          Go to step
        </label>
        <select
          id={`${id}-step`}
          className="h-10 min-w-0 flex-1 rounded-chip border border-line bg-surface px-2 text-sm text-ink"
          value={state.index}
          onChange={(e) => dispatch({ type: 'goto', index: Number(e.target.value) })}
          data-step-select
        >
          {steps.map((s, i) => (
            <option key={s.id} value={i}>
              {i + 1}. {s.title}
            </option>
          ))}
        </select>
        <span className="font-mono text-sm text-muted tabular-nums" data-step-counter>
          Step {state.index + 1} of {state.count}
        </span>
      </div>
      <div
        className="mt-3 h-2 overflow-hidden rounded-full bg-surface-3"
        role="progressbar"
        aria-label={`${label} progress`}
        aria-valuemin={1}
        aria-valuemax={Math.max(1, state.count)}
        aria-valuenow={state.index + 1}
        aria-valuetext={`Step ${state.index + 1} of ${state.count}`}
      >
        <div className="step-player__bar h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
      </div>
      <p className="sr-only" aria-live="polite" aria-atomic="true" data-step-announce>
        {step ? `Step ${state.index + 1} of ${state.count}: ${step.announce}` : ''}
      </p>
    </div>
  );
}
