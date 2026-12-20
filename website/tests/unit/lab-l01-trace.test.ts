import { describe, expect, it } from 'vitest';
import { examples, JOURNEY_EXAMPLES, type ExampleId } from '../../src/labs/l01/data';
import { buildJourney, jitOrder, STAGES } from '../../src/labs/l01/trace';

const ALL = Object.keys(examples) as ExampleId[];

describe('Lab L01 journey trace', () => {
  it.each(ALL)('%s: is deterministic', (id) => {
    expect(buildJourney(examples[id])).toEqual(buildJourney(examples[id]));
  });

  it.each(ALL)('%s: JIT order equals the order captured from the real run', (id) => {
    const ex = examples[id];
    expect(jitOrder(buildJourney(ex))).toEqual(ex.jit.ownMethods.map((m) => m.method));
  });

  it.each(ALL)('%s: final output equals the captured program output, and output only grows', (id) => {
    const ex = examples[id];
    const steps = buildJourney(ex);
    const expected = ex.output.replace(/\n$/, '').split('\n');
    expect(steps.at(-1)!.state.output).toEqual(expected);
    // Output appears only during execution steps, in order, as a prefix of the real output.
    for (const s of steps) expect(expected.slice(0, s.state.output.length)).toEqual(s.state.output);
    const lengths = steps.map((s) => s.state.output.length);
    expect(lengths).toEqual([...lengths].sort((a, b) => a - b));
    // All output is produced before the final step.
    expect(steps.at(-2)!.state.output).toEqual(expected);
  });

  it.each(ALL)('%s: compile-time stages come before run-time stages, in pipeline order', (id) => {
    const steps = buildJourney(examples[id]);
    const firstRun = steps.findIndex((s) => s.state.phase === 'run-time');
    expect(steps.slice(0, firstRun).every((s) => s.state.phase === 'compile-time')).toBe(true);
    expect(steps.slice(firstRun).every((s) => s.state.phase === 'run-time')).toBe(true);
    expect(steps.slice(0, 6).map((s) => s.state.stage)).toEqual(['source', 'compile', 'il', 'assembly', 'load', 'types']);
    expect(steps.at(-1)!.state.stage).toBe('output');
    const order = STAGES.map((st) => st.id);
    for (const s of steps) expect(order).toContain(s.state.stage);
  });

  it.each(ALL)('%s: a method is never executed before it is JIT-compiled, and is compiled once', (id) => {
    const steps = buildJourney(examples[id]);
    const seen: string[] = [];
    for (const s of steps) {
      if (s.state.stage === 'jit') {
        expect(seen).not.toContain(s.state.method);
        seen.push(s.state.method!);
      }
      if (s.state.stage === 'execute') expect(seen).toContain(s.state.method);
      expect(s.state.jitted).toEqual(seen.slice(0, s.state.jitted.length));
    }
  });

  it('every step has a unique id, a title and an announcement', () => {
    for (const id of ALL) {
      const steps = buildJourney(examples[id]);
      expect(new Set(steps.map((s) => s.id)).size).toBe(steps.length);
      for (const s of steps) {
        expect(s.title.length).toBeGreaterThan(5);
        expect(s.announce.length).toBeGreaterThan(10);
      }
    }
  });

  it('journey examples are ordered by increasing complexity (methods and assemblies involved)', () => {
    const size = (id: ExampleId) => [examples[id].assemblies.length, examples[id].jit.ownMethods.length];
    const sizes = JOURNEY_EXAMPLES.map(size);
    expect(sizes).toEqual([...sizes].sort((a, b) => a[0] - b[0] || a[1] - b[1]));
    expect(JOURNEY_EXAMPLES).toEqual(['hello', 'arithmetic', 'method', 'classlib']);
  });

  describe('intermediate states of the method invocation example (note 1.6)', () => {
    const steps = buildJourney(examples.method);
    const at = (id: string) => steps.find((s) => s.id === id)!.state;

    it('compiles Main first and Add only when Main first calls it', () => {
      const jitMain = steps.findIndex((s) => s.id === 'jit-Program:Main(System.String[])');
      const jitAdd = steps.findIndex((s) => s.id === 'jit-Program:Add(int,int)');
      const callStmt = steps.findIndex((s) => s.id === 'stmt-IL_0000');
      expect(jitMain).toBeLessThan(callStmt);
      expect(callStmt).toBeLessThan(jitAdd);
      expect(steps[jitAdd].state.jitted).toEqual(['Program:Main(System.String[])', 'Program:Add(int,int)']);
      expect(steps[jitAdd].state.tier).toBe('Tier0');
    });

    it('shows the captured native code right after Add is compiled', () => {
      const i = steps.findIndex((s) => s.id === 'jit-Program:Add(int,int)');
      expect(steps[i + 1].state.stage).toBe('native');
      expect(steps[i + 1].state.showNative).toBe(true);
      expect(examples.method.native?.listing).toMatch(/Assembly listing for method Program:Add/);
    });

    it('runs Add with Main underneath it on the call stack', () => {
      const run = steps.find((s) => s.id.startsWith('run-Program:Add'))!.state;
      expect(run.callStack).toEqual(['Program:Main(System.String[])', 'Program:Add(int,int)']);
      expect(run.output).toEqual([]);
      expect(run.ilOffsets).toEqual(['IL_0000', 'IL_0001', 'IL_0002', 'IL_0003']);
    });

    it('writes "Total = 42" when line 14 runs', () => {
      expect(at('stmt-IL_0009').sourceLines).toEqual([14]);
      expect(at('stmt-IL_0009').output).toEqual(['Total = 42']);
      expect(at('back-IL_0000').output).toEqual([]);
    });
  });

  describe('intermediate states of the class library example (Unit 1 demo 1.9)', () => {
    const steps = buildJourney(examples.classlib);
    it('loads two assemblies and shows the library code when its methods run', () => {
      expect(steps.find((s) => s.state.stage === 'assembly')!.state.artifact).toBe('CollegeApp.Console.dll + College.Library.dll');
      const avg = steps.find((s) => s.id.startsWith('run-College.Library.GradeCalculator:Average'))!.state;
      expect(avg.file).toMatch(/GradeCalculator\.cs$/);
      expect(avg.callStack[0]).toBe('CollegeApp.Program:Main(System.String[])');
    });
    it('JIT-compiles the property getters only when they are first used', () => {
      const order = jitOrder(steps);
      expect(order.indexOf('College.Library.Student:get_Marks()')).toBeGreaterThan(
        order.indexOf('College.Library.GradeCalculator:Average(College.Library.Student)'),
      );
      expect(order.at(-1)).toBe('College.Library.GradeCalculator:Grade(double)');
    });
  });
});
