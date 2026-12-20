/** Pure state transitions. Every function returns a new state and never mutates its input. */
import { LIMITS, type ProgressState, type QuizAttemptRecord } from './schema';

const touch = (s: ProgressState, now: string): ProgressState => ({ ...s, updatedAt: now, lastActivityAt: now });

/** Record that a lesson page was opened. This never marks the lesson complete. */
export function recordVisit(s: ProgressState, topic: string, now: string): ProgressState {
  const prev = s.lessons[topic];
  const lesson = prev
    ? { ...prev, lastVisitedAt: now, visits: Math.min(prev.visits + 1, 1_000_000) }
    : { firstVisitedAt: now, lastVisitedAt: now, visits: 1, completedAt: null };
  return {
    ...touch(s, now),
    lessons: { ...s.lessons, [topic]: lesson },
    lastLesson: topic,
    recent: [topic, ...s.recent.filter((t) => t !== topic)].slice(0, LIMITS.recent),
  };
}

/** Explicit Mark as complete / Mark as incomplete. */
export function setLessonComplete(s: ProgressState, topic: string, complete: boolean, now: string): ProgressState {
  const prev = s.lessons[topic] ?? { firstVisitedAt: now, lastVisitedAt: now, visits: 0, completedAt: null };
  return { ...touch(s, now), lessons: { ...s.lessons, [topic]: { ...prev, completedAt: complete ? (prev.completedAt ?? now) : null } } };
}

/**
 * Record one lab completion criterion ("module:criterion"). `required` is the lab's full list of
 * criteria; the lab is complete when all of them are met. Recording a criterion twice is a no-op.
 */
export function recordLabCriterion(s: ProgressState, lab: string, criterion: string, required: string[], now: string): ProgressState {
  const prev = s.labs[lab] ?? { criteria: [], completedAt: null };
  if (prev.criteria.includes(criterion) || !required.includes(criterion)) return s;
  const criteria = [...prev.criteria, criterion].slice(0, LIMITS.criteria);
  const done = required.every((r) => criteria.includes(r));
  return { ...touch(s, now), labs: { ...s.labs, [lab]: { criteria, completedAt: prev.completedAt ?? (done ? now : null) } } };
}

/** Mark a practical program or a supplementary module as done, or remove the mark. Always an explicit action. */
export function setActivityDone(s: ProgressState, id: string, done: boolean, now: string): ProgressState {
  const activities = { ...(s.activities ?? {}) };
  if (done === id in activities) return s;
  if (done) activities[id] = now;
  else delete activities[id];
  return { ...touch(s, now), activities };
}

/** Append a submitted quiz attempt (oldest attempts are dropped beyond the limit). */
export function recordAttempt(s: ProgressState, attempt: QuizAttemptRecord, now: string): ProgressState {
  if (s.quizAttempts.some((a) => a.id === attempt.id)) return s;
  return { ...touch(s, now), quizAttempts: [...s.quizAttempts, attempt].slice(-LIMITS.attempts) };
}
