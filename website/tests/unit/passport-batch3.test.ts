import { describe, expect, it } from 'vitest';
import { MISSIONS, stepDone } from '../../src/lib/passport/missions';
import { ACHIEVEMENTS, awardAchievements } from '../../src/lib/passport/rules';
import { emptyState, type ProgressState } from '../../src/lib/progress/schema';
import { recentHistory, recommendedNext, type Catalog } from '../../src/lib/progress/stats';

const T = '2026-12-13T10:00:00.000Z';
const topics = (unit: number, n: number) => Array.from({ length: n }, (_, i) => `c403-u${unit}-t${String(i + 1).padStart(2, '0')}`);
const ctx = {
  unit1Topics: topics(1, 11),
  unit2Topics: topics(2, 8),
  unit3Topics: topics(3, 19),
  unit4Topics: topics(4, 13),
  unit5Topics: topics(5, 13),
};
const state = (patch: Partial<ProgressState>): ProgressState => ({ ...emptyState('review', T), ...patch });
const marked = (...ids: string[]) => Object.fromEntries(ids.map((id) => [id, T]));
const awarded = (s: ProgressState) => awardAchievements(s, ctx, T).awarded;
const completed = { firstVisitedAt: T, lastVisitedAt: T, visits: 1, completedAt: T };

describe('Batch 3 achievements', () => {
  it('has unique ids that fit the stored format', () => {
    expect(new Set(ACHIEVEMENTS.map((a) => a.id)).size).toBe(ACHIEVEMENTS.length);
    for (const a of ACHIEVEMENTS) expect(a.id).toMatch(/^[a-z0-9-]{3,40}$/);
  });
  it('awards a practical milestone at five programs of its unit, not four', () => {
    const four = state({ activities: marked('p5-01', 'p5-02', 'p5-03', 'p5-04', 'p4-01') });
    expect(awarded(four)).not.toContain('adonet-developer');
    expect(awarded(state({ activities: marked('p5-01', 'p5-02', 'p5-03', 'p5-04', 'p5-05') }))).toContain('adonet-developer');
  });
  it('needs both the lesson and the injection scenario for SQL safety', () => {
    const lab = { L10: { criteria: ['sql-injection:trace', 'sql-injection:predict'], completedAt: null } };
    expect(awarded(state({ labs: lab }))).not.toContain('sql-safety');
    expect(awarded(state({ labs: lab, lessons: { 'c403-u5-t04': completed } }))).toContain('sql-safety');
  });
  it('awards the course journey only when every part is recorded', () => {
    const lessons = Object.fromEntries(
      Object.values(ctx)
        .flat()
        .map((id) => [id, completed]),
    );
    const labs = Object.fromEntries(
      Array.from({ length: 10 }, (_, i) => [`L${String(i + 1).padStart(2, '0')}`, { criteria: [], completedAt: T }]),
    );
    const quizAttempts = [1, 2, 3, 4, 5].map((n) => ({ quiz: `unit-${n}`, mode: 'quick', total: 10, correct: 5 }));
    const all = state({ lessons, labs, quizAttempts: quizAttempts as never, activities: marked('cap-01') });
    expect(awarded(all)).toEqual(expect.arrayContaining(['unit-5-complete', 'all-units', 'all-labs', 'course-journey']));
    expect(awarded(state({ ...all, activities: {} }))).not.toContain('course-journey');
  });
});

describe('missions and suggestions', () => {
  it('a mission step follows the learning record', () => {
    const scenario = MISSIONS.find((m) => m.id === 'connect-database')!.steps[1]!;
    expect(stepDone(state({}), scenario)).toBe(false);
    expect(stepDone(state({ labs: { L10: { criteria: ['connection:trace', 'connection:predict'], completedAt: null } } }), scenario)).toBe(
      true,
    );
  });
  const catalog: Catalog = {
    lessons: [{ id: 'c403-u1-t01', code: '1.1', title: 'Overview', unit: 1, href: '/a' }],
    units: [],
    labs: [],
    quizzes: [],
    practicals: [],
    supplementary: [],
  };
  it('suggests the next lesson and lists history newest first', () => {
    expect(recommendedNext(state({}), catalog).map((x) => x.kind)).toEqual(['lesson']);
    const s = state({ lessons: { 'c403-u1-t01': completed } });
    expect(recentHistory(s, catalog)).toEqual([{ at: T, text: 'Completed lesson 1.1 Overview' }]);
  });
});

describe('export size with a full-course history', () => {
  it('stays within the import limit for 100 long mixed attempts and every lesson', async () => {
    const { exportJson } = await import('../../src/lib/progress/io');
    const { LIMITS } = await import('../../src/lib/progress/schema');
    const all = Object.values(ctx).flat();
    const attempt = (i: number) => ({
      id: `attempt-${String(i).padStart(4, '0')}`,
      quiz: 'course',
      mode: 'mixed',
      topic: null,
      startedAt: T,
      submittedAt: T,
      questionIds: Array.from({ length: 50 }, (_, q) => `u${(q % 5) + 1}-q${String(q + 1).padStart(3, '0')}`),
      total: 50,
      answered: 50,
      correct: 25,
      percent: 50,
      byTopic: all.slice(0, 50).map((topic) => ({ topic, correct: 0, total: 1 })),
    });
    const s = state({
      lessons: Object.fromEntries(all.map((id) => [id, completed])),
      quizAttempts: Array.from({ length: LIMITS.attempts }, (_, i) => attempt(i)) as never,
    });
    expect(Buffer.byteLength(exportJson(s))).toBeLessThan(LIMITS.bytes);
  });
});
