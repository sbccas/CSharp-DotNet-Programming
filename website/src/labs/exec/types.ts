/**
 * Execution model shared by the labs L02 to L07. A scenario's `build` function runs a small
 * TypeScript model of the C# program and records one ExecState per step. That single trace drives
 * every panel (code, variables, call stack, objects, output, table, flow diagram), so the panels
 * cannot disagree with each other.
 * It is an educational model, not C# execution; see docs/EXEC_LABS.md.
 */
import type { Step } from '../../lib/step-player/types';
import type { InputSpec, Inputs, ScenarioSpec } from '../../../scripts/lib/lab-programs.mjs';

export type { InputSpec, Inputs, ScenarioSpec };

/** How a variable is shown in a frame. `ref`/`out` parameters are aliases of a caller's variable. */
export type VarKind = 'const' | 'local' | 'param' | 'ref' | 'out' | 'loop';

export interface VarCell {
  name: string;
  type: string;
  /** Current value as C# would print it; null while an out/declared variable has no value yet. */
  value: string | null;
  kind: VarKind;
  /** For ref/out parameters: the caller variable it refers to, e.g. "score in Main". */
  alias?: string;
  /** True when this step changed the value. */
  changed: boolean;
}

export interface FrameView {
  /** Unique within the trace, so a frame keeps its identity while other frames come and go. */
  id: number;
  method: string;
  /** How the frame was called, e.g. "Factorial(3)". */
  call: string;
  vars: VarCell[];
  /** 'active' = running now; 'waiting' = paused at a call until the called method returns. */
  status: 'active' | 'waiting';
  /** Value being returned (shown on the step that leaves the method). */
  returning?: string;
}

export interface Change {
  name: string;
  before: string | null;
  after: string | null;
}

export interface ConditionView {
  /** The condition exactly as written in the program, e.g. "marks >= 75". */
  text: string;
  /** The condition with current values, e.g. "72 >= 75". */
  detail: string;
  result: boolean;
}

export interface LoopView {
  label: string;
  variable?: string;
  /** Iteration number (1 for the first pass); 0 before the first pass. */
  n: number;
}

export type StepKind =
  | 'exception'
  | 'start'
  | 'declare'
  | 'assign'
  | 'call'
  | 'enter'
  | 'condition'
  | 'case'
  | 'output'
  | 'return'
  | 'resume'
  | 'jump'
  | 'loop'
  | 'end';

export interface PredictPrompt {
  question: string;
  options: string[];
  /** Index into options; computed from the same model that builds the trace. */
  answer: number;
  explanation: string;
}

/** How a cell was used in the current step. */
export type CellMark = 'read' | 'write' | 'compare' | 'new' | 'error';

export interface HeapCell {
  /** Index, "row,column", dictionary key, field name or position label. */
  key: string;
  value: string;
  /** Object the cell refers to, when it holds a reference. */
  ref?: number;
  mark?: CellMark;
}

export type HeapKind =
  'array' | 'matrix' | 'list' | 'dictionary' | 'stack' | 'queue' | 'set' | 'arraylist' | 'hashtable' | 'object' | 'box';

/** One object (array, collection, class instance or box) of the conceptual memory model. */
export interface HeapView {
  id: number;
  kind: HeapKind;
  type: string;
  /** Size facts, e.g. "Length 4" or "Count 3, Capacity 4". */
  caption: string;
  rows: HeapCell[][];
  /** Index variables that point into this array. */
  pointers: { name: string; index: number }[];
  /** Variables and cells that refer to the object, e.g. "marks" or "batches[1]". */
  names: string[];
  /** False when no variable can reach the object any more. */
  reachable: boolean;
}

/** One row of the binary comparison shown by conversion and overflow scenarios. */
export interface BitRow {
  label: string;
  bits: string;
  /** Number of leading bits that are discarded by the conversion. */
  dropped?: number;
}

export interface EndedBy {
  type: string;
  message: string;
}

export interface ExecState {
  /** Current source line (1-based). */
  line: number;
  kind: StepKind;
  explanation: string;
  /** Call stack, Main first. L07 programs have only the Main frame. */
  frames: FrameView[];
  /** Console text written so far (Write and WriteLine). */
  output: string;
  changes: Change[];
  condition?: ConditionView;
  loops: LoopView[];
  /** Active node of the scenario's flow diagram (L07). */
  node?: string;
  /** Recursion: going down (making calls) or up (returning results). */
  phase?: 'calling' | 'returning';
  /** Dry-run table rows so far (L07) or call history rows (L06). */
  rows: string[][];
  /** Index of the row this step updated, or -1. */
  activeRow: number;
  /** Verification events emitted by this step (compared with instrumented real runs). */
  events: string[];
  predict?: PredictPrompt;
  done: boolean;
  /** L02 to L05: objects of the conceptual memory model. */
  heap?: HeapView[];
  /** L02: binary representation of the values involved in this step. */
  bits?: BitRow[];
  /** Comparable record of a real statement (see lab-sources/tools/Recorder.cs); absent on purely explanatory steps. */
  rec?: string;
  /** The program ended with this unhandled exception. */
  endedBy?: EndedBy;
}

export interface FlowNode {
  id: string;
  kind: 'start' | 'decision' | 'process' | 'io' | 'end';
  label: string;
  /** Where each outcome of a decision leads (node ids); omitted for a straight arrow to the next node. */
  out?: { label: string; to: string }[];
  /** Where a non-decision node continues when it is not simply the next node in the list. */
  next?: string;
}

/** Text shown around a scenario (objectives, activities, mistakes). */
export interface ScenarioText {
  slug: string;
  title: string;
  short: string;
  summary: string;
  objectives: string[];
  explore: string[];
  mistakes: { title: string; text: string }[];
}

export interface Scenario extends ScenarioText {
  spec: ScenarioSpec;
  /** Reference program with the default input values. */
  source: string;
  /** Column headings of the dry-run or call-history table. */
  columns: string[];
  tableTitle: string;
  /** Heading of the object panel (L02 to L05); no panel when absent. */
  heapTitle?: string;
  flow?: FlowNode[];
  build: (inputs: Inputs) => Step<ExecState>[];
}

/** Hard limit on the number of steps of one trace (inputs are bounded well below it). */
export const MAX_STEPS = 400;
