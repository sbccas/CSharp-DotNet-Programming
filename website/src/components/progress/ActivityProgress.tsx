/** Practical program or supplementary module: an explicit, self-reported "done" mark. Opening the page records nothing. */
import { CheckCircle2, Circle } from 'lucide-react';
import { useState } from 'react';
import { withBase } from '../../lib/base';
import { setActivityDone } from '../../lib/progress/actions';
import { updateProgress, useProgress } from '../../lib/progress/client';
import { AchievementNotice, btn, btnPrimary, formatDate, StorageNotice } from './ui';
import { gated } from '../../lib/hydration';

const TEXT = {
  practical: {
    open: 'When you have written, run and understood this program yourself, mark it as done.',
    label: 'Your progress on this practical',
  },
  exam: {
    open: 'When you have worked through this preparation activity, mark it as done.',
    label: 'Your progress on this preparation activity',
  },
  supplementary: {
    open: 'When you have studied this supplementary module, mark it as done.',
    label: 'Your progress on this supplementary module',
  },
};

function ActivityProgress({ id, label, kind }: { id: string; label: string; kind: keyof typeof TEXT }) {
  const { state, status } = useProgress();
  const [said, setSaid] = useState('');
  const at = state?.activities?.[id] ?? null;
  const toggle = () => {
    updateProgress((s, now) => setActivityDone(s, id, !at, now));
    setSaid(at ? `${label} is no longer marked as done.` : `${label} marked as done.`);
  };
  return (
    <section
      aria-label={TEXT[kind].label}
      className="mt-10 max-w-[72ch] space-y-3 rounded-card border border-line bg-surface-2 p-4"
      data-activity-progress={state ? (at ? 'done' : 'open') : 'loading'}
    >
      <div className="flex flex-wrap items-center gap-3">
        {at ? (
          <CheckCircle2 aria-hidden="true" className="size-6 text-success" />
        ) : (
          <Circle aria-hidden="true" className="size-6 text-muted" />
        )}
        <p className="min-w-0 flex-1 basis-48 text-sm text-ink">
          {state === null ? (
            'Loading your progress…'
          ) : at ? (
            <>
              <strong>Done</strong> on {formatDate(at)}.
            </>
          ) : (
            <>
              <strong>Not marked as done.</strong> {TEXT[kind].open}
            </>
          )}
        </p>
        <button type="button" className={at ? btn : btnPrimary} onClick={toggle} disabled={state === null} data-activity-toggle>
          {at ? 'Remove the mark' : 'Mark as done'}
        </button>
      </div>
      <p role="status" aria-live="polite" className="sr-only">
        {said}
      </p>
      <StorageNotice status={status} />
      <AchievementNotice />
      <p className="text-xs text-muted">
        Self-reported and saved only in this browser; not an official record. <a href={withBase('my-learning/')}>My Learning</a> shows your
        progress.
      </p>
    </section>
  );
}

export default gated(ActivityProgress);
