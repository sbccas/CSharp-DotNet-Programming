/**
 * Dashboard figures, computed only from browser-local progress and the content that exists in
 * this build. Lessons that are not available yet never count against the student.
 */
import type { ProgressState, QuizAttemptRecord } from './schema';

export interface CatalogLesson {
  id: string;
  code: string;
  title: string;
  unit: number;
  href: string;
}
export interface CatalogUnit {
  number: number;
  title: string;
  /** Official topic ids of the unit (syllabus.json), whether or not a lesson exists yet. */
  topics: string[];
}
export interface CatalogLabModule {
  slug: string;
  title: string;
  href: string;
  criteria: { id: string; label: string }[];
}
export interface CatalogLab {
  id: string;
  title: string;
  href: string;
  /** Word for one module in this lab: "module" (default) or "scenario" (L06, L07). */
  noun?: 'module' | 'scenario';
  modules: CatalogLabModule[];
}
export interface CatalogQuiz {
  id: string;
  unit: number;
  title: string;
  href: string;
}
/** A practical program or a supplementary module that the student can mark as done. */
export interface CatalogActivity {
  id: string;
  label: string;
  title: string;
  href: string;
}
/** What this build contains (passed from Astro pages to the islands). */
export interface Catalog {
  lessons: CatalogLesson[];
  units: CatalogUnit[];
  labs: CatalogLab[];
  quizzes: CatalogQuiz[];
  practicals: CatalogActivity[];
  /** Supplementary OOP modules: never part of the official topic figures. */
  supplementary: CatalogActivity[];
  /** Capstone project and examination preparation activities, where this build has them. */
  capstone?: CatalogActivity[];
  exam?: CatalogActivity[];
}

export interface UnitStats {
  number: number;
  title: string;
  official: number;
  available: number;
  completed: number;
  /** Percentage of AVAILABLE lessons completed (null when none is available). */
  percent: number | null;
}

export const percentOf = (done: number, of: number): number | null => (of > 0 ? Math.round((done / of) * 100) : null);

export function lessonStats(s: ProgressState, c: Catalog) {
  const done = (id: string) => !!s.lessons[id]?.completedAt;
  const units: UnitStats[] = c.units.map((u) => {
    const avail = c.lessons.filter((l) => l.unit === u.number);
    const completed = avail.filter((l) => done(l.id)).length;
    return {
      number: u.number,
      title: u.title,
      official: u.topics.length,
      available: avail.length,
      completed,
      percent: percentOf(completed, avail.length),
    };
  });
  const official = c.units.reduce((n, u) => n + u.topics.length, 0);
  const completed = c.lessons.filter((l) => done(l.id));
  const remaining = c.lessons.filter((l) => !done(l.id));
  return { units, official, available: c.lessons.length, completed, remaining, percent: percentOf(completed.length, c.lessons.length) };
}

/** Continue Learning: the last lesson if it is not complete, otherwise the next available lesson that is not complete. */
export function continueLearning(s: ProgressState, c: Catalog): { lesson: CatalogLesson; reason: 'resume' | 'next' | 'start' } | null {
  if (!c.lessons.length) return null;
  const done = (id: string) => !!s.lessons[id]?.completedAt;
  const last = c.lessons.findIndex((l) => l.id === s.lastLesson);
  if (last >= 0 && !done(c.lessons[last].id)) return { lesson: c.lessons[last], reason: 'resume' };
  const order = last >= 0 ? [...c.lessons.slice(last + 1), ...c.lessons.slice(0, last)] : c.lessons;
  const next = order.find((l) => !done(l.id));
  if (!next) return null;
  return { lesson: next, reason: last >= 0 || Object.keys(s.lessons).length ? 'next' : 'start' };
}

export function recentLessons(s: ProgressState, c: Catalog): CatalogLesson[] {
  return s.recent.map((id) => c.lessons.find((l) => l.id === id)).filter((l): l is CatalogLesson => !!l);
}

export function labStats(s: ProgressState, lab: CatalogLab) {
  const met = new Set(s.labs[lab.id]?.criteria ?? []);
  const modules = lab.modules.map((m) => {
    const criteria = m.criteria.map((k) => ({ ...k, met: met.has(k.id) }));
    return { ...m, criteria, complete: criteria.every((k) => k.met) };
  });
  return { modules, completedModules: modules.filter((m) => m.complete).length, complete: !!s.labs[lab.id]?.completedAt };
}

export function activityStats(s: ProgressState, list: CatalogActivity[]) {
  const items = list.map((a) => ({ ...a, doneAt: s.activities?.[a.id] ?? null }));
  const done = items.filter((a) => a.doneAt).length;
  return { items, done, percent: percentOf(done, list.length) };
}

/** Performance by topic over every stored attempt of one quiz: what was answered correctly of all questions seen. */
export function quizTopicStats(s: ProgressState, quizId: string) {
  const topics = new Map<string, { correct: number; total: number }>();
  for (const a of s.quizAttempts.filter((x) => x.quiz === quizId))
    for (const t of a.byTopic) {
      const sum = topics.get(t.topic) ?? { correct: 0, total: 0 };
      topics.set(t.topic, { correct: sum.correct + t.correct, total: sum.total + t.total });
    }
  return [...topics.entries()]
    .map(([topic, v]) => ({ topic, ...v, percent: v.total ? Math.round((v.correct / v.total) * 100) : 0 }))
    .sort((a, b) => a.topic.localeCompare(b.topic));
}

export function quizStats(s: ProgressState, quizId: string) {
  const attempts = s.quizAttempts.filter((a) => a.quiz === quizId);
  const latest = attempts[attempts.length - 1] ?? null;
  const best = attempts.reduce<QuizAttemptRecord | null>((b, a) => (!b || a.percent > b.percent ? a : b), null);
  const byMode = (['topic', 'quick', 'standard', 'complete', 'mixed'] as const).map((mode) => {
    const list = attempts.filter((a) => a.mode === mode);
    return {
      mode,
      attempts: list.length,
      best: list.reduce<number | null>((b, a) => (b === null || a.percent > b ? a.percent : b), null),
      latest: list.length ? list[list.length - 1].percent : null,
    };
  });
  return { attempts, latest, best, byMode };
}

/** A topic is "weak" when fewer than 60% of at least three answered questions were correct, over every attempt. */
export const WEAK = { percent: 60, minimum: 3 } as const;

export function allTopicStats(s: ProgressState) {
  const topics = new Map<string, { correct: number; total: number }>();
  for (const a of s.quizAttempts)
    for (const t of a.byTopic) {
      const sum = topics.get(t.topic) ?? { correct: 0, total: 0 };
      topics.set(t.topic, { correct: sum.correct + t.correct, total: sum.total + t.total });
    }
  return [...topics.entries()]
    .map(([topic, v]) => ({ topic, ...v, percent: Math.round((v.correct / v.total) * 100) }))
    .sort((a, b) => a.percent - b.percent || a.topic.localeCompare(b.topic));
}

export const weakTopics = (s: ProgressState) => allTopicStats(s).filter((t) => t.total >= WEAK.minimum && t.percent < WEAK.percent);

export interface Suggestion {
  kind: string;
  title: string;
  href: string;
  why: string;
}

/** Up to four next steps, in a fixed order, from the record and the content of this build. */
export function recommendedNext(s: ProgressState, c: Catalog): Suggestion[] {
  const out: Suggestion[] = [];
  const next = continueLearning(s, c);
  if (next) out.push({ kind: 'lesson', title: `${next.lesson.code} ${next.lesson.title}`, href: next.lesson.href, why: 'Next lesson' });
  const weak = weakTopics(s)[0];
  const weakLesson = weak && c.lessons.find((l) => l.id === weak.topic);
  if (weakLesson && weakLesson.id !== next?.lesson.id)
    out.push({
      kind: 'revise',
      title: `${weakLesson.code} ${weakLesson.title}`,
      href: weakLesson.href,
      why: `Revise: ${weak.percent}% correct in practice`,
    });
  const lab = c.labs.find((l) => !s.labs[l.id]?.completedAt);
  if (lab) out.push({ kind: 'lab', title: `Lab ${lab.id}: ${lab.title}`, href: lab.href, why: 'Next unfinished lab' });
  const unit = next?.lesson.unit ?? 5;
  const practical = c.practicals.find((p) => p.id.startsWith(`p${unit}-`) && !s.activities?.[p.id]);
  if (practical)
    out.push({ kind: 'practical', title: `${practical.label} ${practical.title}`, href: practical.href, why: `Program for Unit ${unit}` });
  return out;
}

/** The latest things the student marked or submitted, newest first. */
export function recentHistory(s: ProgressState, c: Catalog, limit = 8) {
  const activities = [...c.practicals, ...c.supplementary, ...(c.capstone ?? []), ...(c.exam ?? [])];
  return [
    ...c.lessons.map((l) => ({ at: s.lessons[l.id]?.completedAt, text: `Completed lesson ${l.code} ${l.title}` })),
    ...c.labs.map((l) => ({ at: s.labs[l.id]?.completedAt, text: `Completed lab ${l.id} ${l.title}` })),
    ...activities.map((a) => ({ at: s.activities?.[a.id], text: `Marked as done: ${a.title}` })),
    ...s.quizAttempts.map((a) => ({
      at: a.submittedAt,
      text: `${a.quiz === 'course' ? 'Mixed practice' : `Unit ${a.quiz.slice(5)} quiz`}: ${a.correct} of ${a.total} correct`,
    })),
  ]
    .filter((e): e is { at: string; text: string } => !!e.at)
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, limit);
}
