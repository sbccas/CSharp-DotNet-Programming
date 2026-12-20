/**
 * Quiz engine: pure functions for validating a question bank, selecting questions for a mode,
 * shuffling options, and scoring. Scoring always works on ORIGINAL option indexes, so the
 * display order never changes the result.
 */
import { mulberry32, shuffle, type Rng } from './rng';
import {
  MODE_SIZE,
  type BankAnswer,
  type BankQuestion,
  type PresentedQuestion,
  type QuizMode,
  type QuizResult,
  type Responses,
} from './types';

const QUESTION_ID = /^u[1-5]-q\d{3}$/;
const TOPIC_ID = /^c403-u[1-5]-t\d{2}$/;

/** Problems with a bank and its practice answers (empty = valid). knownTopics: official topic ids. */
export function validateBank(questions: BankQuestion[], answers: BankAnswer[] | null, knownTopics: Set<string>): string[] {
  const problems: string[] = [];
  const ids = new Set<string>();
  for (const q of questions) {
    if (!QUESTION_ID.test(q.id)) problems.push(`${q.id}: invalid question id`);
    if (ids.has(q.id)) problems.push(`${q.id}: duplicate question id`);
    ids.add(q.id);
    if (!TOPIC_ID.test(q.topic) || !knownTopics.has(q.topic)) problems.push(`${q.id}: unknown topic ${q.topic}`);
    if (!['single', 'multiple', 'true-false', 'output'].includes(q.type)) problems.push(`${q.id}: unknown type ${q.type}`);
    if (q.code !== undefined && (typeof q.code !== 'string' || !q.code.trim())) problems.push(`${q.id}: empty code`);
    if (!Array.isArray(q.options) || q.options.length < 2) problems.push(`${q.id}: needs at least two options`);
    if (new Set(q.options).size !== q.options.length) problems.push(`${q.id}: duplicate options`);
  }
  if (answers) {
    const seen = new Set<string>();
    for (const a of answers) {
      const q = questions.find((x) => x.id === a.id);
      if (!q) {
        problems.push(`${a.id}: answer for a question that is not in the bank`);
        continue;
      }
      if (seen.has(a.id)) problems.push(`${a.id}: duplicate answer`);
      seen.add(a.id);
      const list = Array.isArray(a.answer) ? a.answer : [a.answer];
      if (!list.length || list.some((i) => !Number.isInteger(i) || i < 0 || i >= q.options.length))
        problems.push(`${a.id}: answer index out of range`);
      if ((q.type === 'multiple') !== Array.isArray(a.answer)) problems.push(`${a.id}: answer shape does not match type ${q.type}`);
      if (!a.explanation || a.explanation.trim().length < 10) problems.push(`${a.id}: explanation missing`);
    }
    for (const q of questions) if (!seen.has(q.id)) problems.push(`${q.id}: no practice answer`);
  }
  return problems;
}

/**
 * Questions for one attempt. Topic Practice: every question of the chosen topic. Other modes:
 * a random selection of MODE_SIZE questions spread across topics as evenly as possible
 * (round-robin over shuffled topics), capped at the bank size.
 */
export function selectQuestions(bank: BankQuestion[], mode: QuizMode, rng: Rng, topic?: string, limit?: number): BankQuestion[] {
  if (mode === 'topic') {
    if (!topic) throw new Error('Topic Practice needs a topic');
    return shuffle(
      bank.filter((q) => q.topic === topic),
      rng,
    );
  }
  const size = Math.min(limit ?? MODE_SIZE[mode], bank.length);
  if (size === bank.length) return shuffle(bank, rng);
  const byTopic = new Map<string, BankQuestion[]>();
  for (const q of bank) byTopic.set(q.topic, [...(byTopic.get(q.topic) ?? []), q]);
  const pools = shuffle([...byTopic.values()], rng).map((p) => shuffle(p, rng));
  const picked: BankQuestion[] = [];
  for (let round = 0; picked.length < size; round++) {
    for (const pool of pools) {
      if (picked.length >= size) break;
      if (pool[round]) picked.push(pool[round]);
    }
  }
  return shuffle(picked, rng);
}

/** Present questions with shuffled options. True/false options keep their natural order. */
export function presentQuestions(questions: BankQuestion[], rng: Rng, shuffleOptions = true): PresentedQuestion[] {
  return questions.map((q) => {
    const natural = q.options.map((_, i) => i);
    const order = shuffleOptions && q.type !== 'true-false' ? shuffle(natural, rng) : natural;
    return {
      id: q.id,
      topic: q.topic,
      type: q.type,
      question: q.question,
      ...(q.code ? { code: q.code } : {}),
      optionOrder: order,
      options: order.map((i) => q.options[i]),
    };
  });
}

/** Build one attempt's question set (selection + option order) from a seed. */
export function buildAttempt(bank: BankQuestion[], mode: QuizMode, seed: number, topic?: string, limit?: number): PresentedQuestion[] {
  const rng = mulberry32(seed);
  return presentQuestions(selectQuestions(bank, mode, rng, topic, limit), rng);
}

const expectedOf = (a: BankAnswer): number[] => (Array.isArray(a.answer) ? [...a.answer] : [a.answer]).sort((x, y) => x - y);

/** Whether one response is fully correct (multiple-answer: exactly the right set). */
export function isCorrect(answer: BankAnswer, selected: number[] | undefined): boolean {
  if (!selected || selected.length === 0) return false;
  const e = expectedOf(answer);
  const s = [...new Set(selected)].sort((x, y) => x - y);
  return s.length === e.length && s.every((v, i) => v === e[i]);
}

/** Score an attempt. Unanswered questions count as not correct; there is no negative marking. */
export function scoreAttempt(presented: PresentedQuestion[], responses: Responses, answers: BankAnswer[]): QuizResult {
  const key = new Map(answers.map((a) => [a.id, a]));
  const questions = presented.map((q) => {
    const a = key.get(q.id);
    if (!a) throw new Error(`No answer for ${q.id}`);
    const selected = responses[q.id] ?? [];
    return { id: q.id, topic: q.topic, answered: selected.length > 0, correct: isCorrect(a, selected), selected, expected: expectedOf(a) };
  });
  const topics = new Map<string, { correct: number; total: number }>();
  for (const r of questions) {
    const t = topics.get(r.topic) ?? { correct: 0, total: 0 };
    t.total++;
    if (r.correct) t.correct++;
    topics.set(r.topic, t);
  }
  const total = questions.length;
  const correct = questions.filter((r) => r.correct).length;
  return {
    total,
    answered: questions.filter((r) => r.answered).length,
    correct,
    percent: total ? Math.round((correct / total) * 100) : 0,
    questions,
    byTopic: [...topics.entries()].map(([topic, v]) => ({ topic, ...v })).sort((a, b) => a.topic.localeCompare(b.topic)),
  };
}

/** Toggle or set a response for a question (original option index). */
export function respond(responses: Responses, q: PresentedQuestion, originalIndex: number): Responses {
  const cur = responses[q.id] ?? [];
  if (q.type === 'multiple') {
    const next = cur.includes(originalIndex) ? cur.filter((i) => i !== originalIndex) : [...cur, originalIndex];
    return { ...responses, [q.id]: next };
  }
  return { ...responses, [q.id]: [originalIndex] };
}
