/** Unit quiz engine types. Questions come from 5_QuestionBank (single source); nothing is duplicated here. */
export type QuestionType = 'single' | 'multiple' | 'true-false' | 'output';
/** 'mixed': a Quiz Centre attempt across units, built from the chosen units, difficulty or weak topics. */
export type QuizMode = 'topic' | 'quick' | 'standard' | 'complete' | 'mixed';

export interface BankQuestion {
  id: string;
  topic: string;
  type: QuestionType;
  difficulty: string;
  question: string;
  /** Optional C# code shown below the question text. */
  code?: string;
  options: string[];
}

export interface BankAnswer {
  id: string;
  /** 0-based option index, or a list of indexes for multiple-answer questions. */
  answer: number | number[];
  explanation: string;
}

/** A question as presented: options in display order, mapped back to the bank's option indexes. */
export interface PresentedQuestion {
  id: string;
  topic: string;
  type: QuestionType;
  question: string;
  code?: string;
  /** Display order: optionOrder[displayIndex] = original option index. */
  optionOrder: number[];
  options: string[];
}

/** Answers keyed by question id; values are ORIGINAL option indexes (independent of display order). */
export type Responses = Record<string, number[]>;

export interface QuestionResult {
  id: string;
  topic: string;
  answered: boolean;
  correct: boolean;
  selected: number[];
  expected: number[];
}

export interface TopicResult {
  topic: string;
  correct: number;
  total: number;
}

export interface QuizResult {
  total: number;
  answered: number;
  correct: number;
  /** Whole-number percentage of all questions (unanswered count as not correct). No negative marking. */
  percent: number;
  questions: QuestionResult[];
  byTopic: TopicResult[];
}

/** Questions per attempt. "complete" always means every question of the unit's bank. */
export const MODE_SIZE: Record<Exclude<QuizMode, 'topic'>, number> = {
  quick: 10,
  standard: 20,
  complete: Number.POSITIVE_INFINITY,
  mixed: 20,
};

export const MODE_LABEL: Record<QuizMode, string> = {
  topic: 'Topic Practice',
  quick: 'Quick Test',
  standard: 'Standard Test',
  complete: 'Complete Unit Test',
  mixed: 'Mixed Practice',
};

/** Quiz id under which Quiz Centre attempts are stored. */
export const CENTRE_QUIZ_ID = 'course';
