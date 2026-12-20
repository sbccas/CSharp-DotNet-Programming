/**
 * Builds an execution trace step by step. A scenario model calls `enter`, `declare`, `set`, `out`,
 * `leave` and so on while it runs, then `step` to record a snapshot. Every snapshot is a deep copy,
 * so later changes never alter an earlier step. Verification events (CALL, SET, RET, COND, OUT...)
 * are produced here, from the same operations that change the displayed state.
 */
import type { Step } from '../../lib/step-player/types';
import { encodeText } from '../../../scripts/lib/lab-programs.mjs';
import {
  MAX_STEPS,
  type Change,
  type ConditionView,
  type ExecState,
  type LoopView,
  type PredictPrompt,
  type StepKind,
  type VarKind,
} from './types';

export interface Var {
  name: string;
  type: string;
  kind: VarKind;
  value: string | null;
  /** ref/out parameter: the caller frame and variable it refers to. */
  target?: { frame: Frame; name: string };
}
export interface Frame {
  id: number;
  method: string;
  call: string;
  vars: Var[];
}

export interface StepOptions {
  kind: StepKind;
  explanation: string;
  /** Source line; defaults to the line of the previous step. */
  line?: number;
  condition?: ConditionView;
  node?: string;
  phase?: 'calling' | 'returning';
  returning?: string;
  predict?: PredictPrompt;
  done?: boolean;
}

/** 1-based line number of the n-th line containing `marker`; throws if there is no such line. */
export function lineOf(source: string, marker: string, occurrence = 1): number {
  const lines = source.split('\n');
  let seen = 0;
  for (let i = 0; i < lines.length; i++) if (lines[i].includes(marker) && ++seen === occurrence) return i + 1;
  throw new Error(`Line "${marker}" (occurrence ${occurrence}) not found in the program`);
}

export class Tracer {
  protected readonly steps: Step<ExecState>[] = [];
  protected readonly stack: Frame[] = [];
  protected output = '';
  protected rows: string[][] = [];
  private activeRow = -1;
  private events: string[] = [];
  protected changes: Change[] = [];
  /** "frameId:name" of every variable changed since the last step (including ref/out aliases). */
  private changed = new Set<string>();
  private loops: LoopView[] = [];
  private nextId = 1;
  protected lastLine = 1;

  constructor(protected readonly source: string) {}

  /** Line of the closing brace of the block that starts on the line containing `marker`. */
  closing(marker: string): number {
    const lines = this.source.split('\n');
    const start = lineOf(this.source, marker) - 1;
    const indent = /^\s*/.exec(lines[start])![0];
    for (let i = start + 1; i < lines.length; i++) if (lines[i] === `${indent}}`) return i + 1;
    throw new Error(`No closing brace for "${marker}"`);
  }

  /** Line of a marker in this scenario's program. */
  line(marker: string, occurrence = 1): number {
    return lineOf(this.source, marker, occurrence);
  }

  protected get top(): Frame {
    const f = this.stack[this.stack.length - 1];
    if (!f) throw new Error('No active method');
    return f;
  }

  private find(name: string, frame = this.top): Var {
    const v = frame.vars.find((x) => x.name === name);
    if (!v) throw new Error(`Variable ${name} is not in scope in ${frame.method}`);
    return v;
  }

  private resolve(v: Var): Var {
    return this.resolveIn(v, this.top).v;
  }

  /** Follow ref/out aliases to the variable that holds the value, and the frame it lives in. */
  private resolveIn(v: Var, frame: Frame): { v: Var; frame: Frame } {
    return v.target ? this.resolveIn(this.find(v.target.name, v.target.frame), v.target.frame) : { v, frame };
  }

  event(e: string): void {
    this.events.push(e);
  }

  /**
   * Start running a method. `args` are the parameters in declaration order; a ref/out parameter
   * names the caller's variable it refers to.
   */
  enter(
    method: string,
    call: string,
    args: { name: string; type: string; value?: number | string; kind?: VarKind; refTo?: string }[] = [],
  ): void {
    const caller = this.stack[this.stack.length - 1];
    const frame: Frame = { id: this.nextId++, method, call, vars: [] };
    for (const a of args) {
      const kind = a.kind ?? 'param';
      if (kind === 'ref' || kind === 'out') {
        if (!caller || !a.refTo) throw new Error(`${a.name}: a ${kind} parameter needs a caller variable`);
        this.find(a.refTo, caller);
        frame.vars.push({ name: a.name, type: a.type, kind, value: null, target: { frame: caller, name: a.refTo } });
      } else frame.vars.push({ name: a.name, type: a.type, kind, value: a.value === undefined ? null : String(a.value) });
    }
    this.stack.push(frame);
    if (method !== 'Main') {
      const shown = frame.vars.map((v) => `${v.name}=${v.kind === 'ref' ? this.resolve(v).value : v.kind === 'out' ? 'out' : v.value}`);
      this.event(`CALL ${method}(${shown.join(', ')})`);
    }
  }

  /** Leave the current method, optionally with a return value. */
  leave(value?: number | string): void {
    const f = this.stack.pop();
    if (!f) throw new Error('No method to leave');
    if (f.method !== 'Main') this.event(value === undefined ? `RET ${f.method}` : `RET ${f.method}=${value}`);
  }

  /** Declare a variable in the current method, with or without an initial value. */
  declare(name: string, type: string, value: number | string | null = null, kind: VarKind = 'local'): void {
    if (this.top.vars.some((v) => v.name === name)) throw new Error(`${name} is already declared in ${this.top.method}`);
    this.top.vars.push({ name, type, kind, value: null });
    if (value !== null) this.set(name, value);
  }

  /** Assign a variable of the current method (through a ref/out parameter, the caller's variable changes). */
  set(name: string, value: number | string): void {
    const v = this.find(name);
    const { v: target, frame } = this.resolveIn(v, this.top);
    const after = String(value);
    this.changed.add(`${this.top.id}:${name}`);
    this.changed.add(`${frame.id}:${target.name}`);
    this.changes.push({ name: v.target ? `${name} (${target.name} in ${v.target.frame.method})` : name, before: target.value, after });
    target.value = after;
    this.event(`SET ${this.top.method}.${name}=${after}`);
  }

  /** Current value of a variable of the current method. */
  get(name: string): string | null {
    return this.resolve(this.find(name)).value;
  }

  /** A variable goes out of scope (for example a for-loop variable when the loop ends). */
  drop(name: string): void {
    const i = this.top.vars.findIndex((v) => v.name === name);
    if (i < 0) throw new Error(`${name} is not in scope`);
    this.top.vars.splice(i, 1);
  }

  /** Console.Write (WriteLine passes text ending in "\n"). */
  out(text: string): void {
    this.output += text;
    this.event(`OUT ${encodeText(text)}`);
  }

  condition(text: string, detail: string, result: boolean): ConditionView {
    this.event(`COND ${text} = ${result ? 'True' : 'False'}`);
    return { text, detail, result };
  }

  /** Add a dry-run or call-history row; returns its index. */
  row(cells: (string | number)[]): number {
    this.rows = [...this.rows, cells.map(String)];
    this.activeRow = this.rows.length - 1;
    return this.activeRow;
  }

  /** Fill one cell of an existing row. */
  cell(row: number, column: number, value: string | number): void {
    const r = [...this.rows[row]];
    r[column] = String(value);
    this.rows = this.rows.map((x, i) => (i === row ? r : x));
    this.activeRow = row;
  }

  setLoops(loops: LoopView[]): void {
    this.loops = loops.map((l) => ({ ...l }));
  }

  /** Main's variables at the end of the program, as an END event. */
  endEvent(): void {
    const main = this.stack[0];
    if (!main) throw new Error('Main has already returned');
    const vals = main.vars.filter((v) => v.value !== null && v.kind !== 'param').map((v) => `${v.name}=${v.value}`);
    this.event(`END ${vals.join(', ')}`);
  }

  /** Record a snapshot of everything shown on screen. */
  step(title: string, o: StepOptions): void {
    if (this.steps.length >= MAX_STEPS) throw new Error(`Trace exceeds ${MAX_STEPS} steps`);
    const line = o.line ?? this.lastLine;
    this.lastLine = line;
    const frames = this.stack.map((f, i) => {
      const isTop = i === this.stack.length - 1;
      return {
        id: f.id,
        method: f.method,
        call: f.call,
        status: isTop ? ('active' as const) : ('waiting' as const),
        returning: isTop ? o.returning : undefined,
        vars: f.vars.map((v) => {
          const t = this.resolveIn(v, f).v;
          return {
            name: v.name,
            type: v.type,
            kind: v.kind,
            value: t.value,
            alias: v.target ? `${v.target.name} in ${v.target.frame.method}` : undefined,
            changed: this.changed.has(`${f.id}:${v.name}`),
          };
        }),
      };
    });
    const index = this.steps.length;
    this.steps.push({
      id: `s${index + 1}`,
      title,
      announce: `${title}. ${o.explanation}`,
      state: {
        line,
        kind: o.kind,
        explanation: o.explanation,
        frames,
        output: this.output,
        changes: this.changes,
        condition: o.condition,
        loops: this.loops.map((l) => ({ ...l })),
        node: o.node,
        phase: o.phase,
        rows: this.rows.map((r) => [...r]),
        activeRow: this.activeRow,
        events: this.events,
        predict: o.predict,
        done: o.done ?? false,
      },
    });
    this.events = [];
    this.changes = [];
    this.changed = new Set();
    this.activeRow = -1;
  }

  /** The finished trace. The last step must be the end of the program. */
  finish(): Step<ExecState>[] {
    const last = this.steps[this.steps.length - 1];
    if (!last?.state.done) throw new Error('A trace must end with a "done" step');
    return this.steps;
  }
}

/** Distinct answer options containing the correct one, in a stable order; returns the options and the answer index. */
export function options(correct: string, distractors: string[], max = 4): { options: string[]; answer: number } {
  const all = [correct, ...distractors.filter((d) => d !== correct)].filter((v, i, a) => a.indexOf(v) === i).slice(0, max);
  const sorted = [...all].sort((a, b) => {
    const na = Number(a);
    const nb = Number(b);
    return Number.isFinite(na) && Number.isFinite(nb) ? na - nb : a.localeCompare(b);
  });
  return { options: sorted, answer: sorted.indexOf(correct) };
}

/**
 * Numeric answer options: the correct value plus distinct distractors, topped up with nearby
 * values so there are always `count` options whatever the input.
 */
export function numericOptions(correct: number, candidates: number[], count = 4): { options: string[]; answer: number } {
  const pool = [...candidates, correct + 1, correct + 2, correct + 3, correct - 1].filter((v) => v !== correct && v >= 0);
  const picked = [...new Set(pool)].slice(0, count - 1);
  return options(String(correct), picked.map(String), count);
}
