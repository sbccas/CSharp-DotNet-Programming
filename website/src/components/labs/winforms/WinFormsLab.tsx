/**
 * One scenario of a Windows Forms lab: preview, property inspector, event inspector, generated C# and event
 * log, all reading one model state (src/labs/winforms/model.ts). Nothing the student types is executed.
 */
import { useEffect, useId, useMemo, useState } from 'react';
import { highlightLine } from '../../../labs/exec/highlight';
import { eventCriterion, predictCriterion, walkCriterion } from '../../../labs/winforms/completion';
import {
  act,
  generateCode,
  handlerName,
  initialState,
  replay,
  setProp,
  validIdentifier,
  type Act,
  type Prop,
  type Scenario,
  type SimState,
  type Value,
} from '../../../labs/winforms/model';
import { recordLabCriterion } from '../../../lib/progress/actions';
import { updateProgress } from '../../../lib/progress/client';
import { useStepPlayer } from '../../../lib/step-player';
import StepPlayerControls from '../../step-player/StepPlayerControls';
import Preview from './Preview';
import { gated } from '../../../lib/hydration';

export interface WinFormsLabProps {
  labId: string;
  marker: string;
  scenario: Scenario;
  required: string[];
}

const card = 'min-w-0 rounded-card border border-line bg-surface p-4';
const heading = 'text-base font-semibold text-ink';
const input = 'h-9 w-full min-w-0 rounded-chip border border-line bg-surface px-2 text-sm text-ink';
const button =
  'min-h-9 rounded-chip border border-line bg-surface px-3 text-sm font-medium text-ink hover:bg-surface-2 disabled:opacity-50';
const COLOR: Record<string, string> = {
  keyword: 'text-primary font-semibold',
  type: 'text-secondary',
  string: 'text-success',
  number: 'text-accent',
  comment: 'text-muted italic',
  method: 'font-semibold',
};

function Field({ p, value, onSet }: { p: Prop; value: Value; onSet: (v: Value) => void }) {
  const id = useId();
  const [draft, setDraft] = useState(String(value));
  useEffect(() => setDraft(String(value)), [value]);
  return (
    <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-2" data-prop={p.name}>
      <label htmlFor={id} className="font-mono text-sm break-words text-ink">
        {p.label ?? p.name}
      </label>
      {p.kind === 'bool' ? (
        <input id={id} type="checkbox" className="size-5" checked={value === true} onChange={(e) => onSet(e.target.checked)} />
      ) : p.kind === 'enum' ? (
        <select id={id} className={input} value={String(value)} onChange={(e) => onSet(e.target.value)}>
          {p.options!.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      ) : p.kind === 'int' ? (
        <input
          id={id}
          type="number"
          className={input}
          min={p.min}
          max={p.max}
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            const n = Number(e.target.value);
            // Apply at once when in range; otherwise wait until the student has finished typing.
            if (e.target.value !== '' && n >= (p.min ?? 0) && n <= (p.max ?? 1000)) onSet(n);
          }}
          onBlur={() => {
            if (draft !== '') onSet(draft);
            setDraft(String(value));
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && draft !== '') onSet(draft);
          }}
          aria-describedby={`${id}-range`}
        />
      ) : (
        <input
          id={id}
          type="text"
          className={input}
          maxLength={p.maxLength ?? 60}
          value={String(value)}
          onChange={(e) => onSet(e.target.value)}
        />
      )}
      {p.kind === 'int' && (
        <span id={`${id}-range`} className="col-start-2 -mt-1 text-xs text-muted">
          {p.min} to {p.max}
        </span>
      )}
    </div>
  );
}

function ActionRow({ a, state, onRun }: { a: Act; state: SimState; onRun: (arg: string) => void }) {
  const id = useId();
  const [text, setText] = useState('');
  const choices = a.choices?.(state.values);
  const off = Boolean(a.inDialog) !== Boolean(state.dialog);
  if (!a.typed && !choices)
    return (
      <button type="button" className={button} disabled={off} onClick={() => onRun('')} data-action={a.id}>
        {a.label}
      </button>
    );
  const value = text || choices?.[0] || '';
  return (
    <form
      className="flex w-full flex-wrap items-end gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        onRun(value);
        if (a.typed) setText('');
      }}
      data-action={a.id}
    >
      <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm text-ink" htmlFor={id}>
        {a.label}
        {choices ? (
          <select id={id} className={input} value={value} onChange={(e) => setText(e.target.value)} disabled={off}>
            {choices.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        ) : (
          <input
            id={id}
            className={input}
            maxLength={20}
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={off}
            autoComplete="off"
          />
        )}
      </label>
      <button type="submit" className={button} disabled={off} aria-label={`${a.label}: apply`}>
        Apply
      </button>
    </form>
  );
}

function record(labId: string, criterion: string, required: string[]) {
  updateProgress((s, now) => recordLabCriterion(s, labId, criterion, required, now));
}

interface WalkProps {
  s: Scenario;
  labId: string;
  required: string[];
  show: (state: SimState) => void;
}

/** A sequential workflow: each step replays the operations up to that point into the same panels. */
function Walkthrough({ s, labId, required, show }: WalkProps) {
  const steps = useMemo(
    () =>
      s.walkthrough!.map((w, i) => ({
        id: `w${i}`,
        title: w.title,
        announce: `${w.title}. ${w.text}`,
        state: replay(
          s,
          s
            .walkthrough!.slice(0, i + 1)
            .map((x) => x.op)
            .filter(Boolean),
        ),
      })),
    [s],
  );
  const player = useStepPlayer(steps);
  const index = player.state.index;
  const [touched, setTouched] = useState(false);
  useEffect(() => {
    if (index > 0) setTouched(true);
  }, [index]);
  useEffect(() => {
    if (!touched) return;
    show(steps[index].state);
    if (index === steps.length - 1 && index > 0) record(labId, walkCriterion(s.slug), required);
  }, [index, touched, steps, show, labId, s.slug, required]);
  return (
    <section className={card} aria-labelledby="wf-walk" onKeyDown={player.onKeyDown} data-walkthrough>
      <h2 id="wf-walk" className={heading}>
        Walkthrough
      </h2>
      <div className="mt-2">
        <StepPlayerControls player={player} label={`${s.slug} walkthrough`} />
      </div>
      <p className="mt-2 font-semibold text-ink">{s.walkthrough![index].title}</p>
      <p className="text-sm text-ink">{s.walkthrough![index].text}</p>
    </section>
  );
}

function WinFormsLab({ labId, marker, scenario: s, required }: WinFormsLabProps) {
  const id = useId();
  const [state, setState] = useState<SimState>(() => initialState(s));
  const renamable = !['Form', 'System.Windows.Forms.Timer'].includes(s.control.type);
  const [name, setName] = useState(s.control.name);
  const [choice, setChoice] = useState<number | null>(null);
  const [answered, setAnswered] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  /** Apply a student's operation; an event handled by the demonstration meets the first criterion. */
  function apply(next: SimState) {
    if (next.log.length && next.log.at(-1) !== state.log.at(-1)) record(labId, eventCriterion(s.slug), required);
    setState(next);
  }
  const run = (a: string, arg = '') => apply(act(s, state, a, arg));
  const set = (prop: string, value: Value) => apply(setProp(s, state, prop, value));
  const nameOk = validIdentifier(name);
  const shownName = nameOk ? name : s.control.name;
  const code = generateCode(s, state.values, shownName);
  const last = state.log.at(-1);

  return (
    <div className="space-y-4" data-winforms-lab={marker} data-scenario={s.slug} data-ready={mounted ? 'true' : 'false'}>
      <p className="inline-flex flex-wrap items-center gap-2 text-sm text-muted">
        <span
          className="rounded-full border border-secondary/40 bg-secondary-soft px-2.5 py-0.5 text-xs font-semibold text-secondary"
          data-model-badge
        >
          Browser simulation
        </span>
        An HTML model of the control, not a native Windows Forms window and not Visual Studio.
      </p>

      {s.walkthrough && <Walkthrough s={s} labId={labId} required={required} show={setState} />}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section className={card} aria-labelledby={`${id}-preview`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id={`${id}-preview`} className={heading}>
              Form preview
            </h2>
            <button type="button" className={button} onClick={() => setState(initialState(s))} data-reset>
              Reset
            </button>
          </div>
          <div className="mt-3 overflow-x-auto">
            <Preview s={s} state={state} run={run} set={set} />
          </div>
          {s.actions.length > 0 && (
            <div className="mt-4 space-y-2 border-t border-line pt-3" data-actions>
              <p className="text-sm font-semibold text-ink">Actions (keyboard accessible)</p>
              <div className="flex flex-col items-start gap-2">
                {s.actions.map((a) => (
                  <ActionRow key={a.id} a={a} state={state} onRun={(arg) => run(a.id, arg)} />
                ))}
              </div>
            </div>
          )}
        </section>

        <section className={card} aria-labelledby={`${id}-props`} data-inspector="properties">
          <h2 id={`${id}-props`} className={heading}>
            Properties
          </h2>
          <p className="text-xs text-muted">
            <code>{s.control.type}</code>: only the properties used by this demonstration.
          </p>
          <div className="mt-3 space-y-2">
            {renamable && (
              <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-2" data-prop="Name">
                <label htmlFor={`${id}-name`} className="font-mono text-sm text-ink">
                  Name
                </label>
                <input
                  id={`${id}-name`}
                  className={input}
                  maxLength={30}
                  value={name}
                  spellCheck={false}
                  onChange={(e) => setName(e.target.value)}
                  aria-invalid={nameOk ? undefined : true}
                  aria-describedby={`${id}-name-help`}
                />
                <span id={`${id}-name-help`} className={`col-start-2 text-xs ${nameOk ? 'text-muted' : 'text-danger'}`}>
                  {nameOk ? 'A C# identifier, used in the generated code.' : `Not a valid C# identifier; the code keeps ${s.control.name}.`}
                </span>
              </div>
            )}
            {s.props.map((p) => (
              <Field key={p.name} p={p} value={state.values[p.name]} onSet={(v) => set(p.name, v)} />
            ))}
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className={card} aria-labelledby={`${id}-events`} data-inspector="events">
          <h2 id={`${id}-events`} className={heading}>
            Events
          </h2>
          <div className="mt-2 overflow-x-auto" tabIndex={0} role="region" aria-label="Events table">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line text-muted">
                  <th className="py-1 pr-3 font-medium">Event</th>
                  <th className="py-1 pr-3 font-medium">EventArgs</th>
                  <th className="py-1 font-medium">Raised</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(s.events).map(([e, args]) => (
                  <tr key={e} className={`border-b border-line ${last?.event === e ? 'bg-primary-soft' : ''}`} data-event={e}>
                    <td className="py-1 pr-3 font-mono text-ink">{e}</td>
                    <td className="py-1 pr-3 font-mono text-muted">{args}</td>
                    <td className="py-1 text-ink tabular-nums">{state.log.filter((l) => l.event === e).length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-3 text-sm" aria-live="polite" data-last-event>
            {last ? (
              <>
                <p className="text-ink">
                  Last: <code>{last.event}</code> from <code>{last.source === 'this' ? 'this (the form)' : shownName}</code> with{' '}
                  <code>{last.args}</code>. Handler <code>{handlerName(last.source === 'this' ? 'this' : shownName, last.event)}</code> ran.
                </p>
                <p className="break-words text-muted">
                  State before: {last.before}. State after: {last.after}.
                </p>
              </>
            ) : (
              <p className="text-muted">No event yet. Change a property or use an action.</p>
            )}
          </div>
        </section>

        <section className={card} aria-labelledby={`${id}-log`} data-event-log>
          <h2 id={`${id}-log`} className={heading}>
            Event log
          </h2>
          <ol
            reversed
            className="mt-2 max-h-56 list-inside list-decimal overflow-y-auto text-sm"
            tabIndex={0}
            aria-label="Events in order, newest first"
          >
            {[...state.log].reverse().map((l, i) => (
              <li key={state.log.length - i} className="border-b border-line py-1 font-mono break-words text-ink">
                {l.event} <span className="text-muted">({l.after === 'unchanged' ? 'no value changed' : l.after})</span>
              </li>
            ))}
          </ol>
          {!state.log.length && <p className="text-sm text-muted">Empty.</p>}
        </section>
      </div>

      <section className={card} aria-labelledby={`${id}-code`} data-code>
        <h2 id={`${id}-code`} className={heading}>
          Generated C# (illustrative)
        </h2>
        <p className="text-xs text-muted">Built from the values above. It is shown, never executed, in your browser.</p>
        <pre
          className="mt-2 max-h-96 overflow-auto rounded-chip border border-line bg-surface-2 p-3 text-xs [font-variant-ligatures:none]"
          tabIndex={0}
          aria-label="Generated C# code"
        >
          <code>
            {code.split('\n').map((line, i) => (
              <span key={i} className="block min-h-4 whitespace-pre">
                {highlightLine(line).map((t, j) => (
                  <span key={j} className={COLOR[t.kind]}>
                    {t.text}
                  </span>
                ))}
              </span>
            ))}
          </code>
        </pre>
      </section>

      <section className={card} aria-labelledby={`${id}-explain`} data-explanation>
        <h2 id={`${id}-explain`} className={heading}>
          Explanation
        </h2>
        <p className="mt-1 text-ink">{s.explanation}</p>
      </section>

      <fieldset className="rounded-card border border-accent/40 bg-accent-soft p-4" data-predict>
        <legend className="px-1 text-sm font-semibold text-accent">Predict</legend>
        <p className="text-ink">{s.predict.question}</p>
        <div className="mt-2 flex flex-col items-start gap-1">
          {s.predict.options.map((o, i) => (
            <label key={o} className="flex cursor-pointer items-center gap-2 text-sm text-ink">
              <input type="radio" name={`${id}-predict`} checked={choice === i} onChange={() => setChoice(i)} data-predict-option={i} />
              {o}
            </label>
          ))}
        </div>
        <button
          type="button"
          className="mt-3 h-9 rounded-chip border border-primary bg-primary px-3 text-sm font-medium text-on-primary disabled:opacity-50"
          disabled={choice === null}
          onClick={() => {
            setAnswered(choice);
            if (choice === s.predict.answer) record(labId, predictCriterion(s.slug), required);
          }}
          data-predict-check
        >
          Check my answer
        </button>
        <p
          aria-live="polite"
          className="mt-2 text-sm"
          data-predict-feedback={answered === null ? 'none' : answered === s.predict.answer ? 'correct' : 'wrong'}
        >
          {answered === null
            ? ''
            : answered === s.predict.answer
              ? `Correct. ${s.predict.why}`
              : 'Not quite. Try it in the preview, then answer again.'}
        </p>
      </fieldset>
    </div>
  );
}

export default gated(WinFormsLab);
