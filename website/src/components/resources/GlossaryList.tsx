/** Filterable view of the canonical glossary. The full list is in the page, so it works without filtering. */
import { useState } from 'react';
import { gated } from '../../lib/hydration';

export interface Term {
  term: string;
  definition: string;
  unit: number;
  anchor: string;
  code: string;
  href: string | null;
}

function GlossaryList({ terms }: { terms: Term[] }) {
  const [query, setQuery] = useState('');
  const [unit, setUnit] = useState(0);
  const q = query.trim().toLowerCase();
  const shown = terms.filter(
    (t) => (!unit || t.unit === unit) && (!q || t.term.toLowerCase().includes(q) || t.definition.toLowerCase().includes(q)),
  );
  const field = 'mt-1 block rounded-chip border border-line bg-surface px-3 py-2 font-normal text-ink';
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4 print:hidden">
        <label className="min-w-0 flex-1 text-sm font-semibold text-ink">
          Find a term
          <input
            type="search"
            className={`${field} w-full`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            data-glossary-search
          />
        </label>
        <label className="text-sm font-semibold text-ink">
          Unit
          <select className={field} value={unit} onChange={(e) => setUnit(Number(e.target.value))} data-glossary-unit>
            <option value={0}>All units</option>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                Unit {n}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="text-sm text-muted" role="status" data-glossary-count>
        {shown.length} of {terms.length} terms
      </p>
      <dl className="grid gap-3 md:grid-cols-2">
        {shown.map((t) => (
          <div key={t.anchor} id={t.anchor} className="rounded-card border border-line bg-surface p-4" data-term>
            <dt className="font-semibold text-ink">{t.term}</dt>
            <dd className="mt-1 text-sm text-ink">{t.definition}</dd>
            <dd className="mt-1 text-xs text-muted">{t.href ? <a href={t.href}>Lesson {t.code}</a> : `Topic ${t.code}`}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export default gated(GlossaryList);
