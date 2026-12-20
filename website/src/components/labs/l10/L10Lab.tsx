/**
 * Lab L10 island: one scenario of the ADO.NET explorer. Every panel draws the same step of one deterministic
 * trace (src/labs/l10/model.ts). No database is contacted and nothing typed by the student is executed.
 */
import { useEffect, useId, useMemo, useState, type ReactNode } from 'react';
import { highlightLine } from '../../../labs/exec/highlight';
import {
  cleanInput,
  L10_REQUIRED,
  LAB_ID,
  LAB_MARKER,
  predictCriterion,
  scenario as findScenario,
  traceCriterion,
  type L10State,
} from '../../../labs/l10/model';
import { recordLabCriterion } from '../../../lib/progress/actions';
import { updateProgress } from '../../../lib/progress/client';
import { useStepPlayer } from '../../../lib/step-player';
import StepPlayerControls from '../../step-player/StepPlayerControls';
import { gated } from '../../../lib/hydration';

const card = 'min-w-0 rounded-card border border-line bg-surface p-4';
const heading = 'text-base font-semibold text-ink';
const cell = 'border border-line px-2 py-1 text-left';
const COLOR: Record<string, string> = {
  keyword: 'text-primary font-semibold',
  type: 'text-secondary',
  string: 'text-success',
  number: 'text-accent',
  comment: 'text-muted italic',
  method: 'font-semibold',
};

const record = (criterion: string) => updateProgress((s, now) => recordLabCriterion(s, LAB_ID, criterion, L10_REQUIRED, now));

function Panel({ name, title, note, children, wide }: { name: string; title: string; note?: string; children: ReactNode; wide?: boolean }) {
  const id = useId();
  return (
    <section className={`${card}${wide ? ' lg:col-span-2' : ''}`} aria-labelledby={id} data-panel={name}>
      <h2 id={id} className={heading}>
        {title}
      </h2>
      {note && <p className="text-xs text-muted">{note}</p>}
      <div className="mt-2">{children}</div>
    </section>
  );
}

function Grid({ label, columns, rows }: { label: string; columns: string[]; rows: { cells: string[]; mark: string; active?: boolean }[] }) {
  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={label}>
      <table className="w-full border-collapse text-sm">
        <caption className="sr-only">{label}</caption>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c} scope="col" className={cell}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className={r.active ? 'bg-primary-soft' : r.mark === 'Deleted' ? 'line-through' : ''} data-row={r.mark || 'row'}>
              {r.cells.map((c, j) => (
                <td key={j} className={`${cell} text-ink tabular-nums`}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
          {!rows.length && (
            <tr>
              <td className={`${cell} text-muted`} colSpan={columns.length}>
                No rows.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function L10Lab({ slug }: { slug: string }) {
  const s = findScenario(slug);
  const id = useId();
  const [choice, setChoice] = useState(s.choices[0]!.id);
  const [draft, setDraft] = useState(String(s.number?.def ?? 0));
  const [value, setValue] = useState(s.number?.def ?? 0);
  const [answer, setAnswer] = useState<number | null>(null);
  const [checked, setChecked] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const input = useMemo(() => cleanInput(s, choice, value), [s, choice, value]);
  const steps = useMemo(() => s.trace(input), [s, input]);
  const code = useMemo(() => s.code(input), [s, input]);
  const player = useStepPlayer(steps);
  const index = Math.min(player.state.index, steps.length - 1);
  const state: L10State = steps[index]!.state;

  useEffect(() => {
    if (index === steps.length - 1 && index > 0) record(traceCriterion(s.slug));
  }, [index, steps, s.slug]);

  return (
    <div
      className="space-y-4"
      onKeyDown={player.onKeyDown}
      data-l10-lab={LAB_MARKER}
      data-scenario={s.slug}
      data-ready={mounted ? 'true' : 'false'}
    >
      <p className="inline-flex flex-wrap items-center gap-2 text-sm text-muted">
        <span className="rounded-full border border-secondary/40 bg-secondary-soft px-2.5 py-0.5 text-xs font-semibold text-secondary">
          Simulated
        </span>
        No database is connected. The data is fictional.
        {s.supplementary && <span data-supplementary>Supplementary practice: not a separate syllabus topic.</span>}
      </p>

      <div className={`${card} flex flex-wrap items-end gap-x-6 gap-y-3`} data-inputs>
        <fieldset>
          <legend className="text-sm font-semibold text-ink">{s.choiceLabel}</legend>
          <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
            {s.choices.map((c) => (
              <label key={c.id} className="flex cursor-pointer items-center gap-2 text-sm text-ink">
                <input type="radio" name={`${id}-choice`} checked={choice === c.id} onChange={() => setChoice(c.id)} data-choice={c.id} />
                {c.label}
              </label>
            ))}
          </div>
        </fieldset>
        {s.number && (
          <label className="text-sm font-semibold text-ink">
            {s.number.label}
            <input
              type="number"
              className="mt-1 block h-9 w-32 rounded-chip border border-line bg-surface px-2 text-sm font-normal text-ink"
              min={s.number.min}
              max={s.number.max}
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                if (e.target.value !== '') setValue(Number(e.target.value));
              }}
              onBlur={() => setDraft(String(input.value))}
              data-number
            />
          </label>
        )}
      </div>

      <StepPlayerControls player={player} label={`${s.short} timeline`} />

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel name="explanation" title="Explanation" wide>
          <p className="text-ink" data-explanation>
            <strong>{steps[index]!.title}.</strong> {state.explanation}
          </p>
        </Panel>

        <Panel name="application" title="Application">
          <p className="text-ink" data-app>
            {state.app}
          </p>
          <p className="mt-2 text-sm">
            Connection:{' '}
            <span
              className={`rounded-full border px-2.5 py-0.5 font-semibold ${
                state.connection === 'Open' ? 'border-success/50 bg-success-soft text-success' : 'border-line bg-surface-2 text-muted'
              }`}
              data-connection
            >
              {state.connection}
            </span>
          </p>
        </Panel>

        <Panel name="objects" title="ADO.NET objects">
          {state.objects.length ? (
            <ul className="grid gap-2 sm:grid-cols-2" data-objects>
              {state.objects.map((o) => (
                <li key={o.name} className="rounded-chip border border-line bg-surface-2 p-2 text-sm">
                  <span className="font-mono font-semibold text-ink">{o.name}</span>
                  <span className="block text-muted">{o.type}</span>
                  <span className="block text-ink">{o.state}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">No objects yet.</p>
          )}
        </Panel>

        <Panel name="sql" title="SQL command" note="Fixed statements written for this lab. They are shown, not executed.">
          <pre className="overflow-auto rounded-chip border border-line bg-surface-2 p-2 text-xs whitespace-pre-wrap" tabIndex={0} data-sql>
            <code>{state.sql || 'No command yet.'}</code>
          </pre>
        </Panel>

        <Panel name="parameters" title="Parameters">
          {state.params.length ? (
            <Grid
              label="Command parameters"
              columns={['Name', 'Type', 'Direction', 'Value']}
              rows={state.params.map((p) => ({ cells: [p.name, p.type, p.direction, p.value], mark: '' }))}
            />
          ) : (
            <p className="text-sm text-muted">No parameters.</p>
          )}
        </Panel>

        <Panel name="database" title={`Database table: ${state.database.name}`} note="What is stored on the server.">
          <Grid
            label={`Database table ${state.database.name}`}
            columns={state.database.columns}
            rows={state.database.rows.map((r, i) => ({ cells: r, mark: '', active: state.cursor === i }))}
          />
        </Panel>

        <Panel name="memory" title="Memory of the program" note="A disconnected copy. Changing it does not change the database.">
          {state.memory ? (
            <Grid
              label={`In memory: ${state.memory.name}`}
              columns={[...state.memory.columns, 'RowState']}
              rows={state.memory.rows.map((r) => ({ cells: [...r.cells, r.state], mark: r.state }))}
            />
          ) : (
            <p className="text-sm text-muted">No DataTable or DataSet in this step.</p>
          )}
        </Panel>

        <Panel
          name="code"
          title="C# code"
          note="The highlighted line is being carried out. The code is shown, never run, in your browser."
          wide
        >
          <pre
            className="overflow-auto rounded-chip border border-line bg-surface-2 p-3 text-xs [font-variant-ligatures:none]"
            tabIndex={0}
            aria-label="C# code of this scenario"
          >
            <code>
              {code.map((line, i) => (
                <span
                  key={i}
                  className={`block min-h-4 whitespace-pre ${i === state.line ? 'bg-primary-soft outline outline-1 outline-primary' : ''}`}
                  data-current={i === state.line || undefined}
                >
                  {highlightLine(line).map((t, j) => (
                    <span key={j} className={COLOR[t.kind]}>
                      {t.text}
                    </span>
                  ))}
                </span>
              ))}
            </code>
          </pre>
        </Panel>

        <Panel name="result" title="Result">
          <pre className="min-h-8 overflow-auto rounded-chip border border-line bg-surface-2 p-2 text-sm" tabIndex={0} data-result>
            {state.result.join('\n')}
          </pre>
        </Panel>

        <Panel name="log" title="Operation log">
          {state.log.length ? (
            <ol className="max-h-48 list-inside list-decimal overflow-y-auto text-sm text-ink" tabIndex={0} aria-label="Operations so far">
              {state.log.map((l, i) => (
                <li key={i}>{l}</li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-muted">Empty.</p>
          )}
        </Panel>
      </div>

      <fieldset className="rounded-card border border-accent/40 bg-accent-soft p-4" data-predict>
        <legend className="px-1 text-sm font-semibold text-accent">Predict</legend>
        <p className="text-ink">{s.predict.question}</p>
        <div className="mt-2 flex flex-col items-start gap-1">
          {s.predict.options.map((o, i) => (
            <label key={o} className="flex cursor-pointer items-center gap-2 text-sm text-ink">
              <input type="radio" name={`${id}-predict`} checked={answer === i} onChange={() => setAnswer(i)} data-predict-option={i} />
              {o}
            </label>
          ))}
        </div>
        <button
          type="button"
          className="mt-3 h-9 rounded-chip border border-primary bg-primary px-3 text-sm font-medium text-on-primary disabled:opacity-50"
          disabled={answer === null}
          onClick={() => {
            setChecked(answer);
            if (answer === s.predict.answer) record(predictCriterion(s.slug));
          }}
          data-predict-check
        >
          Check answer
        </button>
        <p className="mt-2 text-sm text-ink" role="status" data-predict-result>
          {checked === null
            ? ''
            : checked === s.predict.answer
              ? `Correct. ${s.predict.why}`
              : 'Not yet. Follow the timeline and try again.'}
        </p>
      </fieldset>
    </div>
  );
}

export default gated(L10Lab);
