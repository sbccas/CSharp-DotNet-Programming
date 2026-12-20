/** Lesson page: records the visit and offers an explicit Mark as complete / Mark as incomplete. */
import { CheckCircle2, Circle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { withBase } from '../../lib/base';
import { recordVisit, setLessonComplete } from '../../lib/progress/actions';
import { updateProgress, useProgress } from '../../lib/progress/client';
import { AchievementNotice, btn, btnPrimary, formatDate, StorageNotice } from './ui';
import { gated } from '../../lib/hydration';

function LessonProgress({ topic, code, title }: { topic: string; code: string; title: string }) {
  const { state, status } = useProgress();
  const [said, setSaid] = useState('');
  useEffect(() => {
    updateProgress((s, now) => recordVisit(s, topic, now));
  }, [topic]);
  const lesson = state?.lessons[topic];
  const complete = !!lesson?.completedAt;
  const toggle = () => {
    updateProgress((s, now) => setLessonComplete(s, topic, !complete, now));
    setSaid(complete ? `${code} ${title} marked as incomplete.` : `${code} ${title} marked as complete.`);
  };
  return (
    <section
      aria-label="Your progress on this lesson"
      className="mt-10 max-w-[72ch] space-y-3 rounded-card border border-line bg-surface-2 p-4"
      data-lesson-progress={state ? (complete ? 'complete' : 'incomplete') : 'loading'}
    >
      <div className="flex flex-wrap items-center gap-3">
        {complete ? (
          <CheckCircle2 aria-hidden="true" className="size-6 text-success" />
        ) : (
          <Circle aria-hidden="true" className="size-6 text-muted" />
        )}
        <p className="mr-auto text-sm text-ink">
          {state === null ? (
            'Loading your progress…'
          ) : complete ? (
            <>
              <strong>Completed</strong> on {formatDate(lesson?.completedAt)}.
            </>
          ) : (
            <>
              <strong>Not marked as complete.</strong> When you have studied this lesson, mark it as complete.
            </>
          )}
        </p>
        <button
          type="button"
          className={complete ? btn : btnPrimary}
          onClick={toggle}
          disabled={state === null}
          data-lesson-complete-toggle
        >
          {complete ? 'Mark as incomplete' : 'Mark as complete'}
        </button>
      </div>
      <p role="status" aria-live="polite" className="sr-only">
        {said}
      </p>
      <StorageNotice status={status} />
      <AchievementNotice />
      <p className="text-xs text-muted">
        Saved only in this browser as your own learning record (not an official record). <a href={withBase('my-learning/')}>My Learning</a>{' '}
        shows your progress.
      </p>
    </section>
  );
}

export default gated(LessonProgress);
