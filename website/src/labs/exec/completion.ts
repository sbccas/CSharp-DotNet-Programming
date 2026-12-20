/**
 * Completion criteria for the execution-model labs (L02 to L07). Opening a page never completes a
 * scenario: the student must run the program to its last step AND answer the scenario's
 * prediction question correctly. A lab is complete when every scenario is complete.
 * Documented in docs/PROGRESS_AND_QUIZ.md.
 */
import type { ScenarioText } from './types';

export interface ExecCriterion {
  id: string;
  label: string;
}

export const finishCriterion = (slug: string): string => `${slug}:finish`;
export const predictCriterion = (slug: string): string => `${slug}:predict`;

export function execCriteria(texts: ScenarioText[]): Record<string, ExecCriterion[]> {
  return Object.fromEntries(
    texts.map((t) => [
      t.slug,
      [
        { id: finishCriterion(t.slug), label: 'Run the program to its last step' },
        { id: predictCriterion(t.slug), label: 'Answer the prediction question correctly' },
      ],
    ]),
  );
}

export const execRequired = (texts: ScenarioText[]): string[] => texts.flatMap((t) => [finishCriterion(t.slug), predictCriterion(t.slug)]);
