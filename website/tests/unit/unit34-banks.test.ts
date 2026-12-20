import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { load } from 'js-yaml';
import { describe, expect, it } from 'vitest';
import { loadManifest, REPO_ROOT } from '../../scripts/lib/content-sources.mjs';
import { buildAttempt, scoreAttempt, validateBank, type BankAnswer, type BankQuestion } from '../../src/lib/quiz';
import { allTopics, getUnit } from '../../src/lib/syllabus';
import { recorded } from './approvals';

const read = (f: string) => readFileSync(path.join(REPO_ROOT, f), 'utf8').replace(/\r\n/g, '\n');
const known = new Set(allTopics().map((t) => t.id));

describe.each([3, 4, 5])('Unit %i question bank', (n) => {
  const entry = loadManifest().assessments!.find((a) => a.id === `U${n}-PRACTICE`)!;
  const bankText = read(entry.questions);
  const bank = (load(bankText) as { questions: BankQuestion[] }).questions;
  const hasAnswers = existsSync(path.join(REPO_ROOT, entry.answers));
  const answers = hasAnswers ? (load(read(entry.answers)) as { answers: BankAnswer[] }).answers : [];
  const unit = getUnit(n)!.topics;
  const written = read(`5_QuestionBank/Unit-${n}/Unit-${n}_Question_Bank.md`);
  const section = (h: string) => new RegExp(`^## ${h}[^\\n]*\\n([\\s\\S]*?)(?=^## |$(?![\\s\\S]))`, 'm').exec(written)![1];

  it('has at least 80 valid, distinct MCQs covering every official topic', () => {
    expect(bank.length).toBeGreaterThanOrEqual(80);
    expect(validateBank(bank, null, known)).toEqual([]);
    for (const t of unit) expect(bank.filter((q) => q.topic === t.id).length, t.code).toBeGreaterThanOrEqual(5);
    expect(new Set(bank.map((q) => `${q.question}|${q.code ?? ''}`)).size).toBe(bank.length);
  });
  it('is approved only on record and publishes no answer or explanation', () => {
    expect(entry.approved).toBe(recorded(entry.id));
    expect(bankText).toContain('containsAnswers: false');
    expect(bankText).not.toMatch(/^\s+(answer|explanation|verify|verifyForms|correct):/m);
    expect(written).toContain('containsAnswers: false');
    expect(written).toContain('previous-year university examination questions');
    expect(written).not.toMatch(/^```text/m);
  });
  it('has at least 100 questions for Unit 5', () => {
    if (n === 5) expect(bank.length).toBeGreaterThanOrEqual(100);
  });
  it.each([
    ['A\\. Short-answer questions', 30],
    ['B\\. Descriptive questions', 25],
    ['C\\. Programming', 20],
  ])('section %s has at least %i tagged questions without repeats', (h, min) => {
    const items = section(h).match(/^\d+\. .*$/gm) ?? [];
    expect(items.length).toBeGreaterThanOrEqual(min);
    for (const i of items) expect(i).toMatch(new RegExp(`^\\d+\\. \\[${n}\\.\\d{1,2}\\] \\((easy|moderate|challenging)\\) `));
    expect(new Set(items.map((i) => i.replace(/^\d+\. \[[^\]]+\] \(\w+\) /, ''))).size).toBe(items.length);
  });
  it('has 15 behaviour-prediction and 10 debugging programs', () => {
    expect(section('E\\.').match(/^### E\d+ \[\d\.\d{1,2}\] \(\w+\)$/gm)).toHaveLength(15);
    expect(section('F\\. Debugging').match(/^### F\d+ \[\d\.\d{1,2}\] \(\w+\)$/gm)).toHaveLength(10);
    expect(written.match(/^```csharp title="[EF]\d+"$/gm)).toHaveLength(25);
  });
  it.runIf(hasAnswers)('practice answers match the bank; the key scores 100 percent and positions vary', () => {
    expect(validateBank(bank, answers, known)).toEqual([]);
    const p = buildAttempt(bank, 'complete', 2026);
    const key = new Map(answers.map((a) => [a.id, a]));
    const all = Object.fromEntries(p.map((x) => [x.id, ([] as number[]).concat(key.get(x.id)!.answer)]));
    expect(scoreAttempt(p, all, answers)).toMatchObject({ total: bank.length, correct: bank.length, percent: 100 });
    for (const k of [0, 1, 2, 3]) expect(answers.filter((a) => a.answer === k).length).toBeGreaterThan(8);
  });
});
