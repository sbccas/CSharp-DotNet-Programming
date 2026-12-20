/** Unit landing page: progress over the lessons of this unit that exist in this build. */
import { useProgress } from '../../lib/progress/client';
import { lessonStats, type Catalog } from '../../lib/progress/stats';
import { ProgressBar } from './ui';

export default function UnitProgress({ catalog, unit }: { catalog: Catalog; unit: number }) {
  const { state } = useProgress();
  if (!state) return null;
  const u = lessonStats(state, catalog).units.find((x) => x.number === unit);
  if (!u || u.available === 0) return null;
  const done = new Set(catalog.lessons.filter((l) => l.unit === unit && state.lessons[l.id]?.completedAt).map((l) => l.id));
  return (
    <section
      aria-labelledby="unit-progress-title"
      className="rounded-card border border-line bg-surface p-4"
      data-unit-progress={`${u.completed}/${u.available}`}
    >
      <h2 id="unit-progress-title" className="text-base font-semibold text-ink">
        Your progress in Unit {unit}
      </h2>
      <p className="mt-1 text-sm text-muted">
        {u.completed} of {u.available} available lessons marked complete ({u.percent}%). The unit has {u.official} official topics.
      </p>
      <div className="mt-2">
        <ProgressBar value={u.percent} label={`Unit ${unit} progress`} />
      </div>
      <ul className="mt-3 grid grid-cols-1 gap-1 text-sm sm:grid-cols-2">
        {catalog.lessons
          .filter((l) => l.unit === unit)
          .map((l) => (
            <li key={l.id} data-unit-lesson={l.id} data-done={done.has(l.id) ? 'true' : 'false'}>
              <span aria-hidden="true">{done.has(l.id) ? '✓ ' : '○ '}</span>
              <a href={l.href}>
                {l.code} {l.title}
              </a>
              <span className="sr-only">{done.has(l.id) ? ' (complete)' : ' (not complete)'}</span>
            </li>
          ))}
      </ul>
    </section>
  );
}
