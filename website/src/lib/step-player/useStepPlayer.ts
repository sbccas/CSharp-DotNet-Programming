import { useCallback, useEffect, useReducer, useState } from 'react';
import { actionForKey, initialPlayerState, playerReducer, type PlayerAction, type PlayerState } from './reducer';
import { intervalFor, type Speed, type Step } from './types';

/** True when the user asked the system to reduce motion. */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return reduced;
}

export interface StepPlayerApi<S> {
  state: PlayerState;
  step: Step<S> | undefined;
  steps: Step<S>[];
  dispatch: (a: PlayerAction) => void;
  reducedMotion: boolean;
  /** Attach to the lab region so the keyboard shortcuts work while focus is inside it. */
  onKeyDown: (e: React.KeyboardEvent) => void;
}

/**
 * Connects a trace to the pure reducer and runs the auto-play timer.
 * Passing a new `steps` array (for example when the learner picks another
 * example) resets the player to the first step.
 */
export function useStepPlayer<S>(steps: Step<S>[], speed: Speed = 1): StepPlayerApi<S> {
  const [state, dispatch] = useReducer(playerReducer, initialPlayerState(steps.length, speed));
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    dispatch({ type: 'load', count: steps.length });
  }, [steps]);

  useEffect(() => {
    if (!state.playing) return;
    const id = window.setTimeout(() => dispatch({ type: 'tick' }), intervalFor(state.speed));
    return () => window.clearTimeout(id);
  }, [state.playing, state.index, state.speed]);

  const onKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const target = e.target as HTMLElement;
    if (target.closest('input, select, textarea, [contenteditable="true"], [role="tablist"], [role="listbox"]')) return;
    const action = actionForKey(e.key);
    if (!action) return;
    e.preventDefault();
    dispatch(action);
  }, []);

  return { state, step: steps[state.index], steps, dispatch, reducedMotion, onKeyDown };
}
