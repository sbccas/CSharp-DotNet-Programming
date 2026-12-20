/**
 * Labs L06 and L07: every simulation trace is compared with real execution evidence
 * (src/labs/<lab>/captured/verification.json, produced by scripts/verify-lab-programs.mjs from the
 * reference programs and their instrumented mirrors). Not only the final output: every call,
 * parameter value, assignment, condition result, case, jump, return value and the final variables.
 */
import { describe, expect, it } from 'vitest';
import l06Evidence from '../../src/labs/l06/captured/verification.json';
import l07Evidence from '../../src/labs/l07/captured/verification.json';
import { L06_SCENARIOS } from '../../src/labs/l06/scenarios';
import { L07_SCENARIOS } from '../../src/labs/l07/scenarios';
import { applyInputs, runKey, verificationInputs } from '../../scripts/lib/lab-programs.mjs';
import type { Scenario } from '../../src/labs/exec/types';

interface Evidence {
  lab: string;
  capturedWith: { sdk: string; targetFramework: string; mode: string; os: string; date: string };
  runs: Record<string, { output: string; events: string[] }>;
}

const LABS: [string, Scenario[], Evidence][] = [
  ['L06', L06_SCENARIOS, l06Evidence as Evidence],
  ['L07', L07_SCENARIOS, l07Evidence as Evidence],
];

describe.each(LABS)('Lab %s simulation against real runs', (lab, scenarios, evidence) => {
  it('evidence records the SDK, target framework and mode it was captured with', () => {
    expect(evidence.lab).toBe(lab);
    expect(evidence.capturedWith.sdk).toMatch(/^\d+\.\d+\.\d+$/);
    expect(['reference', 'compatibility']).toContain(evidence.capturedWith.mode);
    // A compatibility run must never be labelled as the .NET 10 reference.
    expect(evidence.capturedWith.mode === 'reference').toBe(evidence.capturedWith.targetFramework === 'net10.0');
  });

  it('every listed input combination has evidence, and nothing else', () => {
    const keys = scenarios.flatMap((s) => verificationInputs(s.spec).map((v) => runKey(s.slug, v)));
    expect(Object.keys(evidence.runs).sort()).toEqual([...keys].sort());
  });

  for (const s of scenarios) {
    describe(s.slug, () => {
      const inputs = verificationInputs(s.spec);
      it(`matches the recorded events and output for ${inputs.length} input combination(s)`, () => {
        for (const v of inputs) {
          const key = runKey(s.slug, v);
          const steps = s.build(v);
          const real = evidence.runs[key];
          expect(
            steps.flatMap((x) => x.state.events),
            key,
          ).toEqual(real.events);
          expect(steps[steps.length - 1].state.output, key).toBe(real.output);
        }
      });

      it('shows the program that was compiled (default input applied to the stored source)', () => {
        const defaults = Object.fromEntries(s.spec.inputs.map((i) => [i.name, i.default]));
        expect(applyInputs(s.source, defaults)).toBe(s.source);
      });
    });
  }
});
