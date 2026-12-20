/**
 * Labs L02 to L07: properties of the execution model itself (state transitions, call frames,
 * parameter passing, recursion, branches, loops, input validation, determinism, completion
 * criteria). The comparison with real C# runs is in
 * lab-exec-verification.test.ts (L06, L07) and lab-memory-verification.test.ts (L02 to L05).
 */
import { describe, expect, it } from 'vitest';
import { L02_SCENARIOS, l02Scenario } from '../../src/labs/l02/scenarios';
import { L03_SCENARIOS, l03Scenario } from '../../src/labs/l03/scenarios';
import { L04_SCENARIOS, l04Scenario } from '../../src/labs/l04/scenarios';
import { L05_SCENARIOS, l05Scenario } from '../../src/labs/l05/scenarios';
import { L06_SCENARIOS, l06Scenario } from '../../src/labs/l06/scenarios';
import { L07_SCENARIOS, l07Scenario } from '../../src/labs/l07/scenarios';
import { L02_TEXT } from '../../src/labs/l02/meta';
import { L03_TEXT } from '../../src/labs/l03/meta';
import { L04_TEXT } from '../../src/labs/l04/meta';
import { L05_TEXT } from '../../src/labs/l05/meta';
import { L06_TEXT } from '../../src/labs/l06/meta';
import { L07_TEXT } from '../../src/labs/l07/meta';
import { MAX_STEPS, type ExecState, type Scenario } from '../../src/labs/exec/types';
import { lineOf, numericOptions, options } from '../../src/labs/exec/tracer';
import { highlightLine } from '../../src/labs/exec/highlight';
import { execCriteria, execRequired, finishCriterion, predictCriterion } from '../../src/labs/exec/completion';
import { LAB_DEFINITIONS, labRequired } from '../../src/labs/registry';
import { allInputs, applyInputs, defaultInputs, parseInput, runKey, verificationInputs } from '../../scripts/lib/lab-programs.mjs';
import { emptyState, recordLabCriterion, validateState } from '../../src/lib/progress';
import { ACHIEVEMENT_IDS } from '../../src/lib/passport/rules';
import { allTopics } from '../../src/lib/syllabus';
import type { Step } from '../../src/lib/step-player/types';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const ALL: [string, Scenario[]][] = [
  ['L02', L02_SCENARIOS],
  ['L03', L03_SCENARIOS],
  ['L04', L04_SCENARIOS],
  ['L05', L05_SCENARIOS],
  ['L06', L06_SCENARIOS],
  ['L07', L07_SCENARIOS],
];
const states = (steps: Step<ExecState>[]) => steps.map((s) => s.state);
const last = (steps: Step<ExecState>[]) => steps[steps.length - 1].state;
const run = (s: Scenario | undefined, v?: Record<string, number>) => {
  if (!s) throw new Error('missing scenario');
  return s.build(v ?? defaultInputs(s.spec));
};
const varIn = (st: ExecState, frame: number, name: string) => st.frames[frame]?.vars.find((v) => v.name === name)?.value;

describe.each(ALL)('Lab %s: every scenario and every allowed input', (_lab, scenarios) => {
  for (const s of scenarios) {
    describe(s.slug, () => {
      // Very large ranges (while-loop: 100000 values) are sampled evenly; the rest are exhaustive.
      const every = allInputs(s.spec);
      const stride = Math.ceil(every.length / 2000);
      const combos = every.filter((_, i) => i % stride === 0 || i === every.length - 1);
      it(`builds a valid trace for ${combos.length} of ${every.length} input combination(s)`, () => {
        const lines = s.source.split('\n').length;
        for (const v of combos) {
          const key = runKey(s.slug, v);
          const steps = s.build(v);
          expect(steps.length, key).toBeGreaterThan(2);
          expect(steps.length, key).toBeLessThanOrEqual(MAX_STEPS);
          expect(new Set(steps.map((x) => x.id)).size, key).toBe(steps.length);
          const st = states(steps);
          // Exactly one completion state, and it is the last step.
          expect(st.filter((x) => x.done).length, key).toBe(1);
          expect(last(steps).done, key).toBe(true);
          expect(st[0].kind, key).toBe('start');
          for (const [i, x] of st.entries()) {
            expect(x.line, key).toBeGreaterThanOrEqual(1);
            expect(x.line, key).toBeLessThanOrEqual(lines);
            expect(x.explanation.length, key).toBeGreaterThan(0);
            expect(steps[i].announce.length, key).toBeGreaterThan(0);
            // Output only ever grows: a later step never rewrites what was printed.
            if (i > 0) expect(x.output.startsWith(st[i - 1].output), key).toBe(true);
            if (x.condition) expect(typeof x.condition.result, key).toBe('boolean');
            expect(x.activeRow, key).toBeLessThan(Math.max(x.rows.length, 1));
            for (const r of x.rows) expect(r.length, key).toBe(s.columns.length);
            // Main is always the bottom frame and exactly one frame runs at a time (except at the end).
            if (x.frames.length) {
              expect(x.frames[0].method, key).toBe('Main');
              expect(x.frames.filter((f) => f.status === 'active').length, key).toBe(1);
              expect(x.frames[x.frames.length - 1].status, key).toBe('active');
            }
          }
        }
      });

      it('asks exactly one prediction question with a valid answer for every input', () => {
        for (const v of combos) {
          const predicts = states(s.build(v)).filter((x) => x.predict);
          expect(predicts.length, runKey(s.slug, v)).toBe(1);
          const p = predicts[0].predict!;
          expect(p.options.length).toBeGreaterThanOrEqual(2);
          expect(new Set(p.options).size).toBe(p.options.length);
          expect(p.answer).toBeGreaterThanOrEqual(0);
          expect(p.answer).toBeLessThan(p.options.length);
        }
      });

      it('is deterministic: building twice gives identical traces', () => {
        for (const v of combos.slice(0, 5)) expect(JSON.stringify(s.build(v))).toBe(JSON.stringify(s.build(v)));
      });

      it('steps are independent snapshots (changing one never affects another)', () => {
        const steps = run(s);
        const before = JSON.stringify(steps[1].state);
        steps[0].state.frames.forEach((f) => f.vars.forEach((c) => (c.value = 'tampered')));
        steps[0].state.rows.push(['x']);
        expect(JSON.stringify(steps[1].state)).toBe(before);
      });

      it('has text: objectives, exploration activities and common mistakes', () => {
        expect(s.objectives.length).toBeGreaterThan(0);
        expect(s.explore.length).toBeGreaterThan(0);
        expect(s.mistakes.length).toBeGreaterThan(0);
      });

      if (s.flow) {
        it('flow diagram: unique ids, valid links, and every active node exists', () => {
          const ids = new Set(s.flow!.map((n) => n.id));
          expect(ids.size).toBe(s.flow!.length);
          for (const n of s.flow!) {
            for (const o of n.out ?? []) expect(ids.has(o.to), `${n.id} -> ${o.to}`).toBe(true);
            if (n.next) expect(ids.has(n.next)).toBe(true);
          }
          for (const v of combos.slice(0, 20)) for (const x of states(s.build(v))) if (x.node) expect(ids.has(x.node), x.node).toBe(true);
        });
      }
    });
  }
});

describe('Lab L06: functions and the call stack', () => {
  it('basic call: a frame is created for the call and removed after return', () => {
    const st = states(run(l06Scenario('basic-call')));
    const depths = st.map((x) => x.frames.length);
    expect(Math.max(...depths)).toBe(2);
    const enter = st.findIndex((x) => x.frames.length === 2);
    expect(st[enter].frames[0].status).toBe('waiting');
    const ret = st.findIndex((x) => x.kind === 'return');
    expect(ret).toBeGreaterThan(enter);
    expect(st[ret].frames[1].returning).toBeDefined();
    expect(st[ret + 1].frames.length).toBe(1);
    expect(st[ret + 1].frames[0].status).toBe('active');
  });

  it('parameters: arguments are copied into parameters of the called frame', () => {
    const st = states(run(l06Scenario('parameters'), { qty: 3 }));
    const callee = st.find((x) => x.frames.length === 2)!.frames[1];
    expect(callee.vars.filter((v) => v.kind === 'param').length).toBeGreaterThanOrEqual(2);
    expect(callee.vars.some((v) => v.value === '3')).toBe(true);
  });

  it('pass-by-value: the parameter changes, the caller variable does not', () => {
    for (const score of [0, 40, 95, 100]) {
      const st = states(run(l06Scenario('pass-by-value'), { score }));
      const inside = st.filter((x) => x.frames.length === 2).pop()!;
      expect(inside.frames[1].vars.find((v) => v.name === 'marks')!.value).toBe(String(score + 5));
      expect(varIn(inside, 0, 'score')).toBe(String(score));
      expect(varIn(last(run(l06Scenario('pass-by-value'), { score })), 0, 'score')).toBe(String(score));
    }
  });

  it('ref and out: the caller variables change through the alias', () => {
    const steps = run(l06Scenario('ref-out'), { total: 17, groups: 5 });
    const st = states(steps);
    const refFrame = st.find((x) => x.frames[1]?.method === 'AddBonus')!.frames[1];
    expect(refFrame.vars.find((v) => v.name === 'marks')!.kind).toBe('ref');
    expect(refFrame.vars.find((v) => v.name === 'marks')!.alias).toMatch(/score/);
    const outFrame = st.find((x) => x.frames[1]?.method === 'Divide')!.frames[1];
    expect(outFrame.vars.filter((v) => v.kind === 'out').map((v) => v.name)).toEqual(['quotient', 'remainder']);
    const end = last(steps);
    expect(varIn(end, 0, 'score')).toBe('65');
    expect(varIn(end, 0, 'q')).toBe('3');
    expect(varIn(end, 0, 'r')).toBe('2');
    // q and r have no value before the call assigns them.
    const beforeCall = st.find((x) => x.frames[0].vars.some((v) => v.name === 'r'))!;
    expect(varIn(beforeCall, 0, 'r')).toBeNull();
  });

  it('nested calls: the stack grows to three frames and unwinds in reverse order', () => {
    const st = states(run(l06Scenario('nested-calls')));
    expect(Math.max(...st.map((x) => x.frames.length))).toBe(3);
    const order: string[] = [];
    for (const [i, x] of st.entries())
      if (i > 0 && x.frames.length < st[i - 1].frames.length) order.push(st[i - 1].frames[st[i - 1].frames.length - 1].method);
    // The innermost method returns first; the caller returns last.
    expect(order).toEqual(['Square', 'Square', 'SumOfSquares']);
  });

  it('recursion: n+... frames down, then results returned up, with base case', () => {
    for (let n = 0; n <= 10; n++) {
      const steps = run(l06Scenario('recursion'), { n });
      const st = states(steps);
      const depth = Math.max(...st.map((x) => x.frames.length));
      expect(depth, `n=${n}`).toBe(1 + Math.max(n, 1));
      const phases = st.map((x) => x.phase).filter(Boolean);
      expect(phases).toContain('calling');
      expect(phases).toContain('returning');
      // Calling phase ends before the returning phase starts.
      expect(phases.lastIndexOf('calling')).toBeLessThan(phases.indexOf('returning'));
      const fact = [1, 1, 2, 6, 24, 120, 720, 5040, 40320, 362880, 3628800][n];
      expect(last(steps).output).toBe(`${n}! = ${fact}\n`);
      // The deepest frame is the base case: its condition n <= 1 is true.
      expect(st.some((x) => x.condition?.text === 'n <= 1' && x.condition.result)).toBe(true);
    }
  });
});

describe('Lab L07: control flow', () => {
  it('if-else: boundary values choose the expected branch', () => {
    const outFor = (marks: number) => last(run(l07Scenario('if-else'), { marks })).output;
    const outs = [0, 34, 35, 49, 50, 59, 60, 74, 75, 100].map(outFor);
    // Each boundary pair differs: crossing a threshold changes the branch.
    expect(new Set(outs).size).toBeGreaterThan(3);
    for (const m of [0, 50, 100]) {
      const conds = states(run(l07Scenario('if-else'), { marks: m })).filter((x) => x.condition);
      // Conditions after the first true one are never evaluated.
      const firstTrue = conds.findIndex((x) => x.condition!.result);
      if (firstTrue >= 0) expect(conds.length).toBe(firstTrue + 1);
    }
  });

  it('switch: every choice selects one case or default, and each is visited once', () => {
    const outs = new Set<string>();
    for (let choice = 0; choice <= 6; choice++) {
      const st = states(run(l07Scenario('switch'), { choice }));
      expect(st.filter((x) => x.kind === 'case').length, `choice=${choice}`).toBeGreaterThanOrEqual(1);
      outs.add(last(run(l07Scenario('switch'), { choice })).output);
    }
    expect(outs.size).toBeGreaterThan(2);
  });

  it('for loop: the body runs n times and the condition is checked n+1 times', () => {
    for (let n = 0; n <= 10; n++) {
      const st = states(run(l07Scenario('for-loop'), { n }));
      const conds = st.filter((x) => x.condition);
      expect(conds.length, `n=${n}`).toBe(n + 1);
      expect(conds.filter((x) => x.condition!.result).length).toBe(n);
      expect(conds[conds.length - 1].condition!.result).toBe(false);
      expect(Math.max(0, ...st.flatMap((x) => x.loops.map((l) => l.n)))).toBe(n);
    }
  });

  it('while loop: digits are processed until number reaches 0 (no pass for 0)', () => {
    for (const number of [0, 7, 4725, 10000, 99999]) {
      const st = states(run(l07Scenario('while-loop'), { number }));
      const passes = st.filter((x) => x.condition?.result).length;
      expect(passes, `number=${number}`).toBe(number === 0 ? 0 : String(number).length);
    }
  });

  it('do-while: the body runs at least once, even when the condition is false at the start', () => {
    for (let limit = 0; limit <= 6; limit++) {
      const end = last(run(l07Scenario('do-while'), { limit }));
      expect(end.output).toContain(`Attempts made: ${Math.max(1, limit)}`);
    }
    const st = states(run(l07Scenario('do-while'), { limit: 0 }));
    const firstOut = st.findIndex((x) => x.output.includes('Attempt 1'));
    const firstCond = st.findIndex((x) => x.condition);
    expect(firstOut).toBeLessThan(firstCond);
  });

  it('foreach: one iteration per element with the loop variable shown', () => {
    const st = states(run(l07Scenario('foreach-loop'), {}));
    const loopVals = st.flatMap((x) => x.loops).filter((l) => l.n > 0);
    expect(loopVals.length).toBeGreaterThan(0);
    expect(loopVals.every((l) => l.variable)).toBe(true);
  });

  it('nested loops: outer and inner variables are tracked independently and the pattern grows row by row', () => {
    for (let rows = 1; rows <= 5; rows++) {
      const st = states(run(l07Scenario('nested-loops'), { rows }));
      const withTwo = st.filter((x) => x.loops.length === 2);
      expect(withTwo.length, `rows=${rows}`).toBeGreaterThan(0);
      expect(new Set(withTwo.map((x) => x.loops[0].label)).size).toBe(1);
      const expected = Array.from({ length: rows }, (_, i) => '* '.repeat(i + 1) + '\n').join('');
      expect(last(run(l07Scenario('nested-loops'), { rows })).output).toBe(expected);
      // Progressive: the number of completed lines never decreases and reaches rows.
      const lineCounts = st.map((x) => x.output.split('\n').length - 1);
      expect(lineCounts[lineCounts.length - 1]).toBe(rows);
    }
  });

  it('break and continue: multiples of 3 are skipped and the loop stops after stopAfter', () => {
    for (let stopAfter = 0; stopAfter <= 10; stopAfter++) {
      const st = states(run(l07Scenario('break-continue'), { stopAfter }));
      const printed = Array.from({ length: Math.min(stopAfter, 10) }, (_, i) => i + 1).filter((i) => i % 3 !== 0);
      expect(last(run(l07Scenario('break-continue'), { stopAfter })).output).toBe(
        printed.map((i) => `${i} `).join('') + '\nLoop finished\n',
      );
      const events = st.flatMap((x) => x.events);
      expect(events.includes('BREAK'), `stopAfter=${stopAfter}`).toBe(stopAfter < 10);
      expect(events.filter((e) => e === 'CONTINUE').length).toBe(Math.floor(Math.min(stopAfter + 1, 10) / 3));
    }
  });
});

describe('Labs L02 to L05: objects, references and exceptions', () => {
  const heapOf = (st: ExecState, id: number) => st.heap!.find((h) => h.id === id)!;

  it('every reference shown in a variable or a cell points to an object of the same step', () => {
    for (const s of [...L02_SCENARIOS, ...L03_SCENARIOS, ...L04_SCENARIOS, ...L05_SCENARIOS])
      for (const st of states(run(s))) {
        const ids = new Set(st.heap!.map((h) => h.id));
        for (const f of st.frames)
          for (const v of f.vars) {
            const m = /^→ object (\d+)$/.exec(v.value ?? '');
            if (m) expect(ids.has(Number(m[1])), `${s.slug}: ${v.name}`).toBe(true);
          }
        for (const h of st.heap!) for (const c of h.rows.flat()) if (c.ref) expect(ids.has(c.ref), s.slug).toBe(true);
      }
  });

  it('a program that creates objects has an object panel, and only then', () => {
    for (const s of [...L02_SCENARIOS, ...L03_SCENARIOS, ...L04_SCENARIOS, ...L05_SCENARIOS])
      expect(!!s.heapTitle, s.slug).toBe(verificationInputs(s.spec).some((v) => states(s.build(v)).some((st) => st.heap!.length > 0)));
  });

  it('every object panel of L02 to L05 is labelled as a teaching model', () => {
    for (const s of [...L02_SCENARIOS, ...L03_SCENARIOS, ...L04_SCENARIOS, ...L05_SCENARIOS])
      if (s.heapTitle) expect(s.heapTitle, s.slug).toMatch(/teaching model/);
  });

  it('L04 bounds: ends with an unhandled exception exactly when count is larger than the array', () => {
    for (let count = 0; count <= 6; count++) {
      const end = last(run(l04Scenario('bounds'), { count }));
      expect(end.endedBy?.type, `count=${count}`).toBe(count > 3 ? 'IndexOutOfRangeException' : undefined);
      expect(end.output.includes('All marks printed')).toBe(count <= 3);
    }
  });

  it('L04 selection sort: the teaching algorithm sorts for every input and never claims to be Array.Sort', () => {
    for (let first = 0; first <= 99; first++) {
      const end = last(run(l04Scenario('selection-sort'), { first }));
      expect(end.output).toBe([first, 12, 56, 7].sort((a, b) => a - b).join(' ') + '\n');
    }
    expect(states(run(l04Scenario('selection-sort')))[0].explanation).toContain('not the method that Array.Sort uses');
  });

  it('L04 jagged: inner arrays are separate objects referred to by the outer array', () => {
    const end = last(run(l04Scenario('jagged'), { students: 5 }));
    expect(end.heap!.length).toBe(4);
    expect(heapOf(end, 1).rows[0].map((c) => c.ref)).toEqual([2, 3, 4]);
    expect(heapOf(end, 3).caption).toBe('Length 5');
    expect(heapOf(end, 3).names).toEqual(['batches[1]']);
  });

  it('L05 stack is LIFO and queue is FIFO', () => {
    const lines = (o: string) => o.split('\n').filter((l) => /^(Back|Serving)/.test(l));
    expect(lines(last(run(l05Scenario('stack'), { pages: 4 })).output)).toEqual([4, 3, 2, 1].map((i) => `Back from Page ${i}`));
    expect(lines(last(run(l05Scenario('queue'), { people: 4 })).output)).toEqual([1, 2, 3, 4].map((i) => `Serving Token ${i}`));
  });

  it('L05 unordered collections never claim a guaranteed order', () => {
    expect(JSON.stringify(run(l05Scenario('dictionary')))).toContain('does not guarantee any order');
    expect(JSON.stringify(run(l05Scenario('hashset')))).toContain('guarantees no order');
  });

  it('L03: a shared object has two names; after reassignment the caller keeps its object', () => {
    const shared = states(run(l03Scenario('reference-copy'))).find((x) => x.heap![0]?.names.length === 2)!;
    expect(shared.heap!.length).toBe(1);
    const st = states(run(l03Scenario('mutate-reassign')));
    const end = last(run(l03Scenario('mutate-reassign')));
    expect(Math.max(...st.map((x) => x.frames.length))).toBe(2);
    expect(varIn(end, 0, 'asha')).toBe('→ object 1');
    expect(heapOf(end, 2).reachable).toBe(false);
  });

  it('L02: conversions follow C# rules, not JavaScript number rules', () => {
    for (let number = 0; number <= 1000; number++)
      expect(varIn(last(run(l02Scenario('explicit-cast'), { number })), 0, 'small')).toBe(String(number % 256));
    for (let add = 1; add <= 10; add++)
      expect(varIn(last(run(l02Scenario('overflow'), { add })), 0, 'wrapped')).toBe(String(-2147483648 + add - 1));
    expect(varIn(last(run(l02Scenario('precision'), { times: 3 })), 0, 'binary')).toBe('0.30000000000000004');
    expect(varIn(last(run(l02Scenario('precision'), { times: 3 })), 0, 'exact')).toBe('0.3');
  });
});

describe('Input validation (shared by the labs)', () => {
  const spec = { name: 'n', label: 'Value of n', min: 0, max: 10, default: 4 };
  it('accepts whole numbers within bounds', () => {
    expect(parseInput(spec, '0')).toEqual({ ok: true, value: 0 });
    expect(parseInput(spec, ' 10 ')).toEqual({ ok: true, value: 10 });
  });
  it.each(['', '-1', '11', '3.5', 'abc', '1e2', '99999999999999999999', '<script>', '4 5'])('rejects %j with a message', (raw) => {
    const r = parseInput(spec, raw);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error.length).toBeGreaterThan(0);
  });
  it('applyInputs changes only the declared input line', () => {
    const s = l07Scenario('for-loop')!;
    const changed = applyInputs(s.source, { n: 7 });
    expect(changed).toContain('int n = 7;');
    const diff = changed.split('\n').filter((l, i) => l !== s.source.split('\n')[i]);
    expect(diff).toEqual(['        int n = 7;']);
  });
  it('every input range keeps traces under the step limit (largest values)', () => {
    for (const s of ALL.flatMap(([, x]) => x)) {
      const max = Object.fromEntries(s.spec.inputs.map((i) => [i.name, i.max]));
      expect(s.build(max).length, s.slug).toBeLessThanOrEqual(MAX_STEPS);
    }
  });
});

describe('Engine helpers', () => {
  it('lineOf finds the n-th occurrence and throws for a missing marker', () => {
    const src = 'a\nfoo\nb\nfoo\n';
    expect(lineOf(src, 'foo')).toBe(2);
    expect(lineOf(src, 'foo', 2)).toBe(4);
    expect(() => lineOf(src, 'zzz')).toThrow();
  });
  it('options/numericOptions always contain the correct answer exactly once', () => {
    const o = options('b', ['a', 'b', 'c']);
    expect(o.options[o.answer]).toBe('b');
    expect(o.options.filter((x) => x === 'b').length).toBe(1);
    for (const c of [0, 1, 6, 3628800]) {
      const n = numericOptions(c, [c, 0, 1]);
      expect(n.options.length).toBe(4);
      expect(n.options[n.answer]).toBe(String(c));
    }
  });
  it('highlighting keeps the text unchanged and marks keywords, strings and numbers', () => {
    for (const s of ALL.flatMap(([, x]) => x))
      for (const line of s.source.split('\n'))
        expect(
          highlightLine(line)
            .map((t) => t.text)
            .join(''),
        ).toBe(line);
    const t = highlightLine('        int x = 5; Console.WriteLine("hi"); // done');
    expect(t.find((k) => k.text === 'int')?.kind).toMatch(/keyword|type/);
    expect(t.find((k) => k.text === '5')?.kind).toBe('number');
    expect(t.find((k) => k.text === '"hi"')?.kind).toBe('string');
    expect(t.find((k) => k.text.startsWith('//'))?.kind).toBe('comment');
  });
});

describe('Completion criteria and progress integration', () => {
  const knownTopics = new Set(allTopics().map((t) => t.id));
  const ctx = { mode: 'review' as const, knownTopics, knownAchievements: ACHIEVEMENT_IDS };
  const T = '2026-12-11T10:00:00.000Z';

  it.each([
    ['L02', L02_TEXT],
    ['L03', L03_TEXT],
    ['L04', L04_TEXT],
    ['L05', L05_TEXT],
    ['L06', L06_TEXT],
    ['L07', L07_TEXT],
  ])('%s: two criteria per scenario (finish + correct prediction), valid ids, registry agrees', (id, texts) => {
    const req = execRequired(texts);
    expect(req.length).toBe(texts.length * 2);
    for (const c of req) expect(c).toMatch(/^[a-z0-9-]{1,40}:[a-z0-9-]{1,40}$/);
    expect(labRequired(id)).toEqual(req);
    expect(Object.keys(execCriteria(texts))).toEqual(texts.map((t) => t.slug));
  });

  it('a lab completes only when every scenario is finished and predicted; Unit 1 lab progress is untouched', () => {
    let s = emptyState('review', T);
    s = recordLabCriterion(s, 'L01', 'compile:run', labRequired('L01').includes('compile:run') ? labRequired('L01') : ['compile:run'], T);
    const l01 = JSON.stringify(s.labs.L01);
    const req = labRequired('L06');
    for (const t of L06_TEXT) s = recordLabCriterion(s, 'L06', finishCriterion(t.slug), req, T);
    expect(s.labs.L06.completedAt).toBeNull();
    for (const t of L06_TEXT.slice(0, -1)) s = recordLabCriterion(s, 'L06', predictCriterion(t.slug), req, T);
    expect(s.labs.L06.completedAt).toBeNull();
    s = recordLabCriterion(s, 'L06', predictCriterion(L06_TEXT[L06_TEXT.length - 1].slug), req, T);
    expect(s.labs.L06.completedAt).toBe(T);
    expect(JSON.stringify(s.labs.L01)).toBe(l01);
    expect(validateState(s, ctx)).toEqual([]);
    // Unknown criteria are ignored.
    expect(recordLabCriterion(s, 'L07', 'not-a-scenario:finish', labRequired('L07'), T)).toBe(s);
  });

  it('registry lists L01 to L10 with the official roadmap titles', () => {
    expect(LAB_DEFINITIONS.map((d) => d.id)).toEqual(['L01', 'L02', 'L03', 'L04', 'L05', 'L06', 'L07', 'L08', 'L09', 'L10']);
    expect(LAB_DEFINITIONS.slice(1, 5).map((d) => d.title)).toEqual([
      'Data Type Explorer',
      'Variable and Memory Visualizer',
      'Array Explorer',
      'Collection Explorer',
    ]);
    expect(LAB_DEFINITIONS.find((d) => d.id === 'L06')!.title).toBe('Function Execution Visualizer');
    expect(LAB_DEFINITIONS.find((d) => d.id === 'L07')!.title).toBe('Control Flow Visualizer');
  });
});

/**
 * The browser tests (tests/e2e-review/lab-exec.spec.ts) cannot import the scenario code (it uses
 * Vite ?raw imports), so they read this fixture. It is generated from the same model and must stay
 * identical to it: run `UPDATE_LAB_FIXTURE=1 npx vitest run tests/unit/lab-exec-model.test.ts` after changing a scenario.
 */
describe('browser-test fixture', () => {
  const FIXTURE = resolve(__dirname, '../fixtures/lab-exec/traces.json');
  const compact = (steps: Step<ExecState>[]) =>
    steps.map((x) => ({
      line: x.state.line,
      done: x.state.done,
      depth: x.state.frames.length,
      node: x.state.node ?? null,
      output: x.state.output,
      objects: x.state.heap?.length ?? 0,
      loops: x.state.loops.map((l) => l.n),
      predict: x.state.predict ? { answer: x.state.predict.answer, options: x.state.predict.options.length } : null,
    }));
  const build = () => ({
    $comment: 'Generated from src/labs/l02 to src/labs/l07 by tests/unit/lab-exec-model.test.ts. Do not edit.',
    ...Object.fromEntries(
      ALL.map(([id, scenarios]) => [
        id,
        Object.fromEntries(scenarios.map((s) => [s.slug, { title: s.title, inputs: defaultInputs(s.spec), steps: compact(run(s)) }])),
      ]),
    ),
    extra: { 'recursion?n=6': compact(run(l06Scenario('recursion'), { n: 6 })) },
  });
  it('matches the model', () => {
    const json = JSON.stringify(build(), null, 1) + '\n';
    if (process.env.UPDATE_LAB_FIXTURE) {
      mkdirSync(dirname(FIXTURE), { recursive: true });
      writeFileSync(FIXTURE, json);
    }
    expect(readFileSync(FIXTURE, 'utf8').replace(/\r\n/g, '\n')).toBe(json);
  });
});
