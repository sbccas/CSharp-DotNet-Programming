import { Search, X } from 'lucide-react';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { categoryOf } from '../../lib/search';
import { gated } from '../../lib/hydration';

interface PagefindResultData {
  url: string;
  excerpt: string;
  meta: { title?: string };
}
interface Pagefind {
  init: () => Promise<void>;
  search: (q: string) => Promise<{ results: { id: string; data: () => Promise<PagefindResultData> }[] }>;
}

interface Hit {
  id: string;
  url: string;
  title: string;
  excerpt: string;
}

/** Site search over the Pagefind index (only pages marked data-pagefind-body). */
function SearchDialog({ base }: { base: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const loading = useRef<Promise<Pagefind | null> | null>(null);
  const [query, setQuery] = useState('');
  const [hits, setHits] = useState<Hit[]>([]);
  // The query that `hits` answers; until it matches what is typed, the search is still running.
  const [answered, setAnswered] = useState('');
  const [state, setState] = useState<'idle' | 'loading' | 'ready' | 'unavailable'>('idle');
  const listId = useId();

  // Opening the dialog and typing both ask for the index: they must share one load, not start two.
  const load = useCallback(() => {
    loading.current ??= (async () => {
      setState('loading');
      try {
        const url = `${base}pagefind/pagefind.js`;
        const mod = (await import(/* @vite-ignore */ url)) as Pagefind;
        await mod.init();
        setState('ready');
        return mod;
      } catch {
        setState('unavailable');
        return null;
      }
    })();
    return loading.current;
  }, [base]);

  const open = useCallback(() => {
    dialogRef.current?.showModal();
    inputRef.current?.focus();
    void load();
  }, [load]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing)) {
        e.preventDefault();
        open();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => {
    let cancelled = false;
    const q = query.trim();
    if (!q) {
      setHits([]);
      return;
    }
    const t = setTimeout(async () => {
      const pf = await load();
      if (!pf || cancelled) return;
      const res = await pf.search(q);
      const data = await Promise.all(res.results.slice(0, 8).map(async (r) => ({ id: r.id, ...(await r.data()) })));
      if (cancelled) return;
      setHits(data.map((d) => ({ id: d.id, url: d.url, title: d.meta.title ?? d.url, excerpt: d.excerpt })));
      setAnswered(q);
    }, 150);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [query, load]);

  return (
    <>
      <button
        type="button"
        onClick={open}
        className="inline-flex h-10 items-center gap-2 rounded-chip border border-line px-3 text-sm text-muted hover:bg-surface-2 hover:text-ink"
        aria-haspopup="dialog"
        data-search-open
      >
        <Search aria-hidden="true" className="size-4" />
        <span className="sr-only sm:not-sr-only">Search</span>
        <kbd aria-hidden="true" className="hidden rounded border border-line px-1.5 font-mono text-[0.7rem] md:inline">
          Ctrl K
        </kbd>
      </button>
      <dialog
        ref={dialogRef}
        aria-label="Search the site"
        className="m-auto mt-[10vh] w-[min(40rem,calc(100vw-2rem))] rounded-panel border border-line bg-surface p-0 text-ink shadow-2xl backdrop:bg-black/50"
        onClick={(e) => e.target === dialogRef.current && dialogRef.current?.close()}
      >
        <div className="flex items-center gap-2 border-b border-line px-4">
          <Search aria-hidden="true" className="size-5 text-muted" />
          <label htmlFor={`${listId}-input`} className="sr-only">
            Search query
          </label>
          <input
            id={`${listId}-input`}
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search topics, units and pages"
            className="h-14 flex-1 bg-transparent text-base outline-none placeholder:text-muted"
            aria-describedby={`${listId}-status`}
            autoComplete="off"
          />
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="inline-flex size-9 items-center justify-center rounded-chip hover:bg-surface-2"
            aria-label="Close search"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>
        <p id={`${listId}-status`} className="px-4 pt-3 text-xs text-muted" aria-live="polite">
          {state === 'unavailable'
            ? 'Search is available only in the production build (npm run build, then npm run preview).'
            : !query.trim()
              ? 'Type to search. Press Esc to close.'
              : answered === query.trim()
                ? `${hits.length} result${hits.length === 1 ? '' : 's'}`
                : 'Searching…'}
        </p>
        <ul className="max-h-[60vh] overflow-y-auto p-2" data-search-results>
          {hits.map((h) => (
            <li key={h.id}>
              <a href={h.url} className="block rounded-card px-3 py-2.5 no-underline hover:bg-surface-2 focus:bg-surface-2">
                <span className="block font-medium text-ink">{h.title}</span>
                <span className="block text-xs text-muted" data-search-category>
                  {categoryOf(h.url, base)}
                </span>
                {/* Pagefind excerpts contain only <mark> highlighting of indexed text. */}
                <span className="mt-0.5 block text-sm text-muted" dangerouslySetInnerHTML={{ __html: h.excerpt }} />
              </a>
            </li>
          ))}
        </ul>
      </dialog>
    </>
  );
}

export default gated(SearchDialog);
