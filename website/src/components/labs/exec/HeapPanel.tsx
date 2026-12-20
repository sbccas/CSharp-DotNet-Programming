/**
 * Object panel of the labs L02 to L05: arrays, collections, class instances and boxes of the
 * conceptual memory model, drawn from the same ExecState as every other panel. Uses are marked with
 * a word as well as a colour. Nothing here claims where the CLR really stores a value.
 */
import type { BitRow, CellMark, HeapCell, HeapView } from '../../../labs/exec/types';

const MARK_CLASS: Record<CellMark, string> = {
  read: 'border-secondary bg-secondary-soft',
  write: 'border-accent bg-accent-soft',
  compare: 'border-primary bg-primary-soft',
  new: 'border-success bg-success-soft',
  error: 'border-danger bg-danger-soft',
};
const MARK_WORD: Record<CellMark, string> = { read: 'read', write: 'written', compare: 'compared', new: 'new', error: 'fails here' };
const cellClass = (c: HeapCell) => (c.mark ? MARK_CLASS[c.mark] : 'border-line bg-surface');

function Mark({ mark }: { mark?: CellMark }) {
  return mark ? <span className="block font-sans text-[0.6875rem] leading-4 font-semibold text-ink">{MARK_WORD[mark]}</span> : null;
}

/** Array, List<T> and ArrayList: cells with an index; free reserved places of a list are dashed. */
function IndexedRow({ o }: { o: HeapView }) {
  const cells = o.rows[0] ?? [];
  const capacity = Number(/Capacity (\d+)/.exec(o.caption)?.[1] ?? cells.length);
  const free = Math.min(16, Math.max(0, capacity - cells.length));
  if (cells.length + free === 0) return <Empty />;
  return (
    <ol className="flex flex-wrap gap-1.5" aria-label={`Elements of object ${o.id}`}>
      {cells.map((c, i) => {
        const at = o.pointers.filter((p) => p.index === i).map((p) => p.name);
        return (
          <li key={i} className="min-w-11 text-center font-mono text-sm" data-cell={c.key} data-mark={c.mark}>
            <span className="block text-xs text-muted">
              <span className="sr-only">index </span>
              {c.key}
            </span>
            <span className={`block rounded-chip border px-2 py-1 text-ink ${cellClass(c)}`} data-cell-value>
              {c.value}
            </span>
            <Mark mark={c.mark} />
            {at.length > 0 && (
              <span className="block text-xs font-semibold text-primary" data-pointer={at.join(',')}>
                <span aria-hidden="true">↑ </span>
                {at.join(', ')}
              </span>
            )}
          </li>
        );
      })}
      {Array.from({ length: free }, (_, i) => (
        <li key={`free${i}`} className="min-w-11 text-center text-sm text-muted" data-free-place>
          <span className="block text-xs">&nbsp;</span>
          <span className="block rounded-chip border border-dashed border-line px-2 py-1">free</span>
        </li>
      ))}
    </ol>
  );
}

function Matrix({ o }: { o: HeapView }) {
  return (
    <div className="relative overflow-x-auto">
      <table className="font-mono text-sm">
        <caption className="sr-only">Elements of object {o.id} by row and column</caption>
        <thead>
          <tr>
            <td />
            {o.rows[0].map((_, c) => (
              <th key={c} scope="col" className="px-2 text-xs font-normal text-muted">
                col {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {o.rows.map((row, r) => (
            <tr key={r}>
              <th scope="row" className="pr-2 text-xs font-normal whitespace-nowrap text-muted">
                row {r}
              </th>
              {row.map((c) => (
                <td
                  key={c.key}
                  className={`min-w-12 border px-2 py-1 text-center text-ink ${cellClass(c)}`}
                  data-cell={c.key}
                  data-mark={c.mark}
                >
                  {c.value}
                  <Mark mark={c.mark} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Dictionary, Hashtable and class instances: key (or field name) and value. */
function Pairs({ o }: { o: HeapView }) {
  const cells = o.rows[0] ?? [];
  if (!cells.length) return <Empty />;
  const field = o.kind === 'object';
  return (
    <table className="font-mono text-sm">
      <caption className="sr-only">{field ? `Fields of object ${o.id}` : `Pairs of object ${o.id}`}</caption>
      <thead>
        <tr className="text-left text-xs text-muted">
          <th scope="col" className="pr-3 font-normal">
            {field ? 'Field' : 'Key'}
          </th>
          <th scope="col" className="font-normal">
            Value
          </th>
        </tr>
      </thead>
      <tbody>
        {cells.map((c) => (
          <tr key={c.key} data-cell={c.key} data-mark={c.mark}>
            <th scope="row" className="py-0.5 pr-3 text-left font-semibold text-ink">
              {c.key}
            </th>
            <td className={`rounded-chip border px-2 py-0.5 text-ink ${cellClass(c)}`} data-cell-value>
              {c.value}
              <Mark mark={c.mark} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Stack (vertical, top first), queue (front to back), set and box. */
function Items({ o }: { o: HeapView }) {
  const cells = o.rows[0] ?? [];
  if (!cells.length) return <Empty />;
  const vertical = o.kind === 'stack';
  return (
    <ol className={vertical ? 'inline-flex flex-col gap-1' : 'flex flex-wrap items-end gap-1.5'} aria-label={`Items of object ${o.id}`}>
      {cells.map((c, i) => (
        <li
          key={i}
          className={`font-mono text-sm ${vertical ? 'flex items-center gap-2' : 'text-center'}`}
          data-cell={c.key || String(i)}
          data-mark={c.mark}
        >
          {o.kind === 'queue' && <span className="block h-4 text-xs text-muted">{c.key}</span>}
          <span className={`block rounded-chip border px-2 py-1 text-ink ${cellClass(c)}`} data-cell-value>
            {c.value}
            <Mark mark={c.mark} />
          </span>
          {vertical && c.key && <span className="text-xs text-muted">← {c.key}</span>}
        </li>
      ))}
    </ol>
  );
}

const Empty = () => <p className="text-sm text-muted italic">empty</p>;

function Contents({ o }: { o: HeapView }) {
  switch (o.kind) {
    case 'array':
    case 'list':
    case 'arraylist':
      return <IndexedRow o={o} />;
    case 'matrix':
      return <Matrix o={o} />;
    case 'dictionary':
    case 'hashtable':
    case 'object':
      return <Pairs o={o} />;
    default:
      return <Items o={o} />;
  }
}

const UNORDERED = new Set(['dictionary', 'hashtable', 'set']);

export function HeapPanel({ heap, note }: { heap: HeapView[]; note: string }) {
  return (
    <div data-heap data-objects={heap.length}>
      {heap.length === 0 ? (
        <p className="text-sm text-muted">No object has been created yet.</p>
      ) : (
        <ul className="space-y-3" aria-label="Objects of the program">
          {heap.map((o) => (
            <li
              key={o.id}
              className={`rounded-chip border p-2.5 ${o.reachable ? 'border-line bg-surface-2' : 'border-dashed border-line bg-surface'}`}
              data-object={o.id}
              data-object-kind={o.kind}
              data-reachable={o.reachable ? 'true' : 'false'}
            >
              <p className="text-sm text-ink">
                <strong>object {o.id}</strong> <span className="font-mono">{o.type}</span>{' '}
                <span className="text-muted" data-caption>
                  {o.caption}
                </span>
              </p>
              <p className="mb-2 text-xs text-muted" data-names>
                {o.names.length > 0
                  ? `Referred to by ${o.names.join(', ')}`
                  : o.reachable
                    ? 'In use'
                    : 'No variable refers to this object any more.'}
              </p>
              <Contents o={o} />
              {UNORDERED.has(o.kind) && (
                <p className="mt-1.5 text-xs text-muted">
                  The order shown here is only for display. This type does not guarantee an order.
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
      <p className="mt-3 text-xs text-muted" data-concept-note>
        {note}
      </p>
    </div>
  );
}

/** Binary view of a conversion or an overflow: the same bits, with the discarded ones marked. */
export function BitsPanel({ rows }: { rows: BitRow[] }) {
  return (
    <dl className="space-y-2" data-bits>
      {rows.map((r) => {
        let seen = 0;
        return (
          <div key={r.label}>
            <dt className="font-mono text-xs text-muted">{r.label}</dt>
            <dd className="font-mono text-sm break-words text-ink">
              {r.bits.split(' ').map((group, i) => {
                const lost = seen < (r.dropped ?? 0);
                seen += group.length;
                return (
                  <span key={i} className={`mr-2 inline-block ${lost ? 'text-danger line-through' : ''}`}>
                    {group}
                  </span>
                );
              })}
              {r.dropped ? <span className="font-sans text-xs text-muted">(crossed-out bits are lost)</span> : null}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
