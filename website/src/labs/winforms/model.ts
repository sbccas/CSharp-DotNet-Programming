/**
 * Shared model of the Windows Forms teaching simulations (Labs L08 and L09).
 *
 * One state (property values and an event log) drives the preview, the property and event inspectors and the
 * generated C# code, so the panels cannot disagree. Everything here is pure and deterministic. It is a browser
 * model, not Windows Forms: what it claims is checked by scripts/verify-winforms-lab.mjs, which compiles the
 * generated code, performs the same operations on real controls and compares events and values.
 *
 * Only erasable TypeScript is used, so that the verification script can import this file directly in Node.
 */
export type Value = string | number | boolean;
export type Values = Record<string, Value>;

export interface Prop {
  /** Key in Values. */
  name: string;
  kind: 'text' | 'bool' | 'int' | 'enum';
  def: Value;
  min?: number;
  max?: number;
  maxLength?: number;
  options?: string[];
  /** Shown in the inspector under this label (default: name). */
  label?: string;
  /** C# assignment with {v} replaced by the literal; defaults to "<control>.<name> = {v};". */
  cs?: string;
  /** C# expression that reads the value back from the real control (used by the verification). */
  read?: string;
  /** Event raised by the control when this property changes to a different value. */
  raises?: string;
}

export interface Fired {
  event: string;
  source?: string;
  /** Type of the EventArgs object of the handler. */
  args?: string;
}

export interface LogEntry extends Required<Fired> {
  before: string;
  after: string;
}

export interface Change {
  values?: Values;
  events?: Fired[];
  /** A simulated dialog to show (teaching picture, never a real operating-system dialog). */
  dialog?: { title: string; message: string; buttons: string[]; kind: string } | null;
  /** Text the calling code writes itself (for example after a cancelled dialog). */
  result?: string;
}

export interface Act {
  id: string;
  label: string;
  /** What the operation does in the model. */
  run: (v: Values, arg: string) => Change;
  /** C# that performs the same operation on the real control, for the verification harness. */
  cs: (v: Values, arg: string) => string;
  /** Choices for actions with an argument (items, buttons of a dialog). */
  choices?: (v: Values) => string[];
  /** Free text argument (typing). */
  typed?: boolean;
  /** Offered only while a dialog is open (true) or only while none is open (default). */
  inDialog?: boolean;
}

export interface Scenario {
  slug: string;
  topic: string;
  /** Variable name and C# type of the main control. */
  control: { name: string; type: string };
  preview: string;
  props: Prop[];
  /** Values that are state but not designer properties (selection, counters). */
  runtime?: Values;
  actions: Act[];
  /** Events the demonstration listens to, with the handler's EventArgs type. */
  events: Record<string, string>;
  /** Short text of what the handler of an event writes, or null when it only logs. */
  handler: (event: string, v: Values) => string | null;
  /** C# body of the handler of an event (writes to lblResult), or null. */
  handlerCs: (event: string, v: Values) => string | null;
  /** Keeps a value inside limits that depend on other values (for example Value <= Maximum). */
  limit?: (name: string, value: Value, v: Values) => Value;
  /** Further changes a property change causes in the real control (for example Maximum lowering Value). */
  cascade?: (name: string, v: Values) => Change;
  /** Extra fields of the generated form. */
  fields?: string[];
  /** Extra methods of the generated form. */
  methods?: string[];
  /** C# that reproduces run-time state (added items, selection) after the properties are assigned. */
  restore?: (v: Values) => string[];
  /** C# expressions that read run-time state back from the real control, used by the verification. */
  reads?: Record<string, string>;
  /** Result text already written when the form appears (a control that raises an event while it loads). */
  initialResult?: string;
  /** Statements that create the control and fill it, before properties are assigned. */
  setup: string[];
  /** Operation sequences used by the verification: "set:Prop=value" or "act:id=arg". */
  checks: string[][];
  explanation: string;
  explore: string[];
  mistakes: { title: string; text: string }[];
  predict: { question: string; options: string[]; answer: number; why: string };
  walkthrough?: { op: string; title: string; text: string }[];
}

export interface SimState {
  values: Values;
  log: LogEntry[];
  result: string;
  dialog: Change['dialog'];
}

export function initialState(s: Scenario): SimState {
  return {
    values: { ...Object.fromEntries(s.props.map((p) => [p.name, p.def])), ...s.runtime },
    log: [],
    result: s.initialResult ?? '',
    dialog: null,
  };
}

const RESERVED = new Set(
  'abstract as base bool break byte case catch char checked class const continue decimal default delegate do double else enum event explicit extern false finally fixed float for foreach goto if implicit in int interface internal is lock long namespace new null object operator out override params private protected public readonly ref return sbyte sealed short sizeof stackalloc static string struct switch this throw true try typeof uint ulong unchecked unsafe ushort using virtual void volatile while'.split(
    ' ',
  ),
);
/** A control name the lab accepts as a C# identifier. */
export const validIdentifier = (s: string): boolean => /^[A-Za-z_][A-Za-z0-9_]{0,29}$/.test(s) && !RESERVED.has(s);

/** A safe, bounded value for a property, or undefined when the input is not acceptable. */
export function clean(p: Prop, raw: Value): Value | undefined {
  if (p.kind === 'bool') return raw === true || raw === 'true' ? true : raw === false || raw === 'false' ? false : undefined;
  if (p.kind === 'int') {
    const n = typeof raw === 'number' ? raw : /^-?\d{1,6}$/.test(String(raw).trim()) ? Number(raw) : NaN;
    return Number.isInteger(n) ? Math.min(p.max ?? 1000, Math.max(p.min ?? 0, n)) : undefined;
  }
  if (p.kind === 'enum') return p.options!.includes(String(raw)) ? String(raw) : undefined;
  return String(raw).slice(0, p.maxLength ?? 60);
}

/** C# string literal with every character that needs it escaped. */
export function literal(s: string): string {
  let out = '';
  for (const c of s) {
    const code = c.charCodeAt(0);
    if (c === '\\' || c === '"') out += `\\${c}`;
    else if (c === '\n') out += '\\n';
    else if (c === '\r') out += '\\r';
    else if (c === '\t') out += '\\t';
    else if (code < 32 || (code >= 127 && code < 160) || code === 0x2028 || code === 0x2029)
      out += `\\u${code.toString(16).padStart(4, '0')}`;
    else out += c;
  }
  return `"${out}"`;
}

const show = (v: Values, keys: string[]) => keys.map((k) => `${k}=${v[k]}`).join(', ');

function commit(s: Scenario, state: SimState, change: Change): SimState {
  const values = { ...state.values, ...change.values };
  const changed = Object.keys(values).filter((k) => values[k] !== state.values[k]);
  let result = change.result ?? state.result;
  const entries: LogEntry[] = (change.events ?? [])
    .filter((e) => e.event in s.events)
    .map((e) => {
      const text = s.handler(e.event, values);
      if (text !== null) result = text;
      return {
        event: e.event,
        source: e.source ?? s.control.name,
        args: e.args ?? s.events[e.event],
        before: changed.length ? show(state.values, changed) : 'unchanged',
        after: changed.length ? show(values, changed) : 'unchanged',
      };
    });
  return { values, log: [...state.log, ...entries].slice(-40), result, dialog: change.dialog === undefined ? state.dialog : change.dialog };
}

/** Change one property through the inspector. Unknown or invalid input changes nothing. */
export function setProp(s: Scenario, state: SimState, name: string, raw: Value): SimState {
  const p = s.props.find((x) => x.name === name);
  const cleaned = p && clean(p, raw);
  const value = cleaned === undefined ? undefined : (s.limit?.(name, cleaned, state.values) ?? cleaned);
  if (!p || value === undefined || value === state.values[name]) return state;
  const extra = s.cascade?.(name, { ...state.values, [name]: value });
  return commit(s, state, {
    values: { [name]: value, ...extra?.values },
    events: [...(p.raises ? [{ event: p.raises }] : []), ...(extra?.events ?? [])],
  });
}

export function act(s: Scenario, state: SimState, id: string, arg = ''): SimState {
  const a = s.actions.find((x) => x.id === id);
  if (!a || Boolean(a.inDialog) !== Boolean(state.dialog)) return state;
  return commit(s, state, a.run(state.values, arg.slice(0, 40)));
}

/** "set:Text=Hello" or "act:click" / "act:select=1" */
export function parseOp(op: string): { kind: string; name: string; arg: string } {
  const [kind, rest = ''] = [op.slice(0, op.indexOf(':')), op.slice(op.indexOf(':') + 1)];
  const i = rest.indexOf('=');
  return { kind, name: i < 0 ? rest : rest.slice(0, i), arg: i < 0 ? '' : rest.slice(i + 1) };
}

export function applyOp(s: Scenario, state: SimState, op: string): SimState {
  const o = parseOp(op);
  return o.kind === 'set' ? setProp(s, state, o.name, o.arg) : act(s, state, o.name, o.arg);
}

export const replay = (s: Scenario, ops: string[]): SimState => ops.reduce((st, op) => applyOp(s, st, op), initialState(s));

/** C# for the value of a property. */
export function csValue(p: Prop, v: Value): string {
  if (p.kind === 'bool') return String(v);
  if (p.kind === 'int') return String(v);
  if (p.kind === 'enum') {
    if (p.cs) return String(v); // the template names the enum type itself
    if (p.name === 'ForeColor' || p.name === 'BackColor') return `Color.${v}`;
    return `${p.name === 'Dock' ? 'DockStyle' : p.name}.${v}`;
  }
  return literal(String(v));
}

export function csAssign(s: Scenario, p: Prop, v: Value, name = s.control.name): string {
  return (p.cs ?? `{c}.${p.name} = {v};`).replaceAll('{c}', name).replaceAll('{v}', csValue(p, v));
}

export const handlerName = (name: string, event: string): string => `${name === 'this' ? 'LabForm' : name}_${event}`;

const hasName = (s: Scenario): boolean => !['Form', 'System.Windows.Forms.Timer'].includes(s.control.type);

/**
 * Illustrative C# for the present configuration: creation, property assignments, subscriptions and handlers.
 * It is generated from the state only; text typed by the student is always written as an escaped string literal
 * and is never executed.
 */
export function generateCode(s: Scenario, v: Values, controlName = s.control.name): string {
  const name = validIdentifier(controlName) ? controlName : s.control.name;
  const rename = (t: string) => t.replaceAll('{c}', name);
  const events = Object.keys(s.events);
  const assigns = s.props.filter((p) => p.cs !== '').map((p) => csAssign(s, p, v[p.name], name));
  const lines = [
    'using System;',
    ...(s.fields?.some((f) => f.includes('Dictionary<')) ? ['using System.Collections.Generic;'] : []),
    'using System.Drawing;',
    ...(s.methods?.some((m) => m.includes('PrintDocument')) ? ['using System.Drawing.Printing;'] : []),
    ...(s.methods?.some((m) => m.includes('Path.')) ? ['using System.IO;'] : []),
    'using System.Windows.Forms;',
    '',
    'public class LabForm : Form',
    '{',
    '    private readonly Label lblResult = new Label { AutoSize = true, Dock = DockStyle.Bottom };',
    ...(s.control.type === 'Form' ? [] : [`    private ${s.control.type} ${name} = null!;`]),
    ...(s.fields ?? []).map((l) => `    ${l}`),
    '',
    '    public LabForm()',
    '    {',
    ...s.setup.map((l) => `        ${rename(l)}`),
    ...(hasName(s) ? [`        ${name}.Name = ${literal(name)};`] : []),
    ...assigns.map((l) => `        ${l}`),
    ...(s.restore?.(v) ?? []).map((l) => `        ${rename(l)}`),
    ...events.map((e) => `        ${name}.${e} += ${handlerName(name, e)};`),
    '        Controls.Add(lblResult);',
    '    }',
    '',
    ...events.flatMap((e) => [
      `    private void ${handlerName(name, e)}(object? sender, ${s.events[e]} e)`,
      '    {',
      ...rename(s.handlerCs(e, v) ?? `// ${e}: respond here`)
        .split('\n')
        .map((l) => `        ${l}`),
      '    }',
      '',
    ]),
  ];
  for (const m of s.methods ?? []) {
    lines.splice(lines.length - 1, 0, '', ...m.split('\n').map((l) => `    ${l}`));
  }
  if (s.control.type === 'MarkEntry') lines.push('}', '', ...MARK_ENTRY, '');
  else lines[lines.length - 1] = '}';
  return lines.join('\n');
}

/** The small user control used by the user-control demonstration. */
const MARK_ENTRY = [
  'public class MarkEntry : UserControl',
  '{',
  '    private readonly Label lblSubject = new Label { Width = 100, Location = new Point(3, 7) };',
  '    private readonly TextBox txtMark = new TextBox { Width = 60, Location = new Point(110, 4) };',
  '    public event EventHandler? MarkChanged;',
  '',
  '    public MarkEntry()',
  '    {',
  '        Size = new Size(180, 32);',
  '        txtMark.TextChanged += (s, e) => MarkChanged?.Invoke(this, EventArgs.Empty);',
  '        Controls.Add(lblSubject);',
  '        Controls.Add(txtMark);',
  '    }',
  '',
  '    [System.ComponentModel.DesignerSerializationVisibility(System.ComponentModel.DesignerSerializationVisibility.Visible)]',
  '    public string Subject { get => lblSubject.Text; set => lblSubject.Text = value; }',
  '    [System.ComponentModel.DesignerSerializationVisibility(System.ComponentModel.DesignerSerializationVisibility.Hidden)]',
  '    public string Mark { get => txtMark.Text; set => txtMark.Text = value; }',
  '}',
];

// ---- shared property definitions ----
const COLORS = ['Black', 'White', 'Navy', 'DarkRed', 'DarkGreen', 'LightYellow', 'LightBlue', 'Gainsboro'];
export const P = {
  text: (def: string, maxLength = 60): Prop => ({ name: 'Text', kind: 'text', def, maxLength, raises: 'TextChanged', read: '{c}.Text' }),
  enabled: (): Prop => ({ name: 'Enabled', kind: 'bool', def: true, raises: 'EnabledChanged', read: '{c}.Enabled' }),
  visible: (): Prop => ({ name: 'Visible', kind: 'bool', def: true, raises: 'VisibleChanged', read: '{c}.Visible' }),
  width: (def: number, max = 320): Prop => ({ name: 'Width', kind: 'int', def, min: 40, max, raises: 'SizeChanged', read: '{c}.Width' }),
  left: (def: number): Prop => ({ name: 'Left', kind: 'int', def, min: 0, max: 200, raises: 'LocationChanged', read: '{c}.Left' }),
  top: (def: number): Prop => ({ name: 'Top', kind: 'int', def, min: 0, max: 120, raises: 'LocationChanged', read: '{c}.Top' }),
  fore: (def = 'Black'): Prop => ({ name: 'ForeColor', kind: 'enum', def, options: COLORS, raises: 'ForeColorChanged' }),
  back: (def = 'Gainsboro'): Prop => ({ name: 'BackColor', kind: 'enum', def, options: COLORS, raises: 'BackColorChanged' }),
  fontSize: (): Prop => ({
    name: 'FontSize',
    label: 'Font size',
    kind: 'int',
    def: 9,
    min: 8,
    max: 20,
    raises: 'FontChanged',
    cs: '{c}.Font = new Font("Segoe UI", {v});',
  }),
  int: (name: string, def: number, min: number, max: number, raises?: string): Prop => ({
    name,
    kind: 'int',
    def,
    min,
    max,
    raises,
    read: `{c}.${name}`,
  }),
  bool: (name: string, def: boolean, raises?: string): Prop => ({ name, kind: 'bool', def, raises, read: `{c}.${name}` }),
  choice: (name: string, def: string, options: string[], raises?: string, cs?: string): Prop => ({
    name,
    kind: 'enum',
    def,
    options,
    raises,
    cs,
  }),
};
