/**
 * Browser picture of the control under study. It is drawn with HTML to teach behaviour; it is not a Windows
 * Forms control and does not look exactly like one. Every change goes through the shared model.
 */
import { useEffect, useId, useRef } from 'react';
import type { Scenario, SimState, Value } from '../../../labs/winforms/model';

export interface PreviewProps {
  s: Scenario;
  state: SimState;
  run: (id: string, arg?: string) => void;
  set: (name: string, value: Value) => void;
}

const box = 'border border-neutral-500 bg-white text-neutral-900';
const winButton = 'rounded-sm border border-neutral-500 bg-neutral-100 px-3 py-1 text-neutral-900 disabled:text-neutral-500';
const list = (v: unknown) => String(v).split('|').filter(Boolean);
const ROWS = [
  ['Asha', '78'],
  ['Ravi', '64'],
  ['Meera', '91'],
];

function Body({ s, state, run, set }: PreviewProps) {
  const id = useId();
  const v = state.values;
  const off = v.Enabled === false;
  const hidden = v.Visible === false;
  const gone = <p className="text-sm text-neutral-700 italic">The control is hidden (Visible = false).</p>;
  const opener = (action: string, label: string) => (
    <button
      key={action}
      type="button"
      className={winButton}
      disabled={!!state.dialog}
      onClick={() => run(action)}
      data-preview-open={action}
    >
      {label}
    </button>
  );
  switch (s.preview) {
    case 'form':
      return (
        <button type="button" className="h-32 w-full cursor-pointer text-left text-sm text-neutral-700" onClick={() => run('click')}>
          Empty form area (click it)
        </button>
      );
    case 'textbox':
      return hidden ? (
        gone
      ) : (
        <input
          className={`${box} w-56 px-2 py-1`}
          aria-label={s.control.name}
          type={v.UseSystemPasswordChar ? 'password' : 'text'}
          autoComplete="off"
          value={String(v.Text)}
          readOnly={v.ReadOnly === true}
          disabled={off}
          onChange={(e) => {
            const next = e.target.value;
            if (next.startsWith(String(v.Text))) run('type', next.slice(String(v.Text).length));
          }}
          data-preview-input
        />
      );
    case 'label':
      return hidden ? (
        gone
      ) : (
        <span style={{ color: String(v.ForeColor), background: String(v.BackColor), fontSize: `${Number(v.FontSize) * 1.34}px` }}>
          {String(v.Text)}
        </span>
      );
    case 'button':
      return hidden ? (
        gone
      ) : (
        <div className="relative h-44">
          <button
            type="button"
            className={`${winButton} absolute overflow-hidden whitespace-nowrap`}
            style={{
              left: Number(v.Left),
              top: Number(v.Top),
              width: Number(v.Width),
              maxWidth: '100%',
              color: off ? undefined : String(v.ForeColor),
              background: String(v.BackColor),
              fontSize: `${Number(v.FontSize) * 1.34}px`,
            }}
            disabled={off}
            onClick={() => run('click')}
            data-preview-button
          >
            {String(v.Text)}
          </button>
        </div>
      );
    case 'listbox':
    case 'combobox': {
      const isList = s.preview === 'listbox';
      if (hidden) return gone;
      return (
        <select
          className={`${box} px-1 py-0.5`}
          style={{ width: Number(v.Width), maxWidth: '100%' }}
          aria-label={s.control.name}
          size={isList ? 4 : undefined}
          disabled={off}
          value={list(v.Items)[Number(v.SelectedIndex)] ?? ''}
          onChange={(e) => run('select', e.target.value)}
          data-preview-list
        >
          {!isList && <option value="" disabled />}
          {list(v.Items).map((x, i) => (
            <option key={`${x}-${i}`} value={x}>
              {x}
            </option>
          ))}
        </select>
      );
    }
    case 'checkbox':
    case 'radiobutton': {
      const radio = s.preview === 'radiobutton';
      return (
        <div className="space-y-2">
          <label className="flex items-center gap-2">
            <input
              type={radio ? 'radio' : 'checkbox'}
              name={radio ? `${id}-group` : undefined}
              checked={v.Checked === true}
              disabled={off}
              onChange={() => undefined}
              onClick={() => run('click')}
              data-preview-check
            />
            {String(v.Text)}
          </label>
          {radio && (
            <label className="flex items-center gap-2">
              <input type="radio" name={`${id}-group`} checked={v.Checked !== true && state.log.length > 0} onChange={() => run('other')} />
              UPI
            </label>
          )}
        </div>
      );
    }
    case 'picturebox': {
      const mode = String(v.SizeMode);
      const W = Number(v.Width);
      const [w, h] = mode === 'StretchImage' ? [W, 100] : mode === 'Zoom' ? [Math.min(W, 150), Math.min(W, 150) / 1.5] : [60, 40];
      const centred = mode === 'CenterImage' || mode === 'Zoom';
      return hidden ? (
        gone
      ) : (
        <button
          type="button"
          className="border border-neutral-600"
          style={{ width: W, height: 100, maxWidth: '100%' }}
          onClick={() => run('click')}
        >
          <svg viewBox={`0 0 ${W} 100`} width="100%" height="100%" role="img" aria-label={`Drawing shown with SizeMode ${mode}`}>
            <svg
              x={centred ? (W - w) / 2 : 0}
              y={centred ? (100 - h) / 2 : 0}
              width={w}
              height={h}
              viewBox="0 0 60 40"
              preserveAspectRatio="none"
            >
              <rect width="60" height="40" fill="#bfdbfe" />
              <circle cx="14" cy="11" r="6" fill="#f59e0b" />
              <path d="M0 40 L22 18 L36 32 L45 24 L60 40 Z" fill="#166534" />
            </svg>
          </svg>
        </button>
      );
    }
    case 'linklabel':
      return (
        <button
          type="button"
          className={`underline ${off ? 'text-neutral-500' : v.LinkVisited ? 'text-purple-800' : 'text-blue-700'}`}
          disabled={off}
          onClick={() => run('click')}
          data-preview-link
        >
          {String(v.Text)}
        </button>
      );
    case 'scrollbar': {
      const span = Number(v.Maximum) + 1;
      return (
        <div className="flex items-center gap-1" style={{ maxWidth: 260 }}>
          <button type="button" className={winButton} disabled={off} onClick={() => run('left')} aria-label="Scroll left">
            ◀
          </button>
          <div className="relative h-6 flex-1 overflow-hidden border border-neutral-500 bg-neutral-100" aria-hidden="true">
            <div
              className="absolute top-0 h-full bg-neutral-500"
              style={{ width: `${(Number(v.LargeChange) / span) * 100}%`, left: `${(Number(v.Value) / span) * 100}%` }}
            />
          </div>
          <button type="button" className={winButton} disabled={off} onClick={() => run('arrow')} aria-label="Scroll right">
            ▶
          </button>
          <output className="w-10 text-right font-mono">{String(v.Value)}</output>
        </div>
      );
    }
    case 'timer':
      return (
        <div className="space-y-3">
          <progress className="w-52" max={10} value={Math.min(10, Number(v.Ticks))} aria-label="Ticks, up to 10" />
          <p className="text-sm">
            The timer itself is invisible. It is {v.Enabled ? `running: one Tick every ${String(v.Interval)} ms` : 'stopped'}.
          </p>
          <button type="button" className={winButton} onClick={() => run('tick')} data-preview-tick>
            Let {String(v.Interval)} ms pass
          </button>
        </div>
      );
    case 'panel': {
      const border =
        v.BorderStyle === 'None'
          ? ''
          : v.BorderStyle === 'Fixed3D'
            ? 'border-2 border-neutral-500 [border-style:inset]'
            : 'border border-neutral-700';
      return hidden ? (
        gone
      ) : (
        <div className={`relative h-24 ${border}`} style={{ width: Number(v.Width), maxWidth: '100%' }}>
          <button type="button" className={`${winButton} absolute top-2 left-2`} disabled={off}>
            Inside
          </button>
          <button type="button" className="absolute right-1 bottom-1 text-xs text-neutral-700 underline" onClick={() => run('click')}>
            Click empty panel area
          </button>
        </div>
      );
    }
    case 'listview': {
      const cell = v.GridLines && v.View === 'Details' ? 'border border-neutral-400 px-2 py-0.5' : 'px-2 py-0.5';
      return (
        <table className={`${box} w-64 text-left`} data-preview-rows>
          <caption className="sr-only">ListView in {String(v.View)} view</caption>
          {v.View === 'Details' && (
            <thead className="bg-neutral-100">
              <tr>
                <th className={cell}>Name</th>
                <th className={cell}>Marks</th>
              </tr>
            </thead>
          )}
          <tbody>
            {ROWS.map((r, i) => (
              <tr key={r[0]} className={v.Selected === i ? 'bg-blue-100' : ''}>
                <td className={cell}>
                  <button
                    type="button"
                    className="w-full text-left"
                    disabled={off}
                    aria-pressed={v.Selected === i}
                    onClick={() => run('select', r[0])}
                  >
                    {r[0]}
                  </button>
                </td>
                {v.View === 'Details' && <td className={cell}>{r[1]}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      );
    }
    case 'treeview': {
      const node = (name: string) => (
        <button
          type="button"
          className={`px-1 ${v.Selected === name ? 'bg-blue-100' : ''}`}
          disabled={off}
          aria-pressed={v.Selected === name}
          onClick={() => run('select', name)}
        >
          {name}
        </button>
      );
      return (
        <ul className={`${box} w-56 p-2`}>
          <li>
            <button
              type="button"
              className="mr-1 w-5 border border-neutral-500"
              disabled={off}
              aria-expanded={v.Expanded === true}
              aria-label="Expand or collapse College"
              onClick={() => run('toggle')}
            >
              {v.Expanded ? '−' : '+'}
            </button>
            {v.CheckBoxes && <input type="checkbox" className="mr-1" aria-label="Check College" />}
            {node('College')}
            {v.Expanded === true && (
              <ul className="ml-7">
                {list(v.Items).map((x) => (
                  <li key={x}>
                    {v.CheckBoxes && <input type="checkbox" className="mr-1" aria-label={`Check ${x}`} />}
                    {node(x)}
                  </li>
                ))}
              </ul>
            )}
          </li>
        </ul>
      );
    }
    case 'toolbar':
      return (
        <div className="-mx-3 -mt-3 border-b border-neutral-400 bg-neutral-100 p-1">
          <button
            type="button"
            className={`rounded-sm border px-3 py-0.5 disabled:text-neutral-500 ${v.Checked ? 'border-blue-700 bg-blue-100' : 'border-transparent'}`}
            aria-pressed={v.Checked === true}
            disabled={off}
            onClick={() => run('click')}
            data-preview-tool
          >
            {String(v.Text)}
          </button>
        </div>
      );
    case 'statusbar':
      return (
        <div className="flex h-28 flex-col justify-end">
          <div className="-mx-3 border-t border-neutral-400 bg-neutral-100 p-1 text-sm">
            {hidden ? (
              <span className="text-neutral-700 italic">label hidden</span>
            ) : (
              <button type="button" className={v.Spring ? 'w-full text-center' : ''} onClick={() => run('click')}>
                {String(v.Text) || '(empty)'}
              </button>
            )}
          </div>
        </div>
      );
    case 'usercontrol':
      return (
        <div className="inline-flex flex-wrap items-center gap-2 border border-dashed border-neutral-500 p-2">
          <label htmlFor={`${id}-mark`}>{String(v.Subject)}</label>
          <input
            id={`${id}-mark`}
            className={`${box} w-20 px-2 py-1`}
            inputMode="numeric"
            autoComplete="off"
            maxLength={3}
            value={String(v.Mark)}
            onChange={(e) => set('Mark', e.target.value)}
            data-preview-input
          />
        </div>
      );
    case 'messagebox':
      return (
        <button type="button" className={winButton} disabled={!!state.dialog} onClick={() => run('click')} data-preview-button>
          {s.slug === 'messagebox' ? 'Close' : 'Show'}
        </button>
      );
    case 'files':
    case 'editor': {
      const editor = s.preview === 'editor';
      const buttons = editor
        ? [
            ['new', 'New'],
            ['open', 'Open...'],
            ['save', 'Save As...'],
          ]
        : [
            ['open', 'Open...'],
            ['save', 'Save As...'],
          ];
      return (
        <div className="space-y-2">
          {editor && (
            <p className="text-sm" data-preview-file>
              File: {String(v.File)}
              {v.Modified ? ' (not saved)' : ''}
            </p>
          )}
          <textarea
            className={`${box} h-20 w-full px-2 py-1`}
            aria-label={s.control.name}
            wrap={v.WordWrap === false ? 'off' : 'soft'}
            value={String(v.Text)}
            readOnly={!editor || !!state.dialog}
            onChange={(e) => {
              const next = e.target.value;
              if (next.startsWith(String(v.Text))) run('type', next.slice(String(v.Text).length));
            }}
            data-preview-input
          />
          <div className="flex flex-wrap gap-2">{buttons.map(([a, label]) => opener(a, label))}</div>
          <p className="text-xs text-neutral-700">Sample files are held in this page only. Your computer's files are never read.</p>
        </div>
      );
    }
    case 'font': {
      const [family, size] = String(v.Font).split(/ (?=\d+$)/);
      return (
        <div className="space-y-3">
          <p className="min-h-8" style={{ fontFamily: family, fontSize: `${Number(size) * 1.34}px` }} data-preview-sample>
            {String(v.Text)}
          </p>
          {opener('font', 'Font...')}
        </div>
      );
    }
    case 'colour':
      return (
        <div className="space-y-3">
          {hidden ? (
            gone
          ) : (
            <div className="h-16 w-48 border border-neutral-700" style={{ background: String(v.BackColor) }} data-preview-colour />
          )}
          {opener('colour', 'Colour...')}
        </div>
      );
    case 'print':
      return (
        <div className="space-y-3">
          <p data-preview-sample>{String(v.Text)}</p>
          {opener('print', 'Print...')}
        </div>
      );
    case 'menu':
      return (
        <div className="-mx-3 -mt-3 h-24 border-b border-neutral-400">
          <div className="flex gap-1 bg-neutral-100 p-1">
            <span className="px-2">View</span>
            <button
              type="button"
              className="border border-neutral-500 bg-white px-2 disabled:text-neutral-500"
              disabled={off}
              onClick={() => run('click')}
              data-preview-tool
            >
              <span aria-hidden="true">{v.Checked ? '✓ ' : ''}</span>
              {String(v.Text)}
            </button>
          </div>
        </div>
      );
    case 'context':
      return (
        <div className="space-y-2">
          <input className={`${box} w-56 px-2 py-1`} aria-label="txtNote" value={String(v.Note)} readOnly data-preview-input />
          <div className="inline-block border border-neutral-500 bg-white p-1 shadow-md">
            <p className="text-xs text-neutral-700">Context menu (shown open)</p>
            <button
              type="button"
              className="px-2 py-0.5 disabled:text-neutral-500"
              disabled={off}
              onClick={() => run('click')}
              data-preview-tool
            >
              {String(v.Text)}
            </button>
          </div>
        </div>
      );
    case 'toolstatus':
      return (
        <div className="flex h-32 flex-col justify-between">
          <div className="-mx-3 -mt-3 border-b border-neutral-400 bg-neutral-100 p-1">
            <button
              type="button"
              className={`rounded-sm border px-3 py-0.5 disabled:text-neutral-500 ${v.Checked ? 'border-blue-700 bg-blue-100' : 'border-transparent'}`}
              aria-pressed={v.Checked === true}
              disabled={off}
              onClick={() => run('click')}
              data-preview-tool
            >
              {String(v.Text)}
            </button>
          </div>
          <p className="-mx-3 border-t border-neutral-400 bg-neutral-100 px-2 py-1 text-sm" data-preview-status>
            {String(v.Status)}
          </p>
        </div>
      );
    case 'flow': {
      const down = v.FlowDirection === 'FlowDirection.TopDown';
      return (
        <div
          className={`flex h-[100px] content-start items-start overflow-hidden bg-white outline outline-neutral-400 ${down ? 'flex-col' : 'flex-row'} ${v.WrapContents ? 'flex-wrap' : 'flex-nowrap'}`}
          style={{ width: Number(v.Width) }}
          data-preview-flow
        >
          {[1, 2, 3, 4].map((n) => (
            <span key={n} className="m-[3px] h-[23px] w-[60px] shrink-0 border border-neutral-500 bg-neutral-100 text-center text-sm">
              B{n}
            </span>
          ))}
        </div>
      );
    }
    case 'groupbox':
      return hidden ? (
        gone
      ) : (
        <fieldset className="w-48 border border-neutral-500 px-3 pb-2" disabled={off}>
          <legend className="px-1">{String(v.Text)}</legend>
          {['Morning', 'Noon'].map((x) => (
            <label key={x} className={`flex items-center gap-2 ${off ? 'text-neutral-500' : ''}`}>
              <input type="radio" name={`${id}-shift`} />
              {x}
            </label>
          ))}
        </fieldset>
      );
    case 'split':
      return (
        <div className="flex h-24 border border-neutral-500" style={{ width: 280 }}>
          <div className="overflow-hidden bg-white p-1 text-sm" style={{ width: Number(v.SplitterDistance) }}>
            Panel1
          </div>
          <div className="w-1 bg-neutral-500" aria-hidden="true" />
          <div className="min-w-0 flex-1 bg-white p-1 text-sm">Panel2</div>
        </div>
      );
    case 'tabs': {
      const pages = ['Student', 'Marks', 'Summary'];
      return (
        <div>
          <div className="flex gap-px">
            {pages.map((p, i) => (
              <button
                key={p}
                type="button"
                className={`border border-neutral-500 px-3 py-0.5 text-sm ${v.Page === i ? 'border-b-white bg-white font-semibold' : 'bg-neutral-100'}`}
                aria-pressed={v.Page === i}
                onClick={() => run('tab', p)}
                data-preview-tab={p}
              >
                {p}
              </button>
            ))}
          </div>
          <p className="border border-neutral-500 bg-white p-4 text-sm">{pages[Number(v.Page)]} page</p>
        </div>
      );
    }
    case 'table':
      return (
        <div
          className="grid max-w-full items-center border border-dashed border-neutral-500"
          style={{ width: Number(v.TableWidth), gridTemplateColumns: `${Number(v.LabelColumn)}px 1fr` }}
        >
          <span className="px-1 text-sm">Name</span>
          <input className={`${box} m-[3px] min-w-0 px-1`} aria-label={s.control.name} />
        </div>
      );
    case 'dock':
    case 'anchor': {
      const anchor = s.preview === 'anchor';
      return (
        <div
          className="relative h-[100px] border border-neutral-400 bg-white"
          style={{ width: anchor ? Number(v.PanelWidth) : 220 }}
          data-preview-panel
        >
          <span
            className="absolute flex items-center justify-center overflow-hidden border border-neutral-600 bg-neutral-100 text-sm"
            style={{
              left: Number(v.Left),
              top: anchor ? 60 : Number(v.Top),
              width: Number(v.Width),
              height: anchor ? 30 : Number(v.Height),
            }}
            data-preview-item
          >
            {anchor ? 'OK' : 'Item'}
          </span>
        </div>
      );
    }
    default:
      return null;
  }
}

export default function Preview(props: PreviewProps) {
  const { s, state, run } = props;
  const v = state.values;
  const form = s.preview === 'form';
  const dialogRef = useRef<HTMLDivElement>(null);
  const open = !!state.dialog;
  useEffect(() => {
    // A walkthrough step may open a dialog; keyboard focus then stays on the walkthrough controls.
    if (open && !document.activeElement?.closest('[data-walkthrough]')) dialogRef.current?.querySelector('button')?.focus();
  }, [open]);
  return (
    <div className="relative min-h-64">
      <div
        className="mx-auto max-w-full border border-neutral-600 text-neutral-900 shadow-md"
        style={{ background: form ? String(v.BackColor) : '#f0f0f0', width: form ? Number(v.Width) : 340 }}
        data-preview-window
      >
        <div className="flex items-center justify-between border-b border-neutral-400 bg-white px-2 py-1 text-sm">
          <span data-preview-title>{form ? String(v.Text) : 'LabForm'}</span>
          {form ? (
            <button type="button" className="px-2" aria-label="Close the simulated window" onClick={() => run('close')}>
              ✕
            </button>
          ) : (
            <span aria-hidden="true">✕</span>
          )}
        </div>
        <div className="p-3">
          <Body {...props} />
          <p className="mt-3 min-h-6 text-sm break-words" data-preview-result>
            {state.result}
          </p>
        </div>
      </div>
      {state.dialog && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/30 p-2">
          <div
            ref={dialogRef}
            role="group"
            aria-label={`Simulated dialog: ${state.dialog.title}`}
            className="w-72 border border-neutral-700 bg-white text-neutral-900 shadow-xl"
            data-sim-dialog
          >
            <p className="border-b border-neutral-400 px-2 py-1 text-sm font-semibold">{state.dialog.title || '(no caption)'}</p>
            <p className="px-3 py-3 break-words">
              <span className="mr-2 rounded-sm border border-neutral-500 px-1 text-xs">{state.dialog.kind}</span>
              {state.dialog.message}
            </p>
            <div className="flex flex-wrap justify-end gap-2 bg-neutral-100 p-2">
              {state.dialog.buttons.map((b) => (
                <button key={b} type="button" className={winButton} onClick={() => run('answer', b)} data-dialog-button={b}>
                  {b}
                </button>
              ))}
            </div>
            <p className="px-2 py-1 text-xs text-neutral-700">Simulated teaching dialog, not a Windows dialog.</p>
          </div>
        </div>
      )}
    </div>
  );
}
