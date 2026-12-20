/**
 * Completion criteria of the Windows Forms labs (L08, L09). Opening a page never completes a scenario: the
 * student must make the control raise an event that the demonstration handles, answer the prediction question
 * correctly and, where a scenario has a walkthrough, reach its last step. Documented in docs/PROGRESS_AND_QUIZ.md.
 */
export interface WinFormsText {
  slug: string;
  topics: string[];
  title: string;
  short: string;
  summary: string;
  objectives: string[];
  walkthrough?: boolean;
}

export const eventCriterion = (slug: string): string => `${slug}:event`;
export const predictCriterion = (slug: string): string => `${slug}:predict`;
export const walkCriterion = (slug: string): string => `${slug}:walkthrough`;

export function winformsCriteria(texts: WinFormsText[]): Record<string, { id: string; label: string }[]> {
  return Object.fromEntries(
    texts.map((t) => [
      t.slug,
      [
        { id: eventCriterion(t.slug), label: 'Raise an event and read what the handler did' },
        { id: predictCriterion(t.slug), label: 'Answer the prediction question correctly' },
        ...(t.walkthrough ? [{ id: walkCriterion(t.slug), label: 'Finish the walkthrough' }] : []),
      ],
    ]),
  );
}

export const winformsRequired = (texts: WinFormsText[]): string[] =>
  Object.values(winformsCriteria(texts))
    .flat()
    .map((c) => c.id);
