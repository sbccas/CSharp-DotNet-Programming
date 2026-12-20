/**
 * Presentational panels of the execution-model labs (L02 to L07). They draw one ExecState; they hold
 * no execution logic, so every panel shows the same step of the same trace.
 */
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { highlightLine, type TokenKind } from '../../../labs/exec/highlight';
import type { ExecState, FlowNode, FrameView, VarCell } from '../../../labs/exec/types';

const TOKEN_CLASS: Record<TokenKind, string> = {
  keyword: 'text-primary font-semibold',
  type: 'text-accent',
  string: 'text-success',
  number: 'text-warning',
  comment: 'text-muted italic',
  method: 'text-secondary',
  plain: 'text-ink',
};

export function Panel({
  title,
  children,
  actions,
  className = '',
  ...rest
}: { title: ReactNode; children: ReactNode; actions?: ReactNode; className?: string } & Record<`data-${string}`, string | undefined>) {
  const id = useId();
  return (
    <section className={`min-w-0 rounded-card border border-line bg-surface ${className}`} aria-labelledby={id} {...rest}>
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-3 py-2">
        <h3 id={id} className="text-sm font-semibold text-ink">
          {title}
        </h3>
        {actions}
      </header>
      <div className="p-3">{children}</div>
    </section>
  );
}

/** Keeps the highlighted row of a scrollable box in view (inside the box only, never the page). */
function useKeepInView<T extends HTMLElement>(dep: unknown, smooth: boolean) {
  const box = useRef<T>(null);
  useEffect(() => {
    const el = box.current;
    const mark = el?.querySelector<HTMLElement>('[data-current="true"]');
    if (!el || !mark) return;
    const top = mark.offsetTop - el.clientHeight / 3;
    el.scrollTo({ top: Math.max(0, top), behavior: smooth ? 'smooth' : 'auto' });
  }, [dep, smooth]);
  return box;
}

/** Programs longer than this do not fit into the compact code box (30rem, 24px per line). */
const COMPACT_LINES = 19;

/** Panel with the program; a long program can be shown in full instead of in a scrolling box. */
export function CodeCard(props: { source: string; line: number; reducedMotion: boolean }) {
  const [all, setAll] = useState(false);
  const long = props.source.trimEnd().split('\n').length > COMPACT_LINES;
  return (
    <Panel
      title="Program (C#)"
      data-panel="code"
      className="self-start"
      actions={
        long ? (
          <button
            type="button"
            className="rounded-chip border border-line bg-surface px-2.5 py-1 text-xs font-medium text-ink hover:bg-surface-2"
            aria-pressed={all}
            onClick={() => setAll((v) => !v)}
            data-code-expand
          >
            Show all lines
          </button>
        ) : undefined
      }
    >
      <CodePanel {...props} full={all} />
    </Panel>
  );
}

/** Syntax-highlighted program with line numbers; the current line is marked visually and for screen readers. */
export function CodePanel({
  source,
  line,
  reducedMotion,
  full = false,
}: {
  source: string;
  line: number;
  reducedMotion: boolean;
  full?: boolean;
}) {
  const lines = source.replace(/\n$/, '').split('\n');
  const box = useKeepInView<HTMLDivElement>(line, !reducedMotion);
  return (
    <div
      ref={box}
      className={`lab-code relative overflow-auto [font-variant-ligatures:none] rounded-chip border border-line bg-surface-2 ${full ? '' : 'max-h-[30rem]'}`}
      tabIndex={0}
      role="region"
      aria-label={`C# program, current line ${line}`}
      data-exec-code
      data-current-line={line}
    >
      <ol className="m-0 list-none p-0 py-2 font-mono text-[0.8125rem] leading-6">
        {lines.map((text, i) => {
          const n = i + 1;
          const on = n === line;
          return (
            <li
              key={n}
              data-line={n}
              data-current={on ? 'true' : undefined}
              aria-current={on ? 'step' : undefined}
              className={`flex min-w-max border-l-4 pr-3 ${on ? 'border-primary bg-primary-soft' : 'border-transparent'}`}
            >
              <span className="w-8 shrink-0 pr-3 text-right text-muted select-none">
                {n}
                <span className="sr-only">:</span>
              </span>
              <span className="whitespace-pre">
                {text
                  ? highlightLine(text).map((t, k) => (
                      <span key={k} className={TOKEN_CLASS[t.kind]}>
                        {t.text}
                      </span>
                    ))
                  : ' '}
              </span>
              {on && <span className="sr-only"> (current line)</span>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** Struct values are recorded as Point{X=3,Y=4}; show them with spaces. */
const pretty = (v: string) =>
  /^[A-Z]\w*\{.*\}$/.test(v)
    ? v
        .replace(/^\w+\{/, '{ ')
        .replace(/\}$/, ' }')
        .replaceAll('=', ' = ')
        .replaceAll(',', ', ')
    : v;

const KIND_LABEL: Record<VarCell['kind'], string> = {
  const: 'constant',
  local: 'local',
  param: 'parameter',
  ref: 'ref parameter',
  out: 'out parameter',
  loop: 'loop variable',
};

function VarRow({ v }: { v: VarCell }) {
  return (
    <tr data-var={v.name} data-changed={v.changed ? 'true' : 'false'} className={v.changed ? 'bg-accent-soft' : undefined}>
      <th scope="row" className="py-1 pr-3 text-left font-mono font-semibold text-ink">
        {v.name}
      </th>
      <td className="py-1 pr-3 font-mono text-muted">{v.type}</td>
      <td className="py-1 pr-3 font-mono text-ink" data-value>
        {v.value === null ? <span className="text-muted italic">not assigned</span> : pretty(v.value)}
        {v.changed && <span className="ml-2 font-sans text-xs font-semibold text-accent">changed</span>}
      </td>
      <td className="py-1 text-xs text-muted">
        {KIND_LABEL[v.kind]}
        {v.alias && <span className="block text-ink">refers to {v.alias}</span>}
      </td>
    </tr>
  );
}

export function VarTable({ vars, caption }: { vars: VarCell[]; caption: string }) {
  if (vars.length === 0) return <p className="text-sm text-muted">No variables yet.</p>;
  return (
    <div className="relative overflow-x-auto">
      <table className="w-full text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="text-left text-xs text-muted">
            <th scope="col" className="pr-3 font-medium">
              Name
            </th>
            <th scope="col" className="pr-3 font-medium">
              Type
            </th>
            <th scope="col" className="pr-3 font-medium">
              Value
            </th>
            <th scope="col" className="font-medium">
              Kind
            </th>
          </tr>
        </thead>
        <tbody>
          {vars.map((v) => (
            <VarRow key={v.name} v={v} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** L06: the call stack, newest frame on top. */
export function CallStack({ frames, phase }: { frames: FrameView[]; phase?: ExecState['phase'] }) {
  const shown = [...frames].reverse();
  return (
    <div data-call-stack data-depth={frames.length}>
      <p className="mb-2 text-xs text-muted">
        Newest call on top. {frames.length} frame{frames.length === 1 ? '' : 's'}
        {phase === 'calling' ? ' – making calls (going down)' : phase === 'returning' ? ' – returning results (going up)' : ''}.
      </p>
      <ol className="space-y-2" aria-label="Call stack, newest frame first">
        {shown.map((f, i) => (
          <li
            key={f.id}
            data-frame={f.method}
            data-frame-status={f.status}
            className={`motion-safe:transition-colors rounded-chip border p-2 ${f.status === 'active' ? 'border-primary bg-primary-soft' : 'border-line bg-surface-2'}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-sm font-semibold text-ink">
                {f.call}
                {i === 0 && <span className="sr-only"> (top of the stack)</span>}
              </p>
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-semibold ${f.status === 'active' ? 'bg-primary text-on-primary' : 'bg-surface-3 text-muted'}`}
              >
                {f.status === 'active' ? 'running' : 'waiting for the call above'}
              </span>
            </div>
            {f.vars.length > 0 && (
              <div className="mt-1">
                <VarTable vars={f.vars} caption={`Variables of ${f.call}`} />
              </div>
            )}
            {f.returning !== undefined && (
              <p className="mt-1 text-sm font-semibold text-success" data-returning>
                Returns {f.returning}
              </p>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

export function StepCard({ title, state, index, count }: { title: string; state: ExecState; index: number; count: number }) {
  return (
    <div className="rounded-card border border-line bg-surface p-4" data-step-card data-step-kind={state.kind}>
      <p className="text-xs font-semibold tracking-wide text-muted uppercase">
        Step {index + 1} of {count} · line {state.line}
      </p>
      <h3 className="mt-1 text-lg font-semibold text-ink" data-step-title>
        {title}
      </h3>
      <p className="mt-1 text-ink" data-step-explanation>
        {state.explanation}
      </p>
      {state.condition && (
        <p
          className={`mt-2 inline-flex flex-wrap items-center gap-2 rounded-chip border px-2 py-1 font-mono text-sm ${state.condition.result ? 'border-success/40 bg-success-soft text-success' : 'border-danger/40 bg-danger-soft text-danger'}`}
          data-condition={state.condition.result ? 'true' : 'false'}
        >
          <span>{state.condition.text}</span>
          <span aria-hidden="true">→</span>
          <span>{state.condition.detail}</span>
          <span aria-hidden="true">→</span>
          <strong>{state.condition.result ? 'true' : 'false'}</strong>
        </p>
      )}
      {state.changes.length > 0 && (
        <ul className="mt-2 space-y-0.5 text-sm" aria-label="Values changed in this step" data-changes>
          {state.changes.map((c, i) => (
            <li key={i} className="font-mono text-ink">
              {c.name}: {c.before === null ? 'not assigned' : pretty(c.before)} <span aria-hidden="true">→</span>
              <span className="sr-only">becomes</span> <strong>{c.after === null ? 'not assigned' : pretty(c.after)}</strong>
            </li>
          ))}
        </ul>
      )}
      {state.loops.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-2 text-xs" aria-label="Active loops" data-loops>
          {state.loops.map((l) => (
            <li key={l.label} className="rounded-full border border-line bg-surface-2 px-2.5 py-0.5 text-ink" data-loop={l.label}>
              {l.label}
              {l.variable ? ` (${l.variable})` : ''}: {l.n === 0 ? 'not started' : `pass ${l.n}`}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Console output so far. A pending line (Write without WriteLine) is shown as it is. */
export function ConsoleOutput({ text, done, endedBy }: { text: string; done: boolean; endedBy?: ExecState['endedBy'] }) {
  const lines = text.length ? text.replace(/\n$/, '').split('\n') : [];
  return (
    <div
      className="min-h-16 rounded-chip border border-line bg-[#0f1226] p-3 font-mono text-[0.8125rem] leading-6 break-words whitespace-pre-wrap text-[#e8eaf6]"
      role="log"
      aria-label="Simulated console output"
      aria-live="off"
      data-exec-output
    >
      {lines.length === 0 ? <span className="text-[#a9aecb]">(no output yet)</span> : lines.map((l, i) => <div key={i}>{l || ' '}</div>)}
      {endedBy && (
        <div className="mt-1 whitespace-pre-wrap text-[#ffb4b4]" data-unhandled>
          Unhandled exception. System.{endedBy.type}: {endedBy.message}
        </div>
      )}
      {done && <div className="mt-1 font-sans text-xs text-[#a9aecb]">— program {endedBy ? 'stopped by the exception' : 'ended'} —</div>}
    </div>
  );
}

export function TracePanelTable({
  title,
  columns,
  rows,
  activeRow,
  reducedMotion,
}: {
  title: string;
  columns: string[];
  rows: string[][];
  activeRow: number;
  reducedMotion: boolean;
}) {
  const box = useKeepInView<HTMLDivElement>(`${rows.length}:${activeRow}`, !reducedMotion);
  return (
    <div
      ref={box}
      className="relative max-h-80 overflow-auto"
      tabIndex={0}
      role="region"
      aria-label={`${title} (table)`}
      data-trace-table
      data-rows={rows.length}
    >
      {rows.length === 0 ? (
        <p className="text-sm text-muted">Rows appear here as the program runs.</p>
      ) : (
        <table className="w-full text-sm">
          <caption className="sr-only">{title}, synchronised with the current step</caption>
          <thead className="sticky top-0 bg-surface">
            <tr>
              {columns.map((c) => (
                <th key={c} scope="col" className="border-b border-line py-1 pr-3 text-left font-mono text-xs font-medium text-muted">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr
                key={i}
                data-current={i === activeRow ? 'true' : undefined}
                className={i === activeRow ? 'bg-primary-soft' : undefined}
                aria-current={i === activeRow ? 'true' : undefined}
              >
                {r.map((c, k) => (
                  <td key={k} className="border-b border-line py-1 pr-3 font-mono text-ink">
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

const NODE_SHAPE: Record<FlowNode['kind'], string> = {
  start: 'rounded-full',
  end: 'rounded-full',
  decision: 'rounded-chip border-dashed',
  process: 'rounded-chip',
  io: 'rounded-chip',
};

/** L07: the scenario's flow diagram as a vertical list of nodes; the current node and the path taken are marked. */
export function FlowDiagram({ nodes, current, visited }: { nodes: FlowNode[]; current?: string; visited: Set<string> }) {
  const label = (id: string) => nodes.find((n) => n.id === id)?.label ?? id;
  return (
    <ol className="space-y-1.5" aria-label="Execution flow diagram" data-flow>
      {nodes.map((n, i) => {
        const on = n.id === current;
        const seen = visited.has(n.id);
        return (
          <li key={n.id} data-node={n.id} data-current={on ? 'true' : undefined} data-visited={seen ? 'true' : 'false'}>
            <div
              className={`border px-3 py-1.5 text-sm ${NODE_SHAPE[n.kind]} ${
                on
                  ? 'border-primary bg-primary text-on-primary'
                  : seen
                    ? 'border-primary/50 bg-primary-soft text-ink'
                    : 'border-line bg-surface-2 text-muted'
              }`}
            >
              <span className="font-mono">
                {n.kind === 'decision' ? '◇ ' : ''}
                {n.label}
              </span>
              {on && <span className="sr-only"> (current)</span>}
              {!on && seen && <span className="sr-only"> (already run)</span>}
            </div>
            {n.out && (
              <ul className="mt-1 ml-4 flex flex-wrap gap-x-3 text-xs text-muted">
                {n.out.map((o) => (
                  <li key={o.label}>
                    {o.label} → {label(o.to)}
                  </li>
                ))}
              </ul>
            )}
            {n.next && <span className="mt-1 ml-4 block text-xs text-muted">then → {label(n.next)}</span>}
            {!n.out && !n.next && i < nodes.length - 1 && n.kind !== 'end' && (
              <span className="ml-4 block text-xs text-muted" aria-hidden="true">
                ↓
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
