/**
 * Build-time loading of the unit practice assessments (Unit 1: Phase 1d, Unit 2: Batch 1). Questions come
 * from the committed question banks (5_QuestionBank/Unit-N/mcq.yaml); answers and explanations come from
 * the SEPARATE self-assessment practice dataset named in content-sources.json "assessments"
 * (git-ignored, unapproved draft). The restricted faculty answer key under _private/ is never
 * read by the website. Only the local review build loads any of this until publication is
 * approved (P-18).
 */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { load as loadYaml } from 'js-yaml';
import manifestJson from '../../content-sources.json';
import { assessmentVisible, FORBIDDEN_SEGMENTS, type Manifest } from '../../scripts/lib/content-sources.mjs';
import { REVIEW_MODE } from '../config/build-mode.mjs';
import { validateBank, type BankAnswer, type BankQuestion } from './quiz';
import { allTopics } from './syllabus';

const manifest = manifestJson as unknown as Manifest;

// Page code is bundled before it runs, so import.meta.url does not point into the source tree.
// Builds always run from website/ (npm scripts, build-review.mjs), whose parent is the repository root.
const REPO_ROOT = existsSync(path.join(process.cwd(), 'content-sources.json')) ? path.resolve(process.cwd(), '..') : process.cwd();

export const isAssessmentBuilt = (id: string): boolean => assessmentVisible(manifest, id, REVIEW_MODE);

/** Assessments whose pages are part of this build, in unit order. The id U2-PRACTICE belongs to Unit 2 and quiz/unit-2/. */
export const builtAssessments = (): { id: string; unit: number; slug: string }[] =>
  (manifest.assessments ?? [])
    .filter((a) => isAssessmentBuilt(a.id))
    .map((a) => ({ id: a.id, unit: Number(a.id[1]), slug: `unit-${a.id[1]}` }))
    .sort((a, b) => a.unit - b.unit);

export interface LoadedAssessment {
  id: string;
  questions: BankQuestion[];
  /** null when the practice answers file is not present on this machine. */
  answers: BankAnswer[] | null;
  answersFile: string;
}

export function loadAssessment(id: string): LoadedAssessment {
  const entry = (manifest.assessments ?? []).find((a) => a.id === id);
  if (!entry) throw new Error(`Assessment ${id} is not listed in content-sources.json`);
  if (
    entry.answers
      .toLowerCase()
      .split('/')
      .some((s) => FORBIDDEN_SEGMENTS.includes(s))
  )
    throw new Error(`Assessment ${id}: answers must not come from a restricted location`);
  const bank = loadYaml(readFileSync(path.join(REPO_ROOT, entry.questions), 'utf8')) as {
    containsAnswers: boolean;
    questions: BankQuestion[];
  };
  if (bank.containsAnswers !== false) throw new Error(`${entry.questions} must not contain answers`);
  const questions = bank.questions.map(({ id: qid, topic, type, difficulty, question, code, options }) => ({
    id: qid,
    topic,
    type,
    difficulty,
    question,
    ...(code ? { code: code.trimEnd() } : {}),
    options: options.map(String),
  }));
  const file = path.join(REPO_ROOT, entry.answers);
  let answers: BankAnswer[] | null = null;
  if (existsSync(file)) {
    const doc = loadYaml(readFileSync(file, 'utf8')) as { classification?: string; answers: BankAnswer[] };
    if (doc.classification !== 'self-assessment-practice')
      throw new Error(`${entry.answers} must be classified "self-assessment-practice"`);
    answers = doc.answers.map(({ id: aid, answer, explanation }) => ({ id: aid, answer, explanation }));
  }
  const problems = validateBank(questions, answers, new Set(allTopics().map((t) => t.id)));
  if (problems.length) throw new Error(`Assessment ${id} is invalid:\n- ${problems.join('\n- ')}`);
  return { id, questions, answers, answersFile: entry.answers };
}
