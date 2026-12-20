import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { load } from 'js-yaml';
import { describe, expect, it } from 'vitest';
import { loadManifest, REPO_ROOT } from '../../scripts/lib/content-sources.mjs';
import { buildAttempt, scoreAttempt, validateBank, type BankAnswer, type BankQuestion } from '../../src/lib/quiz';
import { allTopics, getUnit } from '../../src/lib/syllabus';
import { recorded } from './approvals';

const entry = loadManifest().assessments!.find((a) => a.id === 'U2-PRACTICE')!;
const read = (f: string) => readFileSync(path.join(REPO_ROOT, f), 'utf8').replace(/\r\n/g, '\n');
const bankText = read(entry.questions);
const bank = (load(bankText) as { questions: BankQuestion[] }).questions;
const hasAnswers = existsSync(path.join(REPO_ROOT, entry.answers));
const answers = hasAnswers ? (load(read(entry.answers)) as { answers: BankAnswer[] }).answers : [];
const known = new Set(allTopics().map((t) => t.id));
const unit2 = getUnit(2)!.topics;
const written = read('5_QuestionBank/Unit-2/Unit-2_Question_Bank.md');
const section = (h: string) => new RegExp(`^## ${h}[^\\n]*\\n([\\s\\S]*?)(?=^## |$(?![\\s\\S]))`, 'm').exec(written)![1];

describe('Unit 2 MCQ bank', () => {
  it('has at least 80 valid questions, 11 for every official Unit 2 topic', () => {
    expect(bank.length).toBeGreaterThanOrEqual(80);
    expect(validateBank(bank, null, known)).toEqual([]);
    for (const t of unit2) expect(bank.filter((q) => q.topic === t.id).length, t.code).toBe(11);
  });
  it('uses every question type and difficulty; no question is repeated', () => {
    expect(new Set(bank.map((q) => q.type))).toEqual(new Set(['single', 'multiple', 'true-false', 'output']));
    expect(new Set(bank.map((q) => q.difficulty))).toEqual(new Set(['easy', 'moderate', 'challenging']));
    expect(new Set(bank.map((q) => `${q.question}|${q.code ?? ''}`)).size).toBe(bank.length);
    for (const q of bank.filter((x) => x.type === 'output')) expect(q.code, q.id).toBeTruthy();
  });
  it('is unapproved and contains no answer, explanation or marker of the right option', () => {
    expect(entry.approved).toBe(recorded(entry.id));
    expect(bankText).toContain('containsAnswers: false');
    expect(bankText).not.toMatch(/^\s+(answer|explanation|verify|verifyCode|correct):/m);
    for (const q of bank) for (const o of q.options) expect(o).not.toMatch(/^\*|\(correct\)/i);
  });
  it.runIf(hasAnswers)('practice answers match the bank one to one; a Complete Unit Test from the key scores 100 percent', () => {
    expect(validateBank(bank, answers, known)).toEqual([]);
    const p = buildAttempt(bank, 'complete', 2026);
    expect(p).toHaveLength(bank.length);
    const key = new Map(answers.map((a) => [a.id, a]));
    const all = Object.fromEntries(p.map((x) => [x.id, ([] as number[]).concat(key.get(x.id)!.answer)]));
    expect(scoreAttempt(p, all, answers)).toMatchObject({ total: bank.length, correct: bank.length, percent: 100 });
  });
  it.runIf(hasAnswers)('the right option is not always in the same place', () => {
    const at = [0, 1, 2, 3].map((k) => answers.filter((a) => a.answer === k).length);
    for (const n of at) expect(n).toBeGreaterThan(8);
  });
  it('Quick and Standard Tests spread over all eight topics, and code travels with the question', () => {
    for (const mode of ['quick', 'standard'] as const) {
      const p = buildAttempt(bank, mode, 5);
      expect(new Set(p.map((q) => q.topic)).size).toBe(8);
      for (const q of p) expect(q.code).toBe(bank.find((b) => b.id === q.id)!.code);
    }
  });
});

describe('Unit 2 written question bank', () => {
  it.each([
    ['A\\. Short-answer questions', 30],
    ['B\\. Descriptive questions', 25],
    ['C\\. Programming questions', 20],
  ])('section %s has at least %i questions covering all topics, with topic and difficulty', (h, n) => {
    const items = section(h).match(/^\d+\. .*$/gm) ?? [];
    expect(items.length).toBeGreaterThanOrEqual(n);
    for (const i of items) expect(i).toMatch(/^\d+\. \[2\.[1-8]\] \((easy|moderate|challenging)\) /);
    for (const t of unit2)
      expect(
        items.some((i) => i.includes(`[${t.code}]`)),
        t.code,
      ).toBe(true);
  });
  it('has 15 output-prediction and 10 debugging questions with code and without answers', () => {
    expect(section('E\\. Output prediction').match(/^### E\d+ \[2\.[1-8]\] \(\w+\)$/gm)).toHaveLength(15);
    expect(section('F\\. Debugging').match(/^### F\d+ \[2\.[1-8]\] \(\w+\)$/gm)).toHaveLength(10);
    expect(written.match(/^```csharp title="[EF]\d+"$/gm)).toHaveLength(25);
    expect(written).not.toMatch(/^```text/m);
    expect(written).toContain('containsAnswers: false');
    expect(written).toContain('previous-year university examination questions');
  });
});

describe('execution evidence', () => {
  it('the report shows no failure, is labelled as a compatibility run and gives no answers', () => {
    const report = read('docs/verification/question-bank-unit2-net8.md');
    expect(report).toContain('NOT a verification against the .NET 10 reference baseline');
    expect(report).toMatch(/Result: \d+ passed, 0 failed/);
    expect(report).not.toMatch(/Exception|CS\d{4}|compiler error/);
  });
});
