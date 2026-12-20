/**
 * Small presentational pieces shared by the Lab L01 modules. They hold no lab logic:
 * what to highlight is decided by the pure functions in src/labs/l01/.
 */
import { useEffect, useId, useRef, type ReactNode } from 'react';
import type { IlInstruction } from '../../../labs/l01/data';
import { explainOpcode } from '../../../labs/l01/opcodes';
import type { Evidence } from '../../../labs/l01/trace';

export const EVIDENCE_LABEL: Record<Evidence, string> = {
  captured: 'Captured',
  simulated: 'Simulated',
  conceptual: 'Conceptual',
};
export const EVIDENCE_TEXT: Record<Evidence, string> = {
  captured: 'Taken from a real build or run with the .NET 10 SDK.',
  simulated: 'A step-by-step replay ordered by the captured data, not an observation of the runtime.',
  conceptual: 'An explanation or illustration of what .NET does; no captured data.',
};
const EVIDENCE_TONE: Record<Evidence, string> = {
  captured: 'border-success/40 bg-success-soft text-success',
  simulated: 'border-secondary/40 bg-secondary-soft text-secondary',
  conceptual: 'border-warning/40 bg-warning-soft text-warning',
};

export function EvidenceBadge({ kind }: { kind: Evidence }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${EVIDENCE_TONE[kind]}`}
      title={EVIDENCE_TEXT[kind]}
      data-evidence={kind}
    >
      {EVIDENCE_LABEL[kind]}
      <span className="sr-only">: {EVIDENCE_TEXT[kind]}</span>
    </span>
  );
}

export function EvidenceLegend() {
  return (
    <dl className="grid gap-2 text-sm sm:grid-cols-3" aria-label="What the evidence labels mean" data-evidence-legend>
      {(Object.keys(EVIDENCE_LABEL) as Evidence[]).map((k) => (
        <div key={k} className="flex items-start gap-2">
          <dt className="shrink-0">
            <EvidenceBadge kind={k} />
          </dt>
          <dd className="text-muted">{EVIDENCE_TEXT[k]}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Panel({
  title,
  children,
  actions,
  className = '',
}: {
  title: ReactNode;
  children: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  const id = useId();
  return (
    <section className={`min-w-0 rounded-card border border-line bg-surface ${className}`} aria-labelledby={id}>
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

/** Scrolls the first highlighted row into view inside its own box (never the page). */
function useScrollToMark(dep: unknown, smooth: boolean) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    const mark = el?.querySelector<HTMLElement>('[data-hl="true"]');
    if (!el || !mark) return;
    const top = mark.offsetTop - el.clientHeight / 3;
    el.scrollTo({ top: Math.max(0, top), behavior: smooth ? 'smooth' : 'auto' });
  }, [dep, smooth]);
  return box;
}

interface CodeViewProps {
  label: string;
  text: string;
  highlight?: number[];
  /** Lines with a marker (for example compiler warnings). */
  marks?: Map<number, string>;
  onLineClick?: (line: number) => void;
  reducedMotion?: boolean;
  maxHeight?: string;
}

/** Source code with line numbers; highlighted lines are marked visually and for screen readers. */
export function CodeView({ label, text, highlight = [], marks, onLineClick, reducedMotion = false, maxHeight = '22rem' }: CodeViewProps) {
  const lines = text.replace(/\n$/, '').split('\n');
  const hl = new Set(highlight);
  const box = useScrollToMark(highlight.join(','), !reducedMotion);
  return (
    <div
      ref={box}
      className="lab-code relative overflow-auto rounded-chip border border-line bg-surface-2"
      style={{ maxHeight }}
      tabIndex={0}
      role="region"
      aria-label={label}
      data-code-view
    >
      <ol className="m-0 list-none p-0 py-2 font-mono text-[0.8125rem] leading-6">
        {lines.map((t, i) => {
          const n = i + 1;
          const on = hl.has(n);
          const mark = marks?.get(n);
          const content = (
            <>
              <span className="w-8 shrink-0 pr-3 text-right text-muted select-none">
                {n}
                <span className="sr-only">:</span>
              </span>
              <span className="whitespace-pre text-ink">{t || ' '}</span>
              {mark && (
                <span className="ml-3 shrink-0 rounded-chip bg-warning-soft px-1.5 font-sans text-xs font-semibold whitespace-nowrap text-warning">
                  {mark}
                </span>
              )}
              {on && <span className="sr-only"> (highlighted)</span>}
            </>
          );
          return (
            <li
              key={n}
              data-line={n}
              data-hl={on ? 'true' : undefined}
              className={`flex min-w-max border-l-4 pr-3 ${on ? 'border-primary bg-primary-soft' : mark ? 'border-warning bg-warning-soft/50' : 'border-transparent'}`}
            >
              {onLineClick ? (
                <button type="button" className="lab-code__line flex w-full text-left" onClick={() => onLineClick(n)} aria-pressed={on}>
                  {content}
                </button>
              ) : (
                content
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

interface IlViewProps {
  label: string;
  il: IlInstruction[];
  highlight?: string[];
  onSelect?: (offset: string) => void;
  selected?: string | null;
  reducedMotion?: boolean;
  maxHeight?: string;
  /** Show the plain-English meaning of each instruction. */
  explain?: boolean;
}

/** CIL listing (offset, opcode, operand) as captured; rows can be selected. */
export function IlView({
  label,
  il,
  highlight = [],
  onSelect,
  selected = null,
  reducedMotion = false,
  maxHeight = '22rem',
  explain = false,
}: IlViewProps) {
  const hl = new Set(highlight);
  const box = useScrollToMark(highlight.join(','), !reducedMotion);
  return (
    <div
      ref={box}
      className="lab-code relative overflow-auto rounded-chip border border-line bg-surface-2"
      style={{ maxHeight }}
      tabIndex={0}
      role="region"
      aria-label={label}
      data-il-view
    >
      <ol className="m-0 list-none p-0 py-2 font-mono text-[0.8125rem] leading-6">
        {il.map((ins) => {
          const on = hl.has(ins.offset) || selected === ins.offset;
          const row = (
            <>
              <span className="w-20 shrink-0 pr-3 text-muted">{ins.offset}:</span>
              <span className="w-24 shrink-0 font-semibold text-primary">{ins.opcode}</span>
              <span className="whitespace-pre text-ink">{ins.operand ?? ''}</span>
              {explain && <span className="ml-4 font-sans text-xs whitespace-nowrap text-muted">{explainOpcode(ins.opcode)}</span>}
              {on && <span className="sr-only"> (highlighted)</span>}
            </>
          );
          return (
            <li
              key={ins.offset}
              data-offset={ins.offset}
              data-hl={on ? 'true' : undefined}
              className={`flex min-w-max border-l-4 px-2 ${on ? 'border-accent bg-accent-soft' : 'border-transparent'}`}
            >
              {onSelect ? (
                <button
                  type="button"
                  className="lab-code__line flex w-full text-left"
                  onClick={() => onSelect(ins.offset)}
                  aria-pressed={selected === ins.offset}
                >
                  {row}
                </button>
              ) : (
                row
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function OutputConsole({
  lines,
  label = 'Program output',
  pending = false,
}: {
  lines: string[];
  label?: string;
  pending?: boolean;
}) {
  return (
    <div
      className="rounded-chip border border-line bg-[#0f1226] p-3 font-mono text-[0.8125rem] leading-6 text-[#e8eaf6]"
      role="log"
      aria-label={label}
      aria-live="off"
      data-output-console
    >
      {lines.length === 0 ? (
        <span className="text-[#a9aecb]">{pending ? '(no output yet)' : '(no output)'}</span>
      ) : (
        lines.map((l, i) => <div key={i}>{l || ' '}</div>)
      )}
    </div>
  );
}

/** "Show advanced detail" switch shared by the modules (beginner view by default). */
export function DetailToggle({ advanced, onChange }: { advanced: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-ink" data-detail-toggle>
      <input type="checkbox" className="size-4 accent-[var(--primary)]" checked={advanced} onChange={(e) => onChange(e.target.checked)} />
      Show advanced detail
    </label>
  );
}

export function Terms({ terms }: { terms: string[] }) {
  if (terms.length === 0) return null;
  return (
    <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Key terms">
      {terms.map((t) => (
        <li key={t} className="rounded-full border border-line bg-surface-2 px-2.5 py-0.5 text-xs text-ink">
          {t}
        </li>
      ))}
    </ul>
  );
}

export function RefList({ refs }: { refs: { title: string; url: string; publisher: string }[] }) {
  return (
    <ul className="mt-2 space-y-1 text-sm">
      {refs.map((r) => (
        <li key={r.url}>
          <a href={r.url} rel="noopener" target="_blank">
            {r.title}
          </a>{' '}
          <span className="text-muted">({r.publisher})</span>
        </li>
      ))}
    </ul>
  );
}

/**
 * Accessible tabs (WAI-ARIA tabs pattern with arrow-key navigation). `panel` renders
 * the active tab's content.
 */
export function Tabs<T extends string>({
  label,
  tabs,
  value,
  onChange,
  children,
}: {
  label: string;
  tabs: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
  children: ReactNode;
}) {
  const base = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const move = (i: number) => {
    const n = (i + tabs.length) % tabs.length;
    onChange(tabs[n].id);
    refs.current[n]?.focus();
  };
  const current = tabs.findIndex((t) => t.id === value);
  return (
    <div>
      <div role="tablist" aria-label={label} className="flex flex-wrap gap-1 border-b border-line">
        {tabs.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${base}-tab-${t.id}`}
            aria-selected={t.id === value}
            aria-controls={`${base}-panel`}
            tabIndex={t.id === value ? 0 : -1}
            onClick={() => onChange(t.id)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') move(current + 1);
              else if (e.key === 'ArrowLeft') move(current - 1);
              else if (e.key === 'Home') move(0);
              else if (e.key === 'End') move(tabs.length - 1);
              else return;
              e.preventDefault();
            }}
            className={`-mb-px rounded-t-chip border border-b-0 px-3 py-2 text-sm font-medium ${
              t.id === value ? 'border-line bg-surface text-primary' : 'border-transparent text-muted hover:text-ink'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${base}-panel`} aria-labelledby={`${base}-tab-${value}`} className="pt-4">
        {children}
      </div>
    </div>
  );
}
