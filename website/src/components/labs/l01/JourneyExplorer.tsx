/** Module A: compilation and execution visualizer. */
import { useMemo, useState } from 'react';
import { useStepPlayer } from '../../../lib/step-player';
import { examples, JOURNEY_EXAMPLES, sourceLabel, type ExampleId } from '../../../labs/l01/data';
import { ownMethods } from '../../../labs/l01/il';
import { buildJourney, STAGES } from '../../../labs/l01/trace';
import StepPlayerControls from '../../step-player/StepPlayerControls';
import { useL01Criterion } from './progress';
import { CodeView, DetailToggle, EvidenceBadge, IlView, OutputConsole, Panel, Terms } from './shared';
import { gated } from '../../../lib/hydration';

function JourneyExplorer() {
  const [exampleId, setExampleId] = useState<ExampleId>('hello');
  const [advanced, setAdvanced] = useState(false);
  const ex = examples[exampleId];
  const steps = useMemo(() => buildJourney(ex), [ex]);
  const player = useStepPlayer(steps);
  const step = player.step ?? steps[0];
  // Completion criterion: the student reached the final step of a journey (not just opened the page).
  useL01Criterion('compilation:journey-end', steps.length > 1 && player.state.index === steps.length - 1);
  const s = step.state;
  const methods = useMemo(() => ownMethods(ex), [ex]);
  const method = methods.find((m) => m.key === s.method);
  const file = ex.files.find((f) => f.file === s.file) ?? ex.files.find((f) => s.file && f.file.endsWith(s.file)) ?? ex.files[0];
  const stageIndex = STAGES.findIndex((x) => x.id === s.stage);
  const shortKey = (k: string) =>
    k
      .replace(/^.*?([\w<>`]+:[\w.<>`]+)\(.*$/, '$1')
      .replace(/:\.ctor$/, ' constructor')
      .replace(':', '.');

  return (
    <div
      className="space-y-4"
      onKeyDown={player.onKeyDown}
      data-lab-module="compilation"
      data-reduced-motion={player.reducedMotion ? 'true' : 'false'}
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <fieldset>
          <legend className="text-sm font-semibold text-ink">Choose an example program</legend>
          <div className="mt-2 flex flex-wrap gap-2" data-example-picker>
            {JOURNEY_EXAMPLES.map((id) => (
              <label
                key={id}
                className={`cursor-pointer rounded-chip border px-3 py-2 text-sm font-medium has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--focus)] ${
                  id === exampleId ? 'border-primary bg-primary-soft text-primary' : 'border-line bg-surface text-ink hover:bg-surface-2'
                }`}
              >
                <input
                  type="radio"
                  name="journey-example"
                  value={id}
                  checked={id === exampleId}
                  onChange={() => setExampleId(id)}
                  className="sr-only"
                />
                {examples[id].title}
              </label>
            ))}
          </div>
        </fieldset>
        <DetailToggle advanced={advanced} onChange={setAdvanced} />
      </div>
      <p className="text-sm text-muted">
        {sourceLabel(ex)}. {ex.language}, {ex.build.targetFramework}, {ex.build.configuration} build.
      </p>

      <ol className="lab-stages grid grid-cols-2 gap-2 sm:grid-cols-5" aria-label="Stages of the journey" data-stages>
        {STAGES.map((st, i) => {
          const state = i < stageIndex ? 'done' : i === stageIndex ? 'current' : 'todo';
          return (
            <li
              key={st.id}
              data-stage={st.id}
              data-state={state}
              aria-current={state === 'current' ? 'step' : undefined}
              className={`lab-stage rounded-chip border px-2 py-2 text-center text-xs font-medium sm:text-sm ${
                state === 'current'
                  ? 'border-primary bg-primary text-on-primary shadow'
                  : state === 'done'
                    ? 'border-primary/40 bg-primary-soft text-primary'
                    : 'border-line bg-surface text-muted'
              } ${st.phase === 'run-time' ? 'lab-stage--run' : ''}`}
            >
              <span className="block text-[0.6875rem] uppercase tracking-wide">
                {st.phase === 'compile-time' ? 'Compile time' : 'Run time'}
              </span>
              {st.label}
            </li>
          );
        })}
      </ol>

      <StepPlayerControls player={player} label="Compilation journey" />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <section className="rounded-card border border-primary/30 bg-surface p-4" aria-labelledby="journey-step-title" data-step-card>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${s.phase === 'compile-time' ? 'bg-secondary-soft text-secondary' : 'bg-accent-soft text-accent'}`}
              data-phase={s.phase}
            >
              {s.phase === 'compile-time' ? 'Compile time' : 'Run time'}
            </span>
            <EvidenceBadge kind={s.evidence} />
            {s.tier && <span className="rounded-full border border-line px-2.5 py-0.5 text-xs text-muted">JIT tier: {s.tier}</span>}
          </div>
          <h2 id="journey-step-title" className="mt-2 text-xl font-semibold text-ink">
            {step.title}
          </h2>
          <dl className="mt-3 grid gap-x-3 gap-y-1 text-sm sm:grid-cols-[auto_1fr]">
            <dt className="font-medium text-muted">Component</dt>
            <dd className="text-ink">{s.component}</dd>
            <dt className="font-medium text-muted">Input</dt>
            <dd className="break-words text-ink">{s.input}</dd>
            <dt className="font-medium text-muted">Produces</dt>
            <dd className="break-words text-ink">{s.artifact}</dd>
          </dl>
          <p className="mt-3 text-ink">{s.explanation}</p>
          {advanced && (
            <p className="mt-3 rounded-chip bg-surface-2 p-3 text-sm text-ink" data-advanced>
              <strong>Advanced: </strong>
              {s.detail}
            </p>
          )}
          <Terms terms={s.terms} />
        </section>

        <div className="grid min-w-0 grid-cols-1 gap-4">
          <Panel title={`Source: ${file?.file ?? ''}`}>
            {file && (
              <CodeView
                label={`Source code ${file.file}`}
                text={file.text}
                highlight={s.sourceLines}
                reducedMotion={player.reducedMotion}
                maxHeight="16rem"
              />
            )}
          </Panel>
          {method?.method.il && !s.showNative && (
            <Panel title={`CIL of ${shortKey(method.key)} (captured)`}>
              <IlView
                label={`CIL of ${method.key}`}
                il={method.method.il}
                highlight={s.ilOffsets}
                reducedMotion={player.reducedMotion}
                explain={advanced}
                maxHeight="16rem"
              />
            </Panel>
          )}
          {s.showNative && ex.native && (
            <Panel title={`Native x64 code of ${ex.native.method} (captured JIT output)`}>
              <pre
                className="lab-code m-0 max-h-64 overflow-auto rounded-chip border border-line bg-surface-2 p-3 font-mono text-[0.8125rem] leading-6 text-ink"
                tabIndex={0}
                aria-label="Native machine code"
                data-native-listing
              >
                {ex.native.listing}
              </pre>
            </Panel>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Panel title="Methods compiled by the JIT">
          <ol className="space-y-1 font-mono text-sm" data-jitted>
            {s.jitted.length === 0 ? (
              <li className="font-sans text-muted">None yet. Nothing is JIT-compiled before the program runs.</li>
            ) : (
              s.jitted.map((k) => <li key={k}>{shortKey(k)}</li>)
            )}
          </ol>
        </Panel>
        <Panel title="Call stack (simulated)">
          <ol className="space-y-1 font-mono text-sm" data-call-stack>
            {s.callStack.length === 0 ? (
              <li className="font-sans text-muted">Empty: no method is running.</li>
            ) : (
              [...s.callStack].reverse().map((k, i) => (
                <li key={`${k}-${i}`} className={i === 0 ? 'font-semibold text-primary' : ''}>
                  {shortKey(k)}
                  {i === 0 ? ' (running)' : ''}
                </li>
              ))
            )}
          </ol>
        </Panel>
        <Panel title="Output">
          <OutputConsole lines={s.output} pending={s.stage !== 'output'} />
          {s.stage === 'output' && (
            <p className="mt-2 text-xs text-muted">
              Matches the output captured from the real run ({ex.capturedWith.os}, .NET {ex.capturedWith.runtime}).
            </p>
          )}
        </Panel>
      </div>
    </div>
  );
}

export default gated(JourneyExplorer);
