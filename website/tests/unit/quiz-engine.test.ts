import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { load } from 'js-yaml';
import { describe, expect, it } from 'vitest';
import { REPO_ROOT, loadManifest } from '../../scripts/lib/content-sources.mjs';
import {
  buildAttempt,
  isCorrect,
  MODE_SIZE,
  mulberry32,
  presentQuestions,
  respond,
  scoreAttempt,
  selectQuestions,
  validateBank,
  type BankAnswer,
  type BankQuestion,
} from '../../src/lib/quiz';
import { allTopics, getUnit } from '../../src/lib/syllabus';

const entry = loadManifest().assessments!.find((a) => a.id === 'U1-PRACTICE')!;
const bank = (load(readFileSync(path.join(REPO_ROOT, entry.questions), 'utf8')) as { questions: BankQuestion[] }).questions;
const answersFile = path.join(REPO_ROOT, entry.answers);
const hasAnswers = existsSync(answersFile);
const answers: BankAnswer[] = hasAnswers ? (load(readFileSync(answersFile, 'utf8')) as { answers: BankAnswer[] }).answers : [];
const known = new Set(allTopics().map((t) => t.id));
const unit1 = getUnit(1)!.topics.map((t) => t.id);

describe('Unit 1 question bank (single source: 5_QuestionBank/Unit-1/mcq.yaml)', () => {
  it('has 44 questions, every one mapped to an official Unit 1 topic id', () => {
    expect(bank).toHaveLength(44);
    for (const q of bank) expect(unit1).toContain(q.topic);
    expect(new Set(bank.map((q) => q.topic)).size).toBe(11);
  });
  it('is valid (ids, types, options) without answers', () => {
    expect(validateBank(bank, null, known)).toEqual([]);
  });
  it.runIf(hasAnswers)('practice answers match the bank one to one and are in range', () => {
    expect(validateBank(bank, answers, known)).toEqual([]);
  });
  it('the practice answers file is a separate dataset, never the restricted key', () => {
    expect(entry.answers).not.toMatch(/_private|answer-key/);
    if (hasAnswers) expect(readFileSync(answersFile, 'utf8')).toMatch(/classification: self-assessment-practice/);
  });
});

describe('validateBank', () => {
  const q = (id: string, topic = 'c403-u1-t01'): BankQuestion => ({
    id,
    topic,
    type: 'single',
    difficulty: 'easy',
    question: 'Q?',
    options: ['a', 'b'],
  });
  it('rejects invalid and duplicate ids and unknown topics', () => {
    expect(validateBank([q('u1-q001'), q('u1-q001')], null, known)).toContain('u1-q001: duplicate question id');
    expect(validateBank([q('bad')], null, known)).toContain('bad: invalid question id');
    expect(validateBank([q('u1-q001', 'c403-u9-t01')], null, known)[0]).toMatch(/unknown topic/);
  });
  it('rejects answers that are missing, duplicated, out of range or for unknown questions', () => {
    const qs = [q('u1-q001'), q('u1-q002')];
    const a = (id: string, answer: number | number[]) => ({ id, answer, explanation: 'Because it is so.' });
    const p = validateBank(qs, [a('u1-q001', 5), a('u1-q001', 0), a('u1-q009', 0)], known);
    expect(p).toContain('u1-q001: answer index out of range');
    expect(p).toContain('u1-q001: duplicate answer');
    expect(p).toContain('u1-q009: answer for a question that is not in the bank');
    expect(p).toContain('u1-q002: no practice answer');
  });
});

describe('selection per mode', () => {
  it('Quick, Standard and Complete select 10, 20 and 44 distinct questions', () => {
    for (const mode of ['quick', 'standard', 'complete'] as const) {
      const s = selectQuestions(bank, mode, mulberry32(7));
      expect(s).toHaveLength(Math.min(MODE_SIZE[mode], bank.length));
      expect(new Set(s.map((x) => x.id)).size).toBe(s.length);
    }
  });
  it('Quick Test spreads 10 questions over 10 different topics; Standard covers all 11 topics', () => {
    expect(new Set(selectQuestions(bank, 'quick', mulberry32(3)).map((x) => x.topic)).size).toBe(10);
    expect(new Set(selectQuestions(bank, 'standard', mulberry32(3)).map((x) => x.topic)).size).toBe(11);
  });
  it('Topic Practice selects exactly the questions of that topic', () => {
    const s = selectQuestions(bank, 'topic', mulberry32(1), 'c403-u1-t05');
    expect(s.map((x) => x.id).sort()).toEqual(
      bank
        .filter((x) => x.topic === 'c403-u1-t05')
        .map((x) => x.id)
        .sort(),
    );
    expect(() => selectQuestions(bank, 'topic', mulberry32(1))).toThrow();
  });
  it('is randomised but reproducible from a seed', () => {
    const a = buildAttempt(bank, 'standard', 42).map((x) => x.id);
    expect(buildAttempt(bank, 'standard', 42).map((x) => x.id)).toEqual(a);
    expect(buildAttempt(bank, 'standard', 43).map((x) => x.id)).not.toEqual(a);
  });
  it('shuffles options but keeps a mapping to the original indexes; true/false stays in order', () => {
    const p = presentQuestions(bank, mulberry32(9));
    let moved = 0;
    for (const [i, x] of p.entries()) {
      expect([...x.optionOrder].sort()).toEqual(bank[i].options.map((_, k) => k));
      x.options.forEach((o, d) => expect(o).toBe(bank[i].options[x.optionOrder[d]]));
      if (x.type === 'true-false') expect(x.optionOrder).toEqual([0, 1]);
      if (x.optionOrder.some((o, d) => o !== d)) moved++;
    }
    expect(moved).toBeGreaterThan(20);
  });
});

describe('scoring', () => {
  const qs: BankQuestion[] = [
    { id: 'u1-q001', topic: 'c403-u1-t01', type: 'single', difficulty: 'easy', question: 'A?', options: ['w', 'x', 'y', 'z'] },
    { id: 'u1-q002', topic: 'c403-u1-t01', type: 'multiple', difficulty: 'easy', question: 'B?', options: ['w', 'x', 'y', 'z'] },
    { id: 'u1-q003', topic: 'c403-u1-t02', type: 'true-false', difficulty: 'easy', question: 'C?', options: ['True', 'False'] },
  ];
  const key: BankAnswer[] = [
    { id: 'u1-q001', answer: 2, explanation: 'explanation one' },
    { id: 'u1-q002', answer: [0, 3], explanation: 'explanation two' },
    { id: 'u1-q003', answer: 1, explanation: 'explanation three' },
  ];
  it('scores on original indexes, whatever the display order', () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const p = presentQuestions(qs, mulberry32(seed));
      let r = {};
      // Click the displayed option whose original index is the right one.
      r = respond(r, p[0], p[0].optionOrder[p[0].optionOrder.indexOf(2)]);
      r = respond(r, p[1], 3);
      r = respond(r, p[1], 0);
      const res = scoreAttempt(p, r, key);
      expect(res.correct).toBe(2);
      expect(res.answered).toBe(2);
      expect(res.percent).toBe(67);
    }
  });
  it('multiple-answer questions need exactly the right set; toggling removes a choice', () => {
    const p = presentQuestions(qs, mulberry32(1), false);
    expect(isCorrect(key[1], [0])).toBe(false);
    expect(isCorrect(key[1], [0, 3, 1])).toBe(false);
    expect(isCorrect(key[1], [3, 0])).toBe(true);
    let r = respond({}, p[1], 1);
    r = respond(r, p[1], 1);
    expect(r['u1-q002']).toEqual([]);
  });
  it('unanswered questions score zero, no negative marking; topic breakdown adds up', () => {
    const p = presentQuestions(qs, mulberry32(1), false);
    const res = scoreAttempt(p, { 'u1-q003': [0] }, key);
    expect(res).toMatchObject({ total: 3, answered: 1, correct: 0, percent: 0 });
    expect(res.byTopic).toEqual([
      { topic: 'c403-u1-t01', correct: 0, total: 2 },
      { topic: 'c403-u1-t02', correct: 0, total: 1 },
    ]);
  });
  it.runIf(hasAnswers)('a Complete Unit Test answered from the practice key scores 44/44 after randomisation', () => {
    const p = buildAttempt(bank, 'complete', 2026);
    const map = new Map(answers.map((a) => [a.id, a]));
    const r = Object.fromEntries(p.map((x) => [x.id, ([] as number[]).concat(map.get(x.id)!.answer)]));
    expect(scoreAttempt(p, r, answers)).toMatchObject({ total: 44, correct: 44, percent: 100 });
  });
});

describe('engine with synthetic fixtures (no private or unapproved files needed)', () => {
  const dir = path.join(REPO_ROOT, 'website', 'tests', 'fixtures', 'quiz');
  const fq = (load(readFileSync(path.join(dir, 'synthetic-bank.yaml'), 'utf8')) as { questions: BankQuestion[] }).questions;
  const fa = (load(readFileSync(path.join(dir, 'synthetic-answers.yaml'), 'utf8')) as { answers: BankAnswer[] }).answers;
  it('the fixture is a valid bank with answers', () => {
    expect(validateBank(fq, fa, known)).toEqual([]);
  });
  for (const [mode, n] of [
    ['quick', 10],
    ['standard', 20],
    ['complete', 44],
  ] as const) {
    it(`${mode}: answering from the key scores ${n}/${n}; answering nothing scores 0 with no negative marks`, () => {
      const p = buildAttempt(fq, mode, 11);
      const key = new Map(fa.map((a) => [a.id, a]));
      const all = Object.fromEntries(p.map((x) => [x.id, ([] as number[]).concat(key.get(x.id)!.answer)]));
      expect(scoreAttempt(p, all, fa)).toMatchObject({ total: n, correct: n, percent: 100 });
      expect(scoreAttempt(p, {}, fa)).toMatchObject({ total: n, answered: 0, correct: 0, percent: 0 });
    });
  }
  it('topic practice on the fixture selects that topic only', () => {
    const p = buildAttempt(fq, 'topic', 5, 'c403-u1-t07');
    expect(p).toHaveLength(4);
    expect(new Set(p.map((x) => x.topic))).toEqual(new Set(['c403-u1-t07']));
  });
});

describe('weak topics and Quiz Centre attempts', () => {
  it('needs at least three answered questions and a score under 60 percent', async () => {
    const { weakTopics } = await import('../../src/lib/progress/stats');
    const attempt = (topic: string, correct: number, total: number) => ({ byTopic: [{ topic, correct, total }] });
    const state = { quizAttempts: [attempt('c403-u1-t01', 0, 2), attempt('c403-u5-t04', 1, 3), attempt('c403-u2-t01', 2, 3)] };
    expect(weakTopics(state as never).map((t) => t.topic)).toEqual(['c403-u5-t04']);
  });
  it('picks the requested number of distinct questions', async () => {
    const { buildAttempt } = await import('../../src/lib/quiz');
    const bank = Array.from({ length: 30 }, (_, i) => ({
      id: `u1-q${String(i + 1).padStart(3, '0')}`,
      topic: `c403-u1-t${String((i % 6) + 1).padStart(2, '0')}`,
      type: 'single' as const,
      difficulty: 'easy' as const,
      question: `q${i}`,
      options: ['a', 'b'],
    }));
    const picked = buildAttempt(bank, 'mixed', 1, undefined, 25);
    expect(new Set(picked.map((q) => q.id)).size).toBe(25);
  });
});
