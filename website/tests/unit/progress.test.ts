import { describe, expect, it } from 'vitest';
import { ACHIEVEMENT_IDS, ACHIEVEMENTS, awardAchievements } from '../../src/lib/passport/rules';
import {
  activityStats,
  backupKey,
  continueLearning,
  createProgressStore,
  emptyState,
  exportJson,
  labStats,
  LIMITS,
  lessonStats,
  migrate,
  parseImport,
  quizStats,
  quizTopicStats,
  recentLessons,
  recordAttempt,
  recordLabCriterion,
  recordVisit,
  setActivityDone,
  setLessonComplete,
  storageKey,
  validateState,
  type Catalog,
  type ProgressState,
  type QuizAttemptRecord,
} from '../../src/lib/progress';
import { allTopics, getUnit } from '../../src/lib/syllabus';

const T0 = '2026-12-10T10:00:00.000Z';
const T1 = '2026-12-10T10:05:00.000Z';
const knownTopics = new Set(allTopics().map((t) => t.id));
const unit1 = getUnit(1)!.topics.map((t) => t.id);
const ctx = { mode: 'review' as const, knownTopics, knownAchievements: ACHIEVEMENT_IDS };
const unit2 = getUnit(2)!.topics.map((t) => t.id);
const unit3 = getUnit(3)!.topics.map((t) => t.id);
const unit4 = getUnit(4)!.topics.map((t) => t.id);
const passport = { unit1Topics: unit1, unit2Topics: unit2, unit3Topics: unit3, unit4Topics: unit4 };

/** A catalog like the review build: all 11 Unit 1 lessons, one lab with two modules, one quiz. */
const catalog: Catalog = {
  lessons: getUnit(1)!.topics.map((t) => ({ id: t.id, code: t.code, title: t.officialTitle, unit: 1, href: `/u1/${t.code}/` })),
  units: [1, 2, 3, 4, 5].map((n) => ({ number: n, title: `Unit ${n}`, topics: getUnit(n)!.topics.map((t) => t.id) })),
  labs: [
    {
      id: 'L01',
      title: 'Lab',
      href: '/lab/',
      modules: [
        { slug: 'a', title: 'A', href: '/a/', criteria: [{ id: 'a:one', label: 'one' }] },
        {
          slug: 'b',
          title: 'B',
          href: '/b/',
          criteria: [
            { id: 'b:one', label: 'one' },
            { id: 'b:two', label: 'two' },
          ],
        },
      ],
    },
  ],
  quizzes: [{ id: 'unit-1', unit: 1, title: 'Quiz', href: '/quiz/' }],
  practicals: [
    { id: 'p2-01', label: 'P2.01', title: 'One', href: '/p1/' },
    { id: 'p2-02', label: 'P2.02', title: 'Two', href: '/p2/' },
  ],
  supplementary: [{ id: 'oop-01', label: 'S1', title: 'Classes', href: '/s1/' }],
};
const required = ['a:one', 'b:one', 'b:two'];
/** Production with nothing published. */
const emptyCatalog: Catalog = { ...catalog, lessons: [], labs: [], quizzes: [], practicals: [], supplementary: [] };

function attempt(over: Partial<QuizAttemptRecord> = {}): QuizAttemptRecord {
  return {
    id: 'a-test-1',
    quiz: 'unit-1',
    mode: 'quick',
    topic: null,
    startedAt: T0,
    submittedAt: T1,
    questionIds: ['u1-q001', 'u1-q002'],
    total: 2,
    answered: 2,
    correct: 1,
    percent: 50,
    byTopic: [{ topic: 'c403-u1-t01', correct: 1, total: 2 }],
    ...over,
  };
}

class MemoryStorage {
  data = new Map<string, string>();
  getItem = (k: string) => this.data.get(k) ?? null;
  setItem = (k: string, v: string) => void this.data.set(k, v);
  removeItem = (k: string) => void this.data.delete(k);
}
const store = (storage: MemoryStorage | null, mode: 'review' | 'production' = 'review') =>
  createProgressStore({ mode, storage, knownTopics, passport, now: () => T1 });

describe('initial state', () => {
  it('is empty and valid', () => {
    const s = emptyState('review', T0);
    expect(validateState(s, ctx)).toEqual([]);
    expect(lessonStats(s, catalog)).toMatchObject({ available: 11, official: 64, percent: 0 });
    expect(continueLearning(s, catalog)?.reason).toBe('start');
    expect(quizStats(s, 'unit-1')).toMatchObject({ latest: null, best: null });
  });
});

describe('lessons', () => {
  it('opening a lesson records a visit but never completes it', () => {
    const s = recordVisit(emptyState('review', T0), 'c403-u1-t03', T1);
    expect(s.lessons['c403-u1-t03']).toMatchObject({ visits: 1, completedAt: null });
    expect(s.lastLesson).toBe('c403-u1-t03');
    expect(lessonStats(s, catalog).completed).toHaveLength(0);
  });
  it('Mark as complete and Mark as incomplete', () => {
    let s = setLessonComplete(emptyState('review', T0), 'c403-u1-t01', true, T1);
    expect(s.lessons['c403-u1-t01'].completedAt).toBe(T1);
    s = setLessonComplete(s, 'c403-u1-t01', false, T1);
    expect(s.lessons['c403-u1-t01'].completedAt).toBeNull();
  });
  it('unit and overall percentages count only available lessons', () => {
    let s = emptyState('review', T0);
    for (const id of unit1.slice(0, 3)) s = setLessonComplete(s, id, true, T1);
    const st = lessonStats(s, catalog);
    expect(st.percent).toBe(27); // 3 of 11 available, not 3 of 64 official
    expect(st.units[0]).toMatchObject({ official: 11, available: 11, completed: 3, percent: 27 });
    expect(st.units[1]).toMatchObject({ official: 8, available: 0, completed: 0, percent: null });
    expect(lessonStats(s, emptyCatalog).percent).toBeNull();
  });
  it('Continue Learning resumes an unfinished lesson, otherwise offers the next unfinished one', () => {
    let s = recordVisit(emptyState('review', T0), unit1[4], T1);
    expect(continueLearning(s, catalog)).toMatchObject({ reason: 'resume', lesson: { id: unit1[4] } });
    s = setLessonComplete(s, unit1[4], true, T1);
    expect(continueLearning(s, catalog)).toMatchObject({ reason: 'next', lesson: { id: unit1[5] } });
    for (const id of unit1) s = setLessonComplete(s, id, true, T1);
    expect(continueLearning(s, catalog)).toBeNull();
    expect(continueLearning(s, emptyCatalog)).toBeNull();
  });
  it('recent lessons are most recent first, without duplicates, limited to 6', () => {
    let s = emptyState('review', T0);
    for (const id of [...unit1.slice(0, 8), unit1[2]]) s = recordVisit(s, id, T1);
    expect(s.recent[0]).toBe(unit1[2]);
    expect(s.recent).toHaveLength(6);
    expect(new Set(s.recent).size).toBe(6);
    expect(recentLessons(s, emptyCatalog)).toEqual([]);
  });
});

describe('lab completion criteria', () => {
  it('a lab is complete only when every criterion of every module is met; repeats are ignored', () => {
    let s = emptyState('review', T0);
    s = recordLabCriterion(s, 'L01', 'a:one', required, T1);
    s = recordLabCriterion(s, 'L01', 'a:one', required, T1);
    s = recordLabCriterion(s, 'L01', 'b:one', required, T1);
    expect(s.labs.L01).toEqual({ criteria: ['a:one', 'b:one'], completedAt: null });
    expect(labStats(s, catalog.labs[0])).toMatchObject({ completedModules: 1, complete: false });
    s = recordLabCriterion(s, 'L01', 'b:two', required, T1);
    expect(s.labs.L01.completedAt).toBe(T1);
    expect(labStats(s, catalog.labs[0])).toMatchObject({ completedModules: 2, complete: true });
  });
  it('ignores criteria that are not part of the lab', () => {
    const s = emptyState('review', T0);
    expect(recordLabCriterion(s, 'L01', 'x:y', required, T1)).toBe(s);
  });
});

describe('quiz attempts', () => {
  it('keeps history, best and latest per mode; duplicate attempt ids are ignored', () => {
    let s = recordAttempt(emptyState('review', T0), attempt(), T1);
    s = recordAttempt(s, attempt(), T1);
    s = recordAttempt(s, attempt({ id: 'a-test-2', correct: 2, percent: 100 }), T1);
    s = recordAttempt(s, attempt({ id: 'a-test-3', correct: 0, percent: 0 }), T1);
    const q = quizStats(s, 'unit-1');
    expect(q.attempts).toHaveLength(3);
    expect(q.best?.percent).toBe(100);
    expect(q.latest?.percent).toBe(0);
    expect(q.byMode.find((m) => m.mode === 'quick')).toMatchObject({ attempts: 3, best: 100, latest: 0 });
  });
});

describe('Developer Passport', () => {
  const award = (s: ProgressState) => awardAchievements(s, passport, T1);
  it('defines the approved achievements and those added in Batches 1 to 3', () => {
    expect(ACHIEVEMENTS.map((a) => a.title)).toEqual([
      'First Lesson Completed',
      'First Interactive Lab Completed',
      'First Quiz Completed',
      'First Perfect Quiz Score',
      'Unit 1 Learning Completed',
      'Unit 2 Learning Completed',
      'Unit 3 Learning Completed',
      'Unit 4 Learning Completed',
      'Unit 5 Learning Completed',
      'C# Programmer',
      'Array and Collection Explorer',
      'OOP Practitioner',
      'Windows Forms Developer',
      'Interface Designer',
      'Database Explorer',
      'ADO.NET Developer',
      'SQL Safety Practitioner',
      'Student Management System Builder',
      'All Labs Completed',
      'All Units Completed',
      'Course Learning Journey Completed',
    ]);
  });
  it('awards each achievement once, by deterministic rules', () => {
    let s = emptyState('review', T0);
    expect(award(s).awarded).toEqual([]);
    s = recordVisit(s, unit1[0], T1);
    expect(award(s).awarded).toEqual([]); // visiting is not completing
    s = award(setLessonComplete(s, unit1[0], true, T1)).state;
    expect(Object.keys(s.achievements)).toEqual(['first-lesson']);
    expect(award(s).awarded).toEqual([]); // no duplicate award
    s = award(recordAttempt(s, attempt({ mode: 'topic', topic: 'c403-u1-t01', correct: 2, percent: 100 }), T1)).state;
    expect(s.achievements['first-quiz']).toBe(T1);
    expect(s.achievements['first-perfect-score']).toBeUndefined(); // Topic Practice does not count
    s = award(recordAttempt(s, attempt({ id: 'a-test-9', correct: 2, percent: 100 }), T1)).state;
    expect(s.achievements['first-perfect-score']).toBe(T1);
    for (const r of required) s = recordLabCriterion(s, 'L01', r, required, T1);
    s = award(s).state;
    expect(s.achievements['first-lab']).toBe(T1);
    for (const id of unit1.slice(0, 10)) s = setLessonComplete(s, id, true, T1);
    expect(award(s).awarded).toEqual([]);
    s = award(setLessonComplete(s, unit1[10], true, T1)).state;
    expect(Object.keys(s.achievements).sort()).toEqual([
      'first-lab',
      'first-lesson',
      'first-perfect-score',
      'first-quiz',
      'unit-1-complete',
    ]);
    // Earned achievements stay earned after "Mark as incomplete".
    s = award(setLessonComplete(s, unit1[0], false, T1)).state;
    expect(s.achievements['unit-1-complete']).toBe(T1);
  });
});

describe('storage', () => {
  it('persists across store instances (refresh) and keeps review and production apart', () => {
    const mem = new MemoryStorage();
    store(mem).update((s, now) => setLessonComplete(s, unit1[0], true, now));
    expect(store(mem).getState().lessons[unit1[0]].completedAt).toBe(T1);
    expect(store(mem, 'production').getState().lessons).toEqual({});
    expect([...mem.data.keys()]).toEqual([storageKey('review')]);
  });
  it('the store awards achievements on update and reset clears everything', () => {
    const mem = new MemoryStorage();
    const st = store(mem);
    expect(st.update((s, now) => setLessonComplete(s, unit1[0], true, now))).toEqual(['first-lesson']);
    st.reset();
    expect(st.getState()).toEqual(emptyState('review', T1));
    expect(mem.data.size).toBe(0);
    expect(store(mem).getState().achievements).toEqual({});
  });
  it('an imported record gains every achievement its activity already earns (achievement consistency)', () => {
    const mem = new MemoryStorage();
    const st = store(mem);
    const imported = setLessonComplete(recordVisit(emptyState('review', T0), unit1[0], T0), unit1[0], true, T0);
    expect(imported.achievements).toEqual({});
    st.replace(imported);
    expect(Object.keys(st.getState().achievements)).toEqual(['first-lesson']);
    expect(Object.keys(store(mem).getState().achievements)).toEqual(['first-lesson']);
  });
  it('unavailable storage: works in memory for the page, reports "unavailable"', () => {
    const st = store(null);
    st.update((s, now) => setLessonComplete(s, unit1[0], true, now));
    expect(st.getStatus()).toBe('unavailable');
    expect(st.getState().lessons[unit1[0]].completedAt).toBe(T1);
    const throwing = {
      getItem: () => {
        throw new Error('SecurityError');
      },
      setItem: () => {
        throw new Error('x');
      },
      removeItem: () => {},
    };
    const st2 = createProgressStore({ mode: 'review', storage: throwing, knownTopics, passport, now: () => T1 });
    expect(st2.getStatus()).toBe('unavailable');
    expect(st2.update((s, now) => recordVisit(s, unit1[0], now))).toEqual([]);
  });
  it('corrupted data is set aside (not lost) and a fresh record starts', () => {
    for (const bad of ['{not json', '{"schema":1,"app":"c403-learning-lab","mode":"review","lessons":"<script>"}', '[]']) {
      const mem = new MemoryStorage();
      mem.setItem(storageKey('review'), bad);
      const st = store(mem);
      expect(st.getStatus()).toBe('recovered');
      expect(st.getState().lessons).toEqual({});
      expect(mem.getItem(backupKey('review'))).toBe(bad);
      expect(mem.getItem(storageKey('review'))).toBeNull();
    }
  });
  it('data from a newer schema is never overwritten', () => {
    const mem = new MemoryStorage();
    const newer = JSON.stringify({ ...emptyState('review', T0), schema: 2 });
    mem.setItem(storageKey('review'), newer);
    const st = store(mem);
    expect(st.getStatus()).toBe('incompatible');
    st.update((s, now) => setLessonComplete(s, unit1[0], true, now));
    expect(mem.getItem(storageKey('review'))).toBe(newer);
  });
});

describe('migration', () => {
  it('version 1 passes through; newer and invalid versions are refused', () => {
    expect(migrate(emptyState('review', T0))).toMatchObject({ ok: true, from: 1 });
    expect(migrate({ schema: 2 })).toEqual({ ok: false, reason: 'newer', version: 2 });
    expect(migrate({ schema: 0 })).toEqual({ ok: false, reason: 'not-progress' });
    expect(migrate('x')).toEqual({ ok: false, reason: 'not-progress' });
  });
  it('applies registered migrations step by step (framework for future versions)', () => {
    const r = migrate({ schema: 1, a: 1 }, 3, { 1: (o) => ({ ...o, b: 2 }), 2: (o) => ({ ...o, c: 3 }) });
    expect(r).toEqual({ ok: true, from: 1, value: { schema: 3, a: 1, b: 2, c: 3 } });
    expect(migrate({ schema: 1 }, 3, { 2: (o) => o })).toEqual({ ok: false, reason: 'unsupported', version: 1 });
  });
});

describe('export and import', () => {
  const full = () => {
    let s = recordVisit(emptyState('review', T0), unit1[0], T1);
    s = setLessonComplete(s, unit1[0], true, T1);
    s = recordLabCriterion(s, 'L01', 'a:one', required, T1);
    s = recordAttempt(s, attempt(), T1);
    return awardAchievements(s, passport, T1).state;
  };
  it('round-trips a versioned JSON export', () => {
    const s = full();
    const text = exportJson(s);
    expect(JSON.parse(text)).toMatchObject({ schema: 1, app: 'c403-learning-lab', mode: 'review' });
    expect(parseImport(text, ctx)).toEqual({ ok: true, state: s });
  });
  it('rejects files from the other build mode (review and production stay separate)', () => {
    const r = parseImport(exportJson(full()), { ...ctx, mode: 'production' });
    expect(r.ok).toBe(false);
    expect(!r.ok && r.errors[0]).toMatch(/review build/);
  });
  const reject = (v: unknown) => {
    const r = parseImport(typeof v === 'string' ? v : JSON.stringify(v), ctx);
    expect(r.ok).toBe(false);
    return r.ok ? [] : r.errors;
  };
  it('rejects invalid files with clear messages', () => {
    expect(reject('not json')).toEqual(['The file is not valid JSON.']);
    expect(reject({ hello: 'world' })).toEqual(['The file is not a C# .NET Learning Lab progress file.']);
    expect(reject({ ...full(), schema: 9 })[0]).toMatch(/newer version/);
    expect(reject('x'.repeat(LIMITS.bytes + 1))[0]).toMatch(/too large/);
  });
  it('cannot introduce executable content or arbitrary state', () => {
    const s = full();
    expect(reject({ ...s, extra: { run: 'alert(1)' } })[0]).toMatch(/Unknown fields: extra/);
    expect(reject({ ...s, lessons: { '<img src=x onerror=alert(1)>': s.lessons[unit1[0]] } })[0]).toMatch(/Unknown lesson id/);
    expect(reject({ ...s, lessons: { 'c403-u9-t99': s.lessons[unit1[0]] } })[0]).toMatch(/Unknown lesson id/);
    expect(reject({ ...s, lessons: { [unit1[0]]: { ...s.lessons[unit1[0]], completedAt: 'javascript:alert(1)' } } })[0]).toMatch(
      /Invalid progress for lesson/,
    );
    expect(reject({ ...s, labs: { L01: { criteria: ['a:one', '<b>'], completedAt: null } } })[0]).toMatch(/Invalid progress for lab/);
    expect(reject({ ...s, achievements: { 'super-badge': T1 } })[0]).toMatch(/Invalid achievement/);
    expect(reject({ ...s, quizAttempts: [attempt({ percent: 99 })] })[0]).toMatch(/Invalid quiz attempt/);
    expect(reject({ ...s, quizAttempts: [attempt({ questionIds: ['u1-q001', 'u1-q001'] })] })[0]).toMatch(/Invalid quiz attempt/);
    expect(reject(JSON.parse(`{"__proto__":{"polluted":true},${exportJson(s).trim().slice(1)}`))[0]).toMatch(/Unknown fields/);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });
});

describe('practical and supplementary activities (Batch 1, additive field)', () => {
  it('records saved before Batch 1 stay valid, load unchanged and gain no field until an activity is marked', () => {
    const old = recordAttempt(setLessonComplete(emptyState('review', T0), 'c403-u1-t01', true, T1), attempt(), T1);
    expect('activities' in old).toBe(false);
    const storage = new MemoryStorage();
    storage.setItem(storageKey('review'), JSON.stringify(old));
    const st = store(storage);
    expect(st.getStatus()).toBe('ok');
    expect(st.getState()).toEqual(old);
    expect(parseImport(exportJson(old), ctx)).toMatchObject({ ok: true });
    st.update((s, now) => setActivityDone(s, 'p2-07', true, now));
    expect(st.getState()).toMatchObject({ schema: 1, activities: { 'p2-07': T1 }, quizAttempts: old.quizAttempts });
    expect(st.getState().lessons).toEqual(old.lessons);
    expect(store(storage).getState().activities).toEqual({ 'p2-07': T1 });
  });
  it('marks and unmarks; repeating an action changes nothing', () => {
    const s = setActivityDone(emptyState('review', T0), 'oop-01', true, T1);
    expect(setActivityDone(s, 'oop-01', true, T0)).toBe(s);
    expect(setActivityDone(s, 'oop-01', false, T1).activities).toEqual({});
    const empty = emptyState('review', T0);
    expect(setActivityDone(empty, 'oop-01', false, T1)).toBe(empty);
  });
  it('export and import round trip; invalid ids, times and markup are rejected', () => {
    const s = setActivityDone(emptyState('review', T0), 'p2-01', true, T1);
    expect(parseImport(exportJson(s), ctx)).toEqual({ ok: true, state: s });
    for (const activities of [{ 'p9-01': T1 }, { 'p2-01': 'yesterday' }, { '<b>': T1 }, [], 'x'])
      expect(parseImport(JSON.stringify({ ...s, activities }), ctx).ok).toBe(false);
  });
  it('is counted separately and never changes the official lesson figures', () => {
    const s = setActivityDone(setActivityDone(emptyState('review', T0), 'p2-01', true, T1), 'oop-01', true, T1);
    expect(activityStats(s, catalog.practicals)).toMatchObject({ done: 1, percent: 50 });
    expect(activityStats(s, catalog.supplementary)).toMatchObject({ done: 1, percent: 100 });
    expect(lessonStats(s, catalog)).toMatchObject({ available: 11, official: 64, percent: 0 });
    expect(activityStats(s, [])).toMatchObject({ done: 0, percent: null });
  });
});

describe('Unit 2 progress (Batch 1)', () => {
  const T2 = '2026-12-12T10:00:00.000Z';
  const u2 = (over: Partial<QuizAttemptRecord> = {}) =>
    attempt({
      id: 'a-test-2',
      quiz: 'unit-2',
      questionIds: ['u2-q001', 'u2-q012'],
      byTopic: [
        { topic: 'c403-u2-t01', correct: 1, total: 1 },
        { topic: 'c403-u2-t02', correct: 0, total: 1 },
      ],
      ...over,
    });
  it('unit-2-complete needs all eight Unit 2 lessons and leaves Unit 1 achievements alone', () => {
    let s = emptyState('review', T0);
    for (const id of unit2.slice(0, 7)) s = setLessonComplete(s, id, true, T1);
    expect(awardAchievements(s, passport, T1).awarded).toEqual(['first-lesson']);
    s = setLessonComplete(s, unit2[7], true, T1);
    expect(awardAchievements(s, passport, T1).awarded).toEqual(['first-lesson', 'unit-2-complete']);
  });
  it.each([
    ['unit-3-complete', unit3],
    ['unit-4-complete', unit4],
  ])('%s needs every lesson of its unit', (id, topics) => {
    let s = emptyState('review', T0);
    for (const t of topics.slice(1)) s = setLessonComplete(s, t, true, T1);
    expect(awardAchievements(s, passport, T1).awarded).toEqual(['first-lesson']);
    s = setLessonComplete(s, topics[0], true, T1);
    expect(awardAchievements(s, passport, T1).awarded).toEqual(['first-lesson', id]);
  });
  it('the largest realistic record still fits the import limit', () => {
    let s = emptyState('review', T0);
    for (const t of allTopics()) s = setLessonComplete(s, t.id, true, T1);
    const questionIds = Array.from({ length: 95 }, (_, i) => `u3-q${String(i + 1).padStart(3, '0')}`);
    const byTopic = unit3.map((topic) => ({ topic, correct: 5, total: 5 }));
    for (let i = 0; i < 100; i++)
      s = recordAttempt(
        s,
        u2({
          id: `a-max-${i}`,
          quiz: 'unit-3',
          mode: 'complete',
          questionIds,
          byTopic,
          total: 95,
          answered: 95,
          correct: 95,
          percent: 100,
        }),
        T2,
      );
    s = { ...s, activities: Object.fromEntries(Array.from({ length: 99 }, (_, i) => [`p3-${String(i + 1).padStart(2, '0')}`, T1])) };
    s.activities!['mp-03'] = T1;
    const json = exportJson(s);
    expect(new TextEncoder().encode(json).length).toBeLessThan(LIMITS.bytes / 2);
    expect(parseImport(json, ctx)).toEqual({ ok: true, state: s });
  });
  it('attempts of the two quizzes are stored together but counted separately', () => {
    const s = recordAttempt(recordAttempt(emptyState('review', T0), attempt(), T1), u2(), T2);
    expect(validateState(s, ctx)).toEqual([]);
    expect(quizStats(s, 'unit-1').attempts).toHaveLength(1);
    expect(quizStats(s, 'unit-2').attempts).toHaveLength(1);
    expect(parseImport(exportJson(s), ctx)).toEqual({ ok: true, state: s });
  });
  it('topic performance adds up every attempt of that quiz', () => {
    let s = recordAttempt(emptyState('review', T0), u2(), T1);
    s = recordAttempt(
      s,
      u2({ id: 'a-test-3', mode: 'topic', topic: 'c403-u2-t02', byTopic: [{ topic: 'c403-u2-t02', correct: 2, total: 3 }] }),
      T2,
    );
    s = recordAttempt(s, attempt(), T2);
    expect(quizTopicStats(s, 'unit-2')).toEqual([
      { topic: 'c403-u2-t01', correct: 1, total: 1, percent: 100 },
      { topic: 'c403-u2-t02', correct: 2, total: 4, percent: 50 },
    ]);
    expect(quizTopicStats(s, 'unit-9')).toEqual([]);
  });
  it('a full history of Complete Unit Tests can be exported and imported again', () => {
    let s = emptyState('review', T0);
    const questionIds = Array.from({ length: 88 }, (_, i) => `u2-q${String(i + 1).padStart(3, '0')}`);
    const byTopic = unit2.map((topic) => ({ topic, correct: 11, total: 11 }));
    for (let i = 0; i < 105; i++)
      s = recordAttempt(
        s,
        u2({ id: `a-full-${i}`, mode: 'complete', questionIds, byTopic, total: 88, answered: 88, correct: 88, percent: 100 }),
        T2,
      );
    expect(s.quizAttempts).toHaveLength(100);
    expect(parseImport(exportJson(s), ctx)).toEqual({ ok: true, state: s });
  });
});
