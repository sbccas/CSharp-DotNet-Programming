/** Continue Learning card (homepage and My Learning). Renders nothing when no lesson is available in this build. */
import { ArrowRight } from 'lucide-react';
import { useProgress } from '../../lib/progress/client';
import { continueLearning, type Catalog } from '../../lib/progress/stats';

export default function ContinueLearning({ catalog, heading = 'Continue learning' }: { catalog: Catalog; heading?: string }) {
  const { state } = useProgress();
  if (!catalog.lessons.length || !state) return null;
  const next = continueLearning(state, catalog);
  return (
    <section
      aria-labelledby="continue-title"
      className="rounded-card border border-primary/40 bg-primary-soft p-4"
      data-continue-learning={next?.reason ?? 'done'}
    >
      <h2 id="continue-title" className="text-lg font-semibold text-ink">
        {heading}
      </h2>
      {next ? (
        <p className="mt-1 text-sm text-ink">
          {next.reason === 'resume' ? 'Pick up where you left off: ' : next.reason === 'next' ? 'Next lesson to study: ' : 'Start with: '}
          <a href={next.lesson.href} className="inline-flex items-center gap-1 font-semibold" data-continue-link>
            {next.lesson.code} {next.lesson.title}
            <ArrowRight aria-hidden="true" className="size-4" />
          </a>
        </p>
      ) : (
        <p className="mt-1 text-sm text-ink">You have marked every available lesson as complete.</p>
      )}
    </section>
  );
}
