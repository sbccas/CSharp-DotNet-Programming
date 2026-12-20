/**
 * Conceptual memory model for the labs L02 to L05: variables plus the objects they refer to (arrays,
 * collections, class instances, boxes). It extends the Tracer, so one snapshot still drives every
 * panel. It is a TEACHING MODEL: object numbers are labels, not addresses, and nothing here says
 * where the CLR really keeps a value.
 *
 * Every step that stands for one executed statement also produces a record in the format of
 * lab-sources/tools/Recorder.cs. tests/unit/lab-memory-verification.test.ts compares the records
 * with recordings of the real programs, statement by statement.
 */
import { encodeText } from '../../../scripts/lib/lab-programs.mjs';
import { Tracer, type StepOptions } from './tracer';
import type {
  BitRow,
  CellMark,
  EndedBy,
  ExecState,
  HeapCell,
  HeapKind,
  HeapView,
  Inputs,
  PredictPrompt,
  Scenario,
  ScenarioSpec,
  ScenarioText,
  VarKind,
} from './types';

/** Text that is shown exactly as given (double, decimal, char, struct and typed values). */
export class Raw {
  constructor(readonly text: string) {}
}
export const raw = (text: string): Raw => new Raw(text);
/** A reference to an object of the model. */
export class Ref {
  constructor(readonly id: number) {}
}
export type Val = number | bigint | string | boolean | null | Raw | Ref;

export interface Obj {
  id: number;
  kind: HeapKind;
  /** Type as C# writes it, without sizes: "int[]", "List<int>", "Student". */
  type: string;
  rows: Val[][];
  /** Dictionary and Hashtable keys, or field names of an object. */
  keys: Val[];
  capacity?: number;
}

const ARROW = '→ object ';
/** Value as shown in the variable table and as C# would print it (strings in quotes). */
export function show(v: Val): string {
  if (v === null) return 'null';
  if (v instanceof Raw) return v.text;
  if (v instanceof Ref) return `${ARROW}${v.id}`;
  if (typeof v === 'string') return `"${v}"`;
  if (typeof v === 'boolean') return v ? 'True' : 'False';
  return String(v);
}
const refId = (text: string): number | null => (text.startsWith(ARROW) ? Number(text.slice(ARROW.length)) : null);

type RecKind = 'E' | 'S' | 'N' | 'J' | 'R' | 'X';

export interface MemStep extends Partial<Omit<StepOptions, 'explanation' | 'condition'>> {
  /** Text at the start of (or inside) the source line; `nth` picks a later match. */
  code?: string;
  nth?: number;
  title?: string;
  /** Kind of the real statement record; false for a purely explanatory step. Default: S. */
  rec?: RecKind | false;
  row?: (string | number)[];
  bits?: BitRow[];
}

export class MemTracer extends Tracer {
  private readonly objects = new Map<number, Obj>();
  private marks = new Map<string, CellMark>();
  private tracked: { obj: number; name: string }[] = [];
  private printed = 0;
  private returned: Val | undefined;
  private thrownLine = 0;

  // ---- objects ----------------------------------------------------------------------------------------
  private alloc(kind: HeapKind, type: string, rows: Val[][], keys: Val[] = [], capacity?: number): Ref {
    const id = this.objects.size + 1;
    this.objects.set(id, { id, kind, type, rows: rows.map((r) => [...r]), keys: [...keys], capacity });
    return new Ref(id);
  }
  array = (elem: string, items: Val[]): Ref => this.alloc('array', `${elem}[]`, [items]);
  matrix = (elem: string, rows: Val[][]): Ref => this.alloc('matrix', `${elem}[,]`, rows);
  list = (elem: string): Ref => this.alloc('list', `List<${elem}>`, [[]], [], 0);
  dictionary = (key: string, value: string): Ref => this.alloc('dictionary', `Dictionary<${key},${value}>`, [[]]);
  collection = (kind: 'stack' | 'queue' | 'set', elem: string): Ref =>
    this.alloc(kind, `${{ stack: 'Stack', queue: 'Queue', set: 'HashSet' }[kind]}<${elem}>`, [[]]);
  arrayList = (): Ref => this.alloc('arraylist', 'ArrayList', [[]], [], 0);
  hashtable = (): Ref => this.alloc('hashtable', 'Hashtable', [[]]);
  object = (type: string, fields: [string, Val][]): Ref =>
    this.alloc(
      'object',
      type,
      [fields.map((f) => f[1])],
      fields.map((f) => f[0]),
    );
  box = (type: string, value: Val): Ref => this.alloc('box', type, [[value]]);

  obj(r: Ref): Obj {
    const o = this.objects.get(r.id);
    if (!o) throw new Error(`No object ${r.id}`);
    return o;
  }
  /** Elements of a one-row object (array, list, stack, queue, set, dictionary values, fields). */
  items = (r: Ref): Val[] => this.obj(r).rows[0];
  mark(r: Ref, column: number, mark: CellMark, row = 0): void {
    this.marks.set(`${r.id}:${row}:${column}`, mark);
  }
  /** Read a cell (highlighted as read in the next step). */
  read(r: Ref, column: number, row = 0): Val {
    this.mark(r, column, 'read', row);
    return this.obj(r).rows[row][column];
  }
  /** Write a cell; `name` is how the program writes it, for the list of changes. */
  write(r: Ref, column: number, value: Val, name: string, row = 0): void {
    const cells = this.obj(r).rows[row];
    const before = column < cells.length ? show(cells[column]) : null;
    cells[column] = value;
    this.changes.push({ name, before, after: show(value) });
    this.mark(r, column, 'write', row);
  }
  /** Set a field of an object. */
  field(r: Ref, name: string, value: Val, as: string): void {
    this.write(r, this.obj(r).keys.indexOf(name), value, as);
  }
  /** List<T>.Add / ArrayList.Add as observed in real runs: an empty list grows to 4, a full one doubles. */
  grow(r: Ref): void {
    const o = this.obj(r);
    if (o.capacity === undefined || o.rows[0].length < o.capacity) return;
    const before = o.capacity;
    o.capacity = before === 0 ? 4 : before * 2;
    this.changes.push({ name: 'Capacity', before: String(before), after: String(o.capacity) });
  }
  private keyAt = (r: Ref, key: Val): number => this.obj(r).keys.findIndex((k) => k === key);
  /** dictionary[key] = value: replaces the value of an existing key, otherwise adds a pair. */
  putKey(r: Ref, key: Val, value: Val, name: string): void {
    const o = this.obj(r);
    const at = this.keyAt(r, key);
    if (at >= 0) return this.write(r, at, value, name);
    o.keys.push(key);
    this.write(r, o.keys.length - 1, value, name);
    this.mark(r, o.keys.length - 1, 'new');
  }
  markKey(r: Ref, key: Val, mark: CellMark): void {
    this.mark(r, this.keyAt(r, key), mark);
  }
  removeAt(r: Ref, index: number): void {
    this.items(r).splice(index, 1);
    this.obj(r).keys.splice(index, 1);
  }
  insert(r: Ref, index: number, value: Val): void {
    this.grow(r);
    this.items(r).splice(index, 0, value);
    this.mark(r, index, 'new');
  }
  /** Show `name` (an int variable) as a pointer into the array while it is in scope. */
  track(r: Ref, name: string): void {
    this.tracked.push({ obj: r.id, name });
  }

  untrack(name: string): void {
    this.tracked = this.tracked.filter((t) => t.name !== name);
  }

  // ---- variables --------------------------------------------------------------------------------------
  put(name: string, type: string, value: Val | undefined, kind: VarKind = 'local'): void {
    this.declare(name, type, value === undefined ? null : show(value), kind);
  }
  assign(name: string, value: Val): void {
    this.set(name, show(value));
  }
  call(method: string, call: string, args: { name: string; type: string; value: Val }[]): void {
    this.enter(
      method,
      call,
      args.map((a) => ({ ...a, value: show(a.value) })),
    );
  }

  // ---- steps ------------------------------------------------------------------------------------------
  /** Line whose text starts with `code` (ignoring indentation), otherwise a line containing it. */
  seek(code: string, nth = 1): number {
    const lines = this.source.split('\n');
    for (const hit of [(l: string) => l.trimStart().startsWith(code), (l: string) => l.includes(code)]) {
      const at = lines.flatMap((l, i) => (hit(l) ? [i + 1] : []));
      if (at.length >= nth) return at[nth - 1];
    }
    throw new Error(`Line "${code}" (match ${nth}) not found in the program`);
  }
  private lineText = (line: number): string => this.source.split('\n')[line - 1].trim();

  /** One step for the statement at `code`, after the caller has applied its effect. */
  at(code: string, explanation: string, o: MemStep = {}, condition?: ExecState['condition']): void {
    const line = o.line ?? this.seek(o.code ?? code, o.nth);
    if (o.row) this.row(o.row);
    const { code: _c, nth: _n, title, rec: _r, row: _w, bits: _b, ...rest } = o;
    void [_c, _n, _r, _w, _b];
    const own = this.lineText(line).replace(/;$/, '');
    this.step(title ?? own, { kind: 'assign', ...rest, line, explanation, condition });
    const state = this.steps[this.steps.length - 1].state;
    const rec = o.rec === undefined ? 'S' : o.rec;
    if (rec) state.rec = this.record(rec, line, condition);
    if (o.bits) state.bits = o.bits;
  }
  main(explanation = 'The program starts at Main.'): void {
    this.enter('Main', 'Main(args)');
    this.at('static void Main', explanation, { title: 'Program starts', kind: 'start', rec: 'E' });
  }
  /** Declaration with a value: `type name = value;`. */
  let(name: string, type: string, value: Val, explanation: string, o: MemStep & { var?: VarKind } = {}): void {
    const { var: kind, ...step } = o;
    this.put(name, type, value, kind);
    this.at(`${type} ${name} =`, explanation, { kind: 'declare', ...step });
  }
  /** Assignment to an existing variable: `name = value;`. */
  to(name: string, value: Val, explanation: string, o: MemStep = {}): void {
    this.assign(name, value);
    this.at(`${name} =`, explanation, o);
  }
  /** Console output of one statement. */
  print(text: string, code: string, explanation: string, o: MemStep = {}): void {
    this.out(text);
    this.at(code, explanation, { kind: 'output', title: `Print ${JSON.stringify(text.trimEnd() || 'new line')}`, ...o });
  }
  /** A tested condition. */
  test(text: string, detail: string, result: boolean, explanation: string, o: MemStep = {}): boolean {
    const condition = this.condition(text, detail, result);
    this.at(text, explanation, { kind: 'condition', title: `Test ${text}`, ...o }, condition);
    return result;
  }
  /** Loop variable of a for statement. */
  forInit(name: string, value: number, explanation: string, o: MemStep = {}): void {
    this.put(name, 'int', value, 'loop');
    this.at(`for (int ${name}`, explanation, { kind: 'loop', title: `int ${name} = ${value}`, ...o });
  }
  forNext(name: string, value: number, explanation = `${name}++ makes ${name} ${value}.`, o: MemStep = {}): void {
    this.assign(name, value);
    this.at(`for (int ${name}`, explanation, { kind: 'loop', title: `${name}++`, ...o });
  }
  /** One pass of a foreach: the loop variable receives the next element. */
  each(type: string, name: string, value: Val, explanation: string, o: MemStep = {}): void {
    this.put(name, type, value, 'loop');
    this.at(`foreach (${type} ${name}`, explanation, { kind: 'loop', title: `${name} = ${show(value)}`, ...o });
  }
  /** The foreach has no more elements. */
  eachDone(type: string, name: string, explanation = 'There are no more elements, so the foreach loop ends.'): void {
    this.at(`foreach (${type} ${name}`, explanation, { kind: 'loop', title: 'No more elements', rec: 'N' });
  }
  /** break, continue or throw: the jump is recorded before it happens. */
  jump(code: string, explanation: string, o: MemStep = {}): void {
    this.at(code, explanation, { kind: 'jump', rec: 'J', ...o });
  }

  /** An exception is thrown at the line of `code` (explanatory: the catch or the end of the program is recorded). */
  thrown(code: string, type: string, explanation: string, o: MemStep = {}): void {
    this.thrownLine = this.seek(o.code ?? code, o.nth);
    this.at(code, explanation, { kind: 'exception', title: `${type} is thrown`, rec: false, ...o });
  }
  caught(type: string, explanation: string, o: MemStep = {}): void {
    const line = this.seek(`catch (${type}`, o.nth);
    this.at(`catch (${type}`, explanation, { kind: 'jump', title: `catch (${type})`, rec: false, ...o });
    this.steps[this.steps.length - 1].state.rec = this.recordText(`K ${line} ${this.top.method} ${type} from line ${this.thrownLine}`);
  }
  /** Return from a called method; `code` is the return statement or undefined for the closing brace. */
  ret(code: string | undefined, value: Val | undefined, explanation: string, o: MemStep = {}): void {
    this.returned = value;
    const line = code ? this.seek(code) : this.closing(`${this.top.method}(`);
    this.at(code ?? '}', explanation, {
      kind: 'return',
      title: code ? undefined : `End of ${this.top.method}`,
      line,
      returning: value === undefined ? undefined : show(value),
      rec: 'R',
      ...o,
    });
    this.returned = undefined;
    this.leave(value === undefined ? undefined : show(value));
  }
  end(explanation = 'Main reaches its closing brace and the program ends.'): void {
    this.at('}', explanation, { title: 'Program ends', kind: 'end', line: this.closing('static void Main'), rec: 'R', done: true });
  }
  /** The program stops with an unhandled exception. */
  crash(code: string, by: EndedBy, explanation: string, o: MemStep = {}): void {
    this.at(code, explanation, { kind: 'exception', title: `Program stops: ${by.type}`, rec: 'X', done: true, ...o });
    const state = this.steps[this.steps.length - 1].state;
    state.endedBy = by;
    state.rec = `X ${state.line} ${by.type} | `;
  }

  override step(title: string, o: StepOptions): void {
    super.step(title, o);
    const state = this.steps[this.steps.length - 1].state;
    state.heap = this.heapView();
    this.marks = new Map();
  }

  /** Attach the prediction question to the step that was recorded last. */
  predictLast(predict: PredictPrompt): void {
    this.steps[this.steps.length - 1].state.predict = predict;
  }

  // ---- views and records ------------------------------------------------------------------------------
  private label(o: Obj, column: number, row: number): string {
    switch (o.kind) {
      case 'matrix':
        return `${row},${column}`;
      case 'dictionary':
      case 'hashtable':
        return show(o.keys[column]);
      case 'object':
        return String(o.keys[column]);
      case 'stack':
        return column === 0 ? 'top' : '';
      case 'queue':
        return column === 0 ? 'front' : column === o.rows[0].length - 1 ? 'back' : '';
      case 'set':
      case 'box':
        return '';
      default:
        return String(column);
    }
  }
  private captionOf(o: Obj): string {
    const n = o.rows[0]?.length ?? 0;
    switch (o.kind) {
      case 'array':
        return `Length ${n}`;
      case 'matrix':
        return `${o.rows.length} rows, ${n} columns, Length ${o.rows.length * n}`;
      case 'list':
      case 'arraylist':
        return `Count ${n}, Capacity ${o.capacity}`;
      case 'object':
        return 'object';
      case 'box':
        return `boxed ${o.type}`;
      default:
        return `Count ${n}`;
    }
  }
  private heapView(): HeapView[] {
    const names = new Map<number, string[]>();
    const add = (id: number, name: string) => names.set(id, [...(names.get(id) ?? []), name]);
    const reachable = new Set<number>();
    const visit = (id: number) => {
      if (reachable.has(id)) return;
      reachable.add(id);
      for (const row of this.objects.get(id)!.rows) for (const v of row) if (v instanceof Ref) visit(v.id);
    };
    for (const f of this.stack)
      for (const v of f.vars) {
        const id = v.value === null ? null : refId(v.value);
        if (id === null) continue;
        add(id, this.stack.length > 1 ? `${v.name} (${f.method})` : v.name);
        visit(id);
      }
    for (const o of this.objects.values()) {
      const own = names.get(o.id)?.[0]?.replace(/ \(.*$/, '');
      if (!reachable.has(o.id) || !own) continue;
      o.rows.forEach((row, r) =>
        row.forEach((v, c) => {
          if (v instanceof Ref) add(v.id, o.kind === 'object' ? `${own}.${this.label(o, c, r)}` : `${own}[${this.label(o, c, r)}]`);
        }),
      );
    }
    return [...this.objects.values()].map((o) => ({
      id: o.id,
      kind: o.kind,
      type: o.type,
      caption: this.captionOf(o),
      rows: o.rows.map((row, r) =>
        row.map((v, c): HeapCell => ({
          key: this.label(o, c, r),
          value: show(v),
          ...(v instanceof Ref ? { ref: v.id } : {}),
          ...(this.marks.has(`${o.id}:${r}:${c}`) ? { mark: this.marks.get(`${o.id}:${r}:${c}`) } : {}),
        })),
      ),
      pointers: this.tracked.flatMap((t) => {
        const v = t.obj === o.id ? this.stack[this.stack.length - 1]?.vars.find((x) => x.name === t.name) : undefined;
        return v?.value && /^-?\d+$/.test(v.value) ? [{ name: t.name, index: Number(v.value) }] : [];
      }),
      names: names.get(o.id) ?? [],
      reachable: reachable.has(o.id),
    }));
  }

  /** Contents of a value in the recorder's notation; an object is written out only the first time. */
  private canon(text: string, ids: Map<number, number>): string {
    const id = refId(text);
    if (id === null) return text;
    const seen = ids.get(id);
    if (seen) return `@${seen}`;
    const n = ids.size + 1;
    ids.set(id, n);
    const o = this.objects.get(id)!;
    const cells = (row: Val[]) => row.map((v) => this.canon(show(v), ids)).join(',');
    const row = o.rows[0] ?? [];
    switch (o.kind) {
      case 'array':
        return `@${n} ${o.type.replace('[]', `[${row.length}]`).replace(/^(\w+)\[(\d+)\]\[\]$/, '$1[][$2]')}{${cells(row)}}`;
      case 'matrix':
        return `@${n} ${o.type.slice(0, -3)}[${o.rows.length},${row.length}]{${o.rows.map(cells).join('|')}}`;
      case 'list':
      case 'arraylist':
        return `@${n} ${o.type}#${row.length}/${o.capacity}{${cells(row)}}`;
      case 'hashtable':
        return `@${n} ${o.type}#${row.length}{${row
          .map((v, i) => `${show(o.keys[i])}:${show(v)}`)
          .sort()
          .join(',')}}`;
      case 'dictionary':
        return `@${n} ${o.type}#${row.length}{${row.map((v, i) => `${show(o.keys[i])}:${this.canon(show(v), ids)}`).join(',')}}`;
      case 'object':
        return `@${n} ${o.type}{${row.map((v, i) => `${String(o.keys[i])}=${this.canon(show(v), ids)}`).join(',')}}`;
      case 'box':
        return `@${n} box ${o.type}{${show(row[0])}}`;
      default:
        return `@${n} ${o.type}#${row.length}{${cells(row)}}`;
    }
  }
  private recordText(head: string): string {
    const ids = new Map<number, number>();
    const vars = this.top.vars.flatMap((v) => {
      const text = this.get(v.name);
      return text === null ? [] : [`${v.name}=${this.canon(text, ids)}`];
    });
    if (this.returned !== undefined) vars.push(`return=${this.canon(show(this.returned), ids)}`);
    const text = this.output.slice(this.printed);
    this.printed = this.output.length;
    return `${head} | ${vars.join('; ')}${text ? ` | > ${encodeText(text)}` : ''}`;
  }
  private record(kind: RecKind, line: number, condition?: ExecState['condition']): string {
    if (condition) return this.recordText(`C ${line} ${this.top.method} ${condition.text} = ${condition.result ? 'True' : 'False'}`);
    return this.recordText(`${kind} ${line} ${this.top.method}`);
  }
}

/** One scenario model of the labs L02 to L05. */
export interface MemModel {
  source: string;
  /** Column headings of the trace table; no table when empty. */
  columns?: string[];
  tableTitle?: string;
  /** Heading of the object panel; the panel is left out when the program creates no objects. */
  heapTitle?: string;
  build: (m: MemTracer, v: Inputs) => void;
}

/** Combine texts, specs and models; a scenario that lacks one of them is an error. */
export function memScenarios(labId: string, texts: ScenarioText[], specs: ScenarioSpec[], models: Record<string, MemModel>): Scenario[] {
  return texts.map((text) => {
    const spec = specs.find((s) => s.slug === text.slug);
    const model = models[text.slug];
    if (!spec || !model) throw new Error(`Incomplete ${labId} scenario ${text.slug}`);
    return {
      ...text,
      spec,
      source: model.source,
      columns: model.columns ?? [],
      tableTitle: model.tableTitle ?? 'Dry-run table',
      heapTitle: model.heapTitle,
      build: (inputs: Inputs) => {
        const m = new MemTracer(model.source);
        model.build(m, inputs);
        return m.finish();
      },
    };
  });
}
