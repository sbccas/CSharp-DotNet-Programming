/**
 * Shared simulator view of the labs L02 to L07. One trace (scenario.build(inputs)) drives the step
 * player and every panel: code line, explanation, variables or call stack, objects, output, table and flow.
 * The trace is rebuilt only when the student runs the program with new, validated input values.
 */
import { useEffect, useId, useMemo, useState } from 'react';
import { applyInputs, defaultInputs, parseInput, runKey } from '../../../../scripts/lib/lab-programs.mjs';
import { finishCriterion, predictCriterion } from '../../../labs/exec/completion';
import type { Inputs, Scenario } from '../../../labs/exec/types';
import { recordLabCriterion } from '../../../lib/progress/actions';
import { updateProgress } from '../../../lib/progress/client';
import { useStepPlayer } from '../../../lib/step-player';
import StepPlayerControls from '../../step-player/StepPlayerControls';
import { BitsPanel, HeapPanel } from './HeapPanel';
import { CallStack, CodeCard, ConsoleOutput, FlowDiagram, Panel, StepCard, TracePanelTable, VarTable } from './panels';
import { gated } from '../../../lib/hydration';

/** Note under every picture of variables and objects. */
const MODEL_NOTE =
  'Teaching model: object numbers are labels, not memory addresses. Where .NET really keeps a value is decided by the runtime (CLR and JIT compiler) and may differ from this picture.';

export interface ExecSimulatorProps {
  labId: string;
  marker: string;
  scenario: Scenario;
  /** Every completion criterion of the lab (for "lab complete"). */
  required: string[];
}

function record(labId: string, criterion: string, required: string[]) {
  updateProgress((s, now) => recordLabCriterion(s, labId, criterion, required, now));
}

function ExecSimulator({ labId, marker, scenario, required }: ExecSimulatorProps) {
  const id = useId();
  const [inputs, setInputs] = useState<Inputs>(() => defaultInputs(scenario.spec));
  const [draft, setDraft] = useState<Record<string, string>>(() =>
    Object.fromEntries(scenario.spec.inputs.map((i) => [i.name, String(i.default)])),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const built = useMemo(() => {
    try {
      return { steps: scenario.build(inputs), error: null as string | null };
    } catch (e) {
      return { steps: [], error: e instanceof Error ? e.message : String(e) };
    }
  }, [scenario, inputs]);
  const steps = built.steps;
  const source = useMemo(() => applyInputs(scenario.source, inputs), [scenario, inputs]);
  const player = useStepPlayer(steps);
  const index = player.state.index;
  const step = player.step ?? steps[0];
  const state = step?.state;
  const done = !!state?.done;
  const key = runKey(scenario.slug, inputs);

  // Predict-the-next-step answers, per run and step.
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [choice, setChoice] = useState<number | null>(null);
  const answerKey = step ? `${key}#${step.id}` : '';
  const answered = answers[answerKey];
  useEffect(() => setChoice(null), [answerKey]);

  useEffect(() => {
    if (done && steps.length > 1) record(labId, finishCriterion(scenario.slug), required);
  }, [done, steps.length, labId, scenario.slug, required]);

  const visited = useMemo(() => new Set(steps.slice(0, index + 1).flatMap((s) => (s.state.node ? [s.state.node] : []))), [steps, index]);

  function run(e: React.SyntheticEvent) {
    e.preventDefault();
    const next: Inputs = {};
    const errs: Record<string, string> = {};
    for (const spec of scenario.spec.inputs) {
      const r = parseInput(spec, draft[spec.name] ?? '');
      if (r.ok) next[spec.name] = r.value;
      else errs[spec.name] = r.error;
    }
    setErrors(errs);
    if (Object.keys(errs).length === 0) setInputs(next);
  }

  function resetInputs() {
    const d = defaultInputs(scenario.spec);
    setDraft(Object.fromEntries(Object.entries(d).map(([k, v]) => [k, String(v)])));
    setErrors({});
    setInputs(d);
  }

  function check() {
    if (choice === null || !state?.predict) return;
    setAnswers((a) => ({ ...a, [answerKey]: choice }));
    if (choice === state.predict.answer) record(labId, predictCriterion(scenario.slug), required);
  }

  if (built.error || !state) {
    return (
      <p className="rounded-card border border-danger/40 bg-danger-soft p-3 text-sm text-ink" role="alert" data-exec-error>
        This scenario could not be built: {built.error ?? 'no steps'}.
      </p>
    );
  }

  const useStack = labId === 'L06' || steps.some((s) => s.state.frames.length > 1);
  const bits = steps.some((s) => s.state.bits);
  const main = state.frames[0];
  return (
    <div
      className="space-y-4 [font-variant-ligatures:none]"
      onKeyDown={player.onKeyDown}
      data-exec-lab={marker}
      data-scenario={scenario.slug}
      data-run={key}
      data-reduced-motion={player.reducedMotion ? 'true' : 'false'}
      data-done={done ? 'true' : 'false'}
    >
      <p className="inline-flex flex-wrap items-center gap-2 text-sm text-muted">
        <span
          className="rounded-full border border-secondary/40 bg-secondary-soft px-2.5 py-0.5 text-xs font-semibold text-secondary"
          data-model-badge
        >
          Educational model
        </span>
        Simulated step by step in your browser; not live C# execution.
      </p>

      {scenario.spec.inputs.length > 0 && (
        <form
          className="flex flex-wrap items-end gap-3 rounded-card border border-line bg-surface p-3"
          onSubmit={run}
          noValidate
          data-exec-inputs
        >
          {scenario.spec.inputs.map((spec) => {
            const fid = `${id}-${spec.name}`;
            return (
              <div key={spec.name} className="flex flex-col gap-1">
                <label htmlFor={fid} className="text-sm font-medium text-ink">
                  {spec.label}{' '}
                  {!spec.options && (
                    <span className="font-normal text-muted">
                      ({spec.min} to {spec.max})
                    </span>
                  )}
                </label>
                {spec.options ? (
                  <select
                    id={fid}
                    value={draft[spec.name] ?? ''}
                    onChange={(e) => setDraft((d) => ({ ...d, [spec.name]: e.target.value }))}
                    className="h-10 rounded-chip border border-line bg-surface px-2 font-mono text-ink"
                    data-input={spec.name}
                  >
                    {spec.options.map((o, i) => (
                      <option key={o} value={spec.min + i}>
                        {o}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    id={fid}
                    type="number"
                    inputMode="numeric"
                    min={spec.min}
                    max={spec.max}
                    step={1}
                    value={draft[spec.name] ?? ''}
                    onChange={(e) => setDraft((d) => ({ ...d, [spec.name]: e.target.value }))}
                    aria-invalid={errors[spec.name] ? 'true' : undefined}
                    aria-describedby={errors[spec.name] ? `${fid}-error` : undefined}
                    className="h-10 w-28 rounded-chip border border-line bg-surface px-2 font-mono text-ink"
                    data-input={spec.name}
                  />
                )}
                {errors[spec.name] && (
                  <span id={`${fid}-error`} className="text-xs font-medium text-danger" data-input-error={spec.name}>
                    {errors[spec.name]}
                  </span>
                )}
              </div>
            );
          })}
          <button
            type="submit"
            className="h-10 rounded-chip border border-primary bg-primary px-3 text-sm font-medium text-on-primary hover:bg-primary-strong"
            data-run-inputs
          >
            Run with these values
          </button>
          <button
            type="button"
            className="h-10 rounded-chip border border-line bg-surface px-3 text-sm font-medium text-ink hover:bg-surface-2"
            onClick={resetInputs}
            data-reset-inputs
          >
            Default values
          </button>
          <p className="w-full text-xs text-muted" aria-live="polite" data-input-status>
            {Object.keys(errors).length
              ? 'Check the highlighted value. The program was not changed.'
              : `Running with ${Object.entries(inputs)
                  .map(([k, v]) => `${k} = ${v}`)
                  .join(', ')} (${steps.length} steps).`}
          </p>
        </form>
      )}

      <StepPlayerControls player={player} label={`${scenario.title} execution`} />

      {state.predict && (
        <fieldset className="rounded-card border border-accent/40 bg-accent-soft p-4" data-predict>
          <legend className="px-1 text-sm font-semibold text-accent">Predict before you continue</legend>
          <p className="text-ink">{state.predict.question}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {state.predict.options.map((o, i) => (
              <label
                key={o}
                className={`cursor-pointer rounded-chip border px-3 py-1.5 font-mono text-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--focus)] ${
                  choice === i ? 'border-primary bg-primary-soft text-primary' : 'border-line bg-surface text-ink'
                }`}
              >
                <input
                  type="radio"
                  name={`${id}-predict`}
                  className="sr-only"
                  checked={choice === i}
                  onChange={() => setChoice(i)}
                  data-predict-option={i}
                />
                {o}
              </label>
            ))}
          </div>
          <button
            type="button"
            className="mt-3 h-9 rounded-chip border border-primary bg-primary px-3 text-sm font-medium text-on-primary disabled:opacity-50"
            onClick={check}
            disabled={choice === null}
            data-predict-check
          >
            Check my answer
          </button>
          <p
            aria-live="polite"
            className="mt-2 text-sm"
            data-predict-feedback={answered === undefined ? 'none' : answered === state.predict.answer ? 'correct' : 'wrong'}
          >
            {answered === undefined
              ? ''
              : answered === state.predict.answer
                ? `Correct. ${state.predict.explanation}`
                : `Not quite: you chose ${state.predict.options[answered]}. Try again, or press Next and watch what happens.`}
          </p>
        </fieldset>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <CodeCard source={source} line={state.line} reducedMotion={player.reducedMotion} />
        <div className="min-w-0 space-y-4">
          <StepCard title={step.title} state={state} index={index} count={steps.length} />
          {useStack ? (
            <Panel title="Call stack (conceptual frames)" data-panel="stack">
              <CallStack frames={state.frames} phase={state.phase} />
              <p className="mt-2 text-xs text-muted">
                A frame here is a teaching model: a method&apos;s parameters and local variables while it runs. The real CLR may keep values
                in processor registers, inline small methods and lay out its stack differently.
              </p>
            </Panel>
          ) : (
            <Panel title="Variables (watch)" data-panel="watch">
              <VarTable vars={main?.vars ?? []} caption="Variables of Main" />
              {labId === 'L03' && (
                <p className="mt-2 text-xs text-muted" data-concept-note>
                  {MODEL_NOTE}
                </p>
              )}
            </Panel>
          )}
          {scenario.heapTitle && (
            <Panel title={scenario.heapTitle} data-panel="heap">
              <HeapPanel heap={state.heap ?? []} note={MODEL_NOTE} />
            </Panel>
          )}
          {bits && (
            <Panel title="Binary view" data-panel="bits">
              {state.bits ? (
                <BitsPanel rows={state.bits} />
              ) : (
                <p className="text-sm text-muted">The bits appear at the steps in which they explain the result.</p>
              )}
            </Panel>
          )}
          <Panel title="Console output (simulated)" data-panel="output">
            <ConsoleOutput text={state.output} done={done} endedBy={state.endedBy} />
          </Panel>
        </div>
      </div>

      {done && (
        <div
          className={`rounded-card border p-4 ${state.endedBy ? 'border-danger/40 bg-danger-soft' : 'border-success/40 bg-success-soft'}`}
          role="status"
          data-exec-complete
        >
          <p className={`font-semibold ${state.endedBy ? 'text-danger' : 'text-success'}`}>
            {state.endedBy ? 'The program was stopped by an unhandled exception.' : 'Execution complete.'}
          </p>
          <p className="text-sm text-ink">
            The program ran {steps.length} steps. Change the input values or press Restart (R) to replay it.
          </p>
        </div>
      )}

      {scenario.columns.length > 0 && (
        <div className={`grid grid-cols-1 gap-4 ${scenario.flow ? 'lg:grid-cols-[3fr_2fr]' : ''}`}>
          <Panel title={scenario.tableTitle} data-panel="table" className="self-start">
            <TracePanelTable
              title={scenario.tableTitle}
              columns={scenario.columns}
              rows={state.rows}
              activeRow={state.activeRow}
              reducedMotion={player.reducedMotion}
            />
          </Panel>
          {scenario.flow && (
            <Panel title="Execution flow" data-panel="flow">
              <FlowDiagram nodes={scenario.flow} current={state.node} visited={visited} />
            </Panel>
          )}
        </div>
      )}
    </div>
  );
}

export default gated(ExecSimulator);
