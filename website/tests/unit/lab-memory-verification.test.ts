/**
 * Labs L02 to L05: every simulated step that stands for a statement must match the recording of the
 * real program (scripts/verify-lab-programs.mjs), record by record, and the output must be equal.
 * The recordings cover the listed input values, not every possible program state.
 */
import { describe, expect, it } from 'vitest';
import { runKey, verificationInputs } from '../../scripts/lib/lab-programs.mjs';
import type { Scenario } from '../../src/labs/exec/types';
import e02 from '../../src/labs/l02/captured/verification.json';
import e03 from '../../src/labs/l03/captured/verification.json';
import e04 from '../../src/labs/l04/captured/verification.json';
import e05 from '../../src/labs/l05/captured/verification.json';
import { L02_SCENARIOS } from '../../src/labs/l02/scenarios';
import { L03_SCENARIOS } from '../../src/labs/l03/scenarios';
import { L04_SCENARIOS } from '../../src/labs/l04/scenarios';
import { L05_SCENARIOS } from '../../src/labs/l05/scenarios';

interface Run {
  output: string;
  exception?: string;
  records: string[];
}
interface Evidence {
  capturedWith: { mode: string; sdk: string; targetFramework: string };
  runs: Record<string, Run>;
}
const LABS: [string, Scenario[], Evidence][] = [
  ['L02', L02_SCENARIOS, e02 as unknown as Evidence],
  ['L03', L03_SCENARIOS, e03 as unknown as Evidence],
  ['L04', L04_SCENARIOS, e04 as unknown as Evidence],
  ['L05', L05_SCENARIOS, e05 as unknown as Evidence],
];

describe.each(LABS)('Lab %s model against real runs', (_id, scenarios, evidence) => {
  it('has evidence for exactly the runs listed in the scenario file', () => {
    const wanted = scenarios.flatMap((s) => verificationInputs(s.spec).map((v) => runKey(s.slug, v)));
    expect(Object.keys(evidence.runs).sort()).toEqual([...wanted].sort());
    expect(evidence.capturedWith.mode).toBe(evidence.capturedWith.targetFramework === 'net10.0' ? 'reference' : 'compatibility');
  });

  it.each(scenarios.map((s) => [s.slug, s] as const))('%s: every statement, value and output matches', (slug, s) => {
    for (const inputs of verificationInputs(s.spec)) {
      const key = runKey(slug, inputs);
      const real = evidence.runs[key];
      const steps = s.build(inputs);
      expect(
        steps.flatMap((x) => (x.state.rec ? [x.state.rec] : [])),
        key,
      ).toEqual(real.records);
      const last = steps[steps.length - 1].state;
      expect(last.output, key).toBe(real.output);
      expect(last.endedBy && `System.${last.endedBy.type}: ${last.endedBy.message}`, key).toBe(real.exception);
    }
  });
});
