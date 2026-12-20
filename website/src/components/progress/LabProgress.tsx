/** Lab pages: the completion criteria of one module (or of every module on the lab overview). */
import { useProgress } from '../../lib/progress/client';
import { labStats, type CatalogLab } from '../../lib/progress/stats';
import { AchievementNotice, ProgressBar } from './ui';

export default function LabProgress({ lab, module, noun = 'module' }: { lab: CatalogLab; module?: string; noun?: 'module' | 'scenario' }) {
  const { state } = useProgress();
  if (!state) return null;
  const st = labStats(state, lab);
  const shown = module ? st.modules.filter((m) => m.slug === module) : st.modules;
  const pct = Math.round((st.completedModules / st.modules.length) * 100);
  return (
    <section
      aria-labelledby="lab-progress-title"
      className="space-y-3 rounded-card border border-line bg-surface p-4"
      data-lab-progress={st.complete ? 'complete' : `${st.completedModules}/${st.modules.length}`}
    >
      <h2 id="lab-progress-title" className="text-base font-semibold text-ink">
        {module ? `Complete this ${noun}` : 'Your progress in this lab'}
      </h2>
      {!module && (
        <>
          <p className="text-sm text-muted">
            {st.complete ? 'Lab completed. ' : ''}
            {st.completedModules} of {st.modules.length} {noun}s complete. Opening a page does not complete it: each {noun} lists what to
            do.
          </p>
          <ProgressBar value={pct} label="Lab progress" />
        </>
      )}
      {shown.map((m) => (
        <div key={m.slug} data-lab-module-progress={m.slug} data-complete={m.complete ? 'true' : 'false'}>
          {!module && (
            <h3 className="text-sm font-semibold text-ink">
              <a href={m.href}>{m.title}</a> {m.complete ? '(complete)' : ''}
            </h3>
          )}
          <ul className="mt-1 space-y-0.5 text-sm">
            {m.criteria.map((c) => (
              <li key={c.id} data-criterion={c.id} data-met={c.met ? 'true' : 'false'}>
                <span aria-hidden="true">{c.met ? '✓ ' : '○ '}</span>
                {c.label}
                <span className="sr-only">{c.met ? ' (done)' : ' (not done yet)'}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <AchievementNotice />
    </section>
  );
}
