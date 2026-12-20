/**
 * Assessment versioning. Quiz history stores question ids and scores, so a question that has been answered
 * before must keep its meaning. Revision 2 of the Unit 3 and 4 banks only added questions.
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { load } from 'js-yaml';
import { describe, expect, it } from 'vitest';
import { REPO_ROOT } from '../../scripts/lib/content-sources.mjs';
import fingerprints from '../fixtures/bank-revision1.json';

interface Question {
  id: string;
  topic: string;
  type: string;
  question: string;
  code?: string;
  options: unknown[];
  skill?: string;
}
const bank = (n: number) =>
  load(readFileSync(path.join(REPO_ROOT, `5_QuestionBank/Unit-${n}/mcq.yaml`), 'utf8')) as { revision?: number; questions: Question[] };

describe.each(['3', '4'] as const)('Unit %s bank revision 2', (n) => {
  const { revision, questions } = bank(Number(n));

  it('keeps every revision 1 question unchanged', () => {
    expect(revision).toBe(2);
    for (const [id, hash] of Object.entries(fingerprints[n])) {
      const q = questions.find((x) => x.id === id);
      expect(q, `${id} was removed`).toBeDefined();
      const now = JSON.stringify([q!.topic, q!.type, q!.question, (q!.code ?? '').trimEnd(), q!.options.map(String)]);
      expect(createHash('sha256').update(now).digest('hex').slice(0, 16), `${id} changed`).toBe(hash);
    }
  });

  it('has about a quarter application or analysis questions', () => {
    const share = questions.filter((q) => q.skill === 'application' || q.skill === 'analysis').length / questions.length;
    expect(share).toBeGreaterThanOrEqual(0.245);
  });
});
