/** One line of progress for a roadmap stage, from the same record as My Learning. */
import { useProgress } from '../../lib/progress/client';

export default function StageProgress({ lessons, activities, labs }: { lessons: string[]; activities: string[]; labs: string[] }) {
  const { state } = useProgress();
  if (!state) return null;
  const parts = [
    lessons.length ? `${lessons.filter((id) => state.lessons[id]?.completedAt).length} of ${lessons.length} lessons` : '',
    labs.length ? `${labs.filter((id) => state.labs[id]?.completedAt).length} of ${labs.length} labs` : '',
    activities.length ? `${activities.filter((id) => state.activities?.[id]).length} of ${activities.length} activities marked done` : '',
  ].filter(Boolean);
  if (!parts.length) return null;
  return (
    <p className="mt-2 text-sm font-medium text-ink" data-stage-progress>
      Your progress: {parts.join(', ')}.
    </p>
  );
}
