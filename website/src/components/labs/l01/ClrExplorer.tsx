/** Module B: CLR architecture explorer. Selecting a component and the guided tour share one StepPlayer. */
import { useMemo, useState } from 'react';
import { useStepPlayer } from '../../../lib/step-player';
import { buildClrTour, CLR_COMPONENTS, CLR_LINKS } from '../../../labs/l01/clr';
import StepPlayerControls from '../../step-player/StepPlayerControls';
import { useL01Criterion } from './progress';
import { DetailToggle, EvidenceBadge, RefList } from './shared';
import { gated } from '../../../lib/hydration';

function ClrExplorer() {
  const tour = useMemo(() => buildClrTour(), []);
  const player = useStepPlayer(tour);
  const [advanced, setAdvanced] = useState(false);
  const [touched, setTouched] = useState(false);
  const current = player.step?.state.component ?? 'host';
  const c = CLR_COMPONENTS.find((x) => x.id === current)!;
  // Completion criterion: a component counts once it is shown after a student action (select, tour or keys).
  useL01Criterion(`clr:component-${current}`, touched || player.state.index > 0);
  const name = (id: string) => CLR_COMPONENTS.find((x) => x.id === id)!.name;
  const incoming = CLR_LINKS.filter((l) => l.to === current);
  const outgoing = CLR_LINKS.filter((l) => l.from === current);
  const select = (id: string) => {
    setTouched(true);
    player.dispatch({ type: 'goto', index: tour.findIndex((t) => t.state.component === id) });
  };

  return (
    <div
      className="space-y-4"
      onKeyDown={player.onKeyDown}
      data-lab-module="clr"
      data-reduced-motion={player.reducedMotion ? 'true' : 'false'}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-prose text-sm text-muted">
          Select a part of the runtime, or press Play for a guided tour in the order a program run needs them.
        </p>
        <DetailToggle advanced={advanced} onChange={setAdvanced} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="rounded-card border border-line bg-surface-2 p-3" data-clr-diagram>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Your program (assembly: CIL + metadata)</p>
          <div className="rounded-card border-2 border-dashed border-primary/50 p-3">
            <p className="mb-2 text-sm font-semibold text-primary">Common Language Runtime (CLR)</p>
            <ul className="grid grid-cols-2 gap-2" aria-label="CLR components">
              {CLR_COMPONENTS.map((x) => (
                <li key={x.id}>
                  <button
                    type="button"
                    onClick={() => select(x.id)}
                    aria-pressed={x.id === current}
                    data-component={x.id}
                    className={`h-full w-full rounded-chip border px-2 py-2 text-left text-sm font-medium ${
                      x.id === current
                        ? 'border-primary bg-primary text-on-primary'
                        : 'border-line bg-surface text-ink hover:border-primary'
                    }`}
                  >
                    {x.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-muted">Operating system and CPU</p>
        </div>

        <section className="rounded-card border border-primary/30 bg-surface p-4" aria-labelledby="clr-title" data-clr-detail>
          <div className="flex flex-wrap items-center gap-2">
            <EvidenceBadge kind="conceptual" />
            <span className="text-xs text-muted">When: {c.when}</span>
          </div>
          <h2 id="clr-title" className="mt-2 text-xl font-semibold text-ink">
            {c.name}
          </h2>
          <p className="mt-1 text-ink">{c.oneLine}</p>
          <h3 className="mt-3 text-sm font-semibold text-ink">What it does</h3>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-ink">
            {c.responsibilities.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          {(incoming.length > 0 || outgoing.length > 0) && (
            <>
              <h3 className="mt-3 text-sm font-semibold text-ink">How it connects</h3>
              <ul className="mt-1 space-y-1 text-sm text-ink" data-clr-links>
                {incoming.map((l) => (
                  <li key={`i-${l.from}`}>
                    From{' '}
                    <button type="button" className="font-medium text-primary underline" onClick={() => select(l.from)}>
                      {name(l.from)}
                    </button>
                    : {l.label}
                  </li>
                ))}
                {outgoing.map((l) => (
                  <li key={`o-${l.to}`}>
                    To{' '}
                    <button type="button" className="font-medium text-primary underline" onClick={() => select(l.to)}>
                      {name(l.to)}
                    </button>
                    : {l.label}
                  </li>
                ))}
              </ul>
            </>
          )}
          {c.evidence && (
            <p className="mt-3 rounded-chip bg-success-soft p-2 text-sm text-ink">
              <strong>See it with real data: </strong>
              {c.evidence}
            </p>
          )}
          {advanced && (
            <p className="mt-3 rounded-chip bg-surface-2 p-3 text-sm text-ink" data-advanced>
              <strong>Advanced: </strong>
              {c.advanced}
            </p>
          )}
          <h3 className="mt-3 text-sm font-semibold text-ink">Read more</h3>
          <RefList refs={c.references} />
        </section>
      </div>

      <StepPlayerControls player={player} label="CLR tour" />
    </div>
  );
}

export default gated(ClrExplorer);
