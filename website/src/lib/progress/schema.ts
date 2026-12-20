/**
 * Browser-local learning progress: schema version 1.
 *
 * Everything is stored in the student's own browser (localStorage). There is no account, no server
 * and no synchronisation. No personal information is stored: only stable topic ids, lab ids,
 * question ids, scores and timestamps. See docs/PROGRESS_AND_QUIZ.md.
 */
import type { QuizMode } from '../quiz/types';

export const SCHEMA_VERSION = 1;
export const APP_ID = 'c403-learning-lab';
export type BuildMode = 'production' | 'review';

/** Review and production data never share a key, so the two builds cannot mix progress. */
export const storageKey = (mode: BuildMode): string => `c403.learning.${mode}`;
export const backupKey = (mode: BuildMode): string => `${storageKey(mode)}.unreadable`;

// bytes: a full history of 100 Complete Unit Tests of Unit 2 exports to about 280 KB, so a student's own export
// must stay below this limit (tested in progress.test.ts).
export const LIMITS = { recent: 6, attempts: 100, criteria: 200, activities: 400, bytes: 1024 * 1024 } as const;

export interface LessonProgress {
  firstVisitedAt: string;
  lastVisitedAt: string;
  visits: number;
  /** Set only by an explicit "Mark as complete"; opening a lesson never completes it. */
  completedAt: string | null;
}

export interface LabProgress {
  /** Completion criteria met, as "module:criterion" ids (see the lab's completion rules). */
  criteria: string[];
  completedAt: string | null;
}

export interface TopicScore {
  topic: string;
  correct: number;
  total: number;
}

export interface QuizAttemptRecord {
  id: string;
  quiz: string;
  mode: QuizMode;
  topic: string | null;
  startedAt: string;
  submittedAt: string;
  questionIds: string[];
  total: number;
  answered: number;
  correct: number;
  percent: number;
  byTopic: TopicScore[];
}

export interface ProgressState {
  schema: typeof SCHEMA_VERSION;
  app: typeof APP_ID;
  mode: BuildMode;
  createdAt: string;
  updatedAt: string;
  lastActivityAt: string | null;
  lastLesson: string | null;
  /** Most recent first, topic ids. */
  recent: string[];
  lessons: Record<string, LessonProgress>;
  labs: Record<string, LabProgress>;
  quizAttempts: QuizAttemptRecord[];
  /**
   * Practical programs ("p2-07") and supplementary modules ("oop-03") the student marked as done:
   * id -> ISO time. Optional: records saved before Batch 1 do not have it, and it is added only when
   * the first activity is marked, so no migration is needed and older exports stay importable.
   */
  activities?: Record<string, string>;
  /** Achievement id -> ISO time it was earned. */
  achievements: Record<string, string>;
}

export const TOPIC_ID = /^c403-u[1-5]-t\d{2}$/;
export const LAB_ID = /^L\d{2}$/;
export const ACTIVITY_ID = /^(p[1-5]|mp|oop|cap|exam)-\d{2}$/;
export const CRITERION_ID = /^[a-z0-9-]{1,40}:[a-z0-9-]{1,40}$/;
export const QUESTION_ID = /^u[1-5]-q\d{3}$/;
export const QUIZ_ID = /^(unit-[1-5]|course)$/;
export const ATTEMPT_ID = /^[a-z0-9-]{4,40}$/;
export const ACHIEVEMENT_ID = /^[a-z0-9-]{3,40}$/;
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$/;
const MODES: QuizMode[] = ['topic', 'quick', 'standard', 'complete', 'mixed'];

export function emptyState(mode: BuildMode, now: string): ProgressState {
  return {
    schema: SCHEMA_VERSION,
    app: APP_ID,
    mode,
    createdAt: now,
    updatedAt: now,
    lastActivityAt: null,
    lastLesson: null,
    recent: [],
    lessons: {},
    labs: {},
    quizAttempts: [],
    achievements: {},
  };
}

export const isIso = (v: unknown): v is string => typeof v === 'string' && ISO.test(v) && !Number.isNaN(Date.parse(v));
const isCount = (v: unknown, max = 10000): v is number => Number.isInteger(v) && (v as number) >= 0 && (v as number) <= max;
const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v) && Object.getPrototypeOf(v) === Object.prototype;

const TOP_KEYS = [
  'schema',
  'app',
  'mode',
  'createdAt',
  'updatedAt',
  'lastActivityAt',
  'lastLesson',
  'recent',
  'lessons',
  'labs',
  'quizAttempts',
  'activities',
  'achievements',
];

export interface ValidationContext {
  mode: BuildMode;
  /** Official topic ids (syllabus.json). Topic ids outside this set are rejected. */
  knownTopics: Set<string>;
  /** Achievement ids defined by the Developer Passport. */
  knownAchievements: Set<string>;
}

/**
 * Strict validation of a version-1 progress object. Returns a list of problems; an empty list
 * means the object is valid. Only known keys and well-formed ids, numbers and ISO dates are
 * accepted, so imported data cannot carry markup, scripts or arbitrary application state.
 */
export function validateState(v: unknown, ctx: ValidationContext): string[] {
  const p: string[] = [];
  if (!isPlainObject(v)) return ['The file does not contain a progress object.'];
  const extra = Object.keys(v).filter((k) => !TOP_KEYS.includes(k));
  if (extra.length) p.push(`Unknown fields: ${extra.slice(0, 5).join(', ')}.`);
  if (v.app !== APP_ID) p.push('This file was not exported by the C# .NET Learning Lab.');
  if (v.schema !== SCHEMA_VERSION) p.push(`Unsupported progress version (${String(v.schema)}).`);
  if (v.mode !== ctx.mode)
    p.push(
      v.mode === 'review' || v.mode === 'production'
        ? `This file was exported from the ${v.mode} build; it can only be imported there.`
        : 'Missing or invalid build mode.',
    );
  if (!isIso(v.createdAt) || !isIso(v.updatedAt)) p.push('Invalid creation or update time.');
  if (v.lastActivityAt !== null && !isIso(v.lastActivityAt)) p.push('Invalid last activity time.');
  const topicOk = (t: unknown) => typeof t === 'string' && TOPIC_ID.test(t) && ctx.knownTopics.has(t);
  if (v.lastLesson !== null && !topicOk(v.lastLesson)) p.push('Invalid last lesson.');
  if (!Array.isArray(v.recent) || v.recent.length > LIMITS.recent || !v.recent.every(topicOk)) p.push('Invalid recent lessons list.');
  if (!isPlainObject(v.lessons)) p.push('Invalid lessons section.');
  else
    for (const [id, l] of Object.entries(v.lessons)) {
      if (!topicOk(id)) {
        p.push(`Unknown lesson id "${id.slice(0, 40)}".`);
        continue;
      }
      if (
        !isPlainObject(l) ||
        Object.keys(l).some((k) => !['firstVisitedAt', 'lastVisitedAt', 'visits', 'completedAt'].includes(k)) ||
        !isIso(l.firstVisitedAt) ||
        !isIso(l.lastVisitedAt) ||
        !isCount(l.visits, 1_000_000) ||
        (l.completedAt !== null && !isIso(l.completedAt))
      )
        p.push(`Invalid progress for lesson ${id}.`);
    }
  if (!isPlainObject(v.labs)) p.push('Invalid labs section.');
  else
    for (const [id, l] of Object.entries(v.labs)) {
      if (!LAB_ID.test(id)) {
        p.push(`Invalid lab id "${id.slice(0, 40)}".`);
        continue;
      }
      if (
        !isPlainObject(l) ||
        Object.keys(l).some((k) => !['criteria', 'completedAt'].includes(k)) ||
        !Array.isArray(l.criteria) ||
        l.criteria.length > LIMITS.criteria ||
        !l.criteria.every((c) => typeof c === 'string' && CRITERION_ID.test(c)) ||
        new Set(l.criteria).size !== l.criteria.length ||
        (l.completedAt !== null && !isIso(l.completedAt))
      )
        p.push(`Invalid progress for lab ${id}.`);
    }
  if (!Array.isArray(v.quizAttempts) || v.quizAttempts.length > LIMITS.attempts) p.push('Invalid quiz attempts list.');
  else {
    const ids = new Set<string>();
    v.quizAttempts.forEach((a, i) => {
      const bad = () => p.push(`Invalid quiz attempt ${i + 1}.`);
      if (!isPlainObject(a)) return bad();
      const keys = [
        'id',
        'quiz',
        'mode',
        'topic',
        'startedAt',
        'submittedAt',
        'questionIds',
        'total',
        'answered',
        'correct',
        'percent',
        'byTopic',
      ];
      if (Object.keys(a).some((k) => !keys.includes(k))) return bad();
      if (typeof a.id !== 'string' || !ATTEMPT_ID.test(a.id) || ids.has(a.id)) return bad();
      ids.add(a.id);
      if (typeof a.quiz !== 'string' || !QUIZ_ID.test(a.quiz)) return bad();
      if (!MODES.includes(a.mode as QuizMode)) return bad();
      if (a.mode === 'topic' ? !topicOk(a.topic) : a.topic !== null) return bad();
      if (!isIso(a.startedAt) || !isIso(a.submittedAt)) return bad();
      if (
        !Array.isArray(a.questionIds) ||
        a.questionIds.length > 200 ||
        !a.questionIds.every((q) => typeof q === 'string' && QUESTION_ID.test(q))
      )
        return bad();
      if (new Set(a.questionIds).size !== a.questionIds.length) return bad();
      if (!isCount(a.total, 200) || a.total !== a.questionIds.length || a.total === 0) return bad();
      if (!isCount(a.answered, a.total) || !isCount(a.correct, a.total)) return bad();
      if (a.percent !== Math.round((a.correct / a.total) * 100)) return bad();
      if (
        !Array.isArray(a.byTopic) ||
        !a.byTopic.every(
          (t) =>
            isPlainObject(t) &&
            Object.keys(t).every((k) => ['topic', 'correct', 'total'].includes(k)) &&
            topicOk(t.topic) &&
            isCount(t.total, 200) &&
            isCount(t.correct, t.total as number),
        ) ||
        a.byTopic.reduce((s, t) => s + (t.total as number), 0) !== a.total
      )
        return bad();
    });
  }
  if (v.activities !== undefined) {
    if (!isPlainObject(v.activities) || Object.keys(v.activities).length > LIMITS.activities) p.push('Invalid activities section.');
    else
      for (const [id, at] of Object.entries(v.activities))
        if (!ACTIVITY_ID.test(id) || !isIso(at)) p.push(`Invalid activity "${id.slice(0, 40)}".`);
  }
  if (!isPlainObject(v.achievements)) p.push('Invalid achievements section.');
  else
    for (const [id, at] of Object.entries(v.achievements))
      if (!ACHIEVEMENT_ID.test(id) || !ctx.knownAchievements.has(id) || !isIso(at)) p.push(`Invalid achievement "${id.slice(0, 40)}".`);
  return p;
}
