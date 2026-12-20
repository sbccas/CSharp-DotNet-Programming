/**
 * Lab L07 execution models. Each `build` runs a TypeScript model of one reference program
 * (lab-sources/l07/programs/) and records every step with the Tracer: current line, condition
 * results, loop passes, variable changes, output and the dry-run table. The models are checked
 * against real runs of the same programs (tests/unit/lab-exec-verification.test.ts).
 */
import specJson from '../../../lab-sources/l07/scenarios.json';
import breakContinue from '../../../lab-sources/l07/programs/break-continue.cs?raw';
import doWhile from '../../../lab-sources/l07/programs/do-while.cs?raw';
import forLoop from '../../../lab-sources/l07/programs/for-loop.cs?raw';
import foreachLoop from '../../../lab-sources/l07/programs/foreach-loop.cs?raw';
import ifElse from '../../../lab-sources/l07/programs/if-else.cs?raw';
import nestedLoops from '../../../lab-sources/l07/programs/nested-loops.cs?raw';
import switchCase from '../../../lab-sources/l07/programs/switch.cs?raw';
import whileLoop from '../../../lab-sources/l07/programs/while-loop.cs?raw';
import { numericOptions, options, Tracer } from '../exec/tracer';
import type { FlowNode, Inputs, Scenario, ScenarioSpec } from '../exec/types';
import { L07_TEXT } from './meta';

const SPECS = specJson.scenarios as ScenarioSpec[];
const tf = (b: boolean) => (b ? 'true' : 'false');
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

interface Model {
  source: string;
  columns: string[];
  flow: FlowNode[];
  build: (t: Tracer, v: Inputs) => void;
}

function start(t: Tracer) {
  t.enter('Main', 'Main(args)');
  t.step('Program starts', {
    kind: 'start',
    line: t.line('static void Main'),
    node: 'start',
    explanation: 'The program starts at Main and runs one statement after another until a statement changes the flow.',
  });
}

function end(t: Tracer, explanation = 'Main reaches its closing brace and the program ends.') {
  t.endEvent();
  t.step('Program ends', { kind: 'end', line: t.closing('static void Main'), node: 'end', explanation, done: true });
}

const ifElseModel: Model = {
  source: ifElse,
  columns: ['Condition', 'With values', 'Result', 'Next'],
  flow: [
    { id: 'start', kind: 'start', label: 'Start' },
    { id: 'set', kind: 'process', label: 'marks = value' },
    {
      id: 'c1',
      kind: 'decision',
      label: 'marks >= 75?',
      out: [
        { label: 'true', to: 'o1' },
        { label: 'false', to: 'c2' },
      ],
    },
    { id: 'o1', kind: 'io', label: 'Print "Distinction"', next: 'after' },
    {
      id: 'c2',
      kind: 'decision',
      label: 'marks >= 60?',
      out: [
        { label: 'true', to: 'o2' },
        { label: 'false', to: 'c3' },
      ],
    },
    { id: 'o2', kind: 'io', label: 'Print "First class"', next: 'after' },
    {
      id: 'c3',
      kind: 'decision',
      label: 'marks >= 40?',
      out: [
        { label: 'true', to: 'o3' },
        { label: 'false', to: 'o4' },
      ],
    },
    { id: 'o3', kind: 'io', label: 'Print "Pass"', next: 'after' },
    { id: 'o4', kind: 'io', label: 'else: print "Fail"' },
    { id: 'after', kind: 'io', label: 'Print "Result declared"' },
    { id: 'end', kind: 'end', label: 'End' },
  ],
  build: (t, v) => {
    const marks = v.marks;
    const tests: [string, number, string][] = [
      ['marks >= 75', 75, 'Distinction'],
      ['marks >= 60', 60, 'First class'],
      ['marks >= 40', 40, 'Pass'],
    ];
    const chosen = tests.find(([, limit]) => marks >= limit)?.[2] ?? 'Fail';
    start(t);
    t.declare('marks', 'int', marks);
    t.step('Declare marks', {
      kind: 'declare',
      line: t.line('int marks ='),
      node: 'set',
      explanation: `marks = ${marks}.`,
      predict: {
        question: `marks is ${marks}. Which message will the if-else chain print?`,
        ...options(chosen, ['Distinction', 'First class', 'Pass', 'Fail']),
        explanation: `The first condition that is true decides: ${marks} gives "${chosen}".`,
      },
    });
    let printed = false;
    for (const [i, [text, limit, message]] of tests.entries()) {
      const result = marks >= limit;
      t.row([
        text,
        `${marks} >= ${limit}`,
        tf(result),
        result ? `print "${message}"` : i < 2 ? 'test the next condition' : 'run the else block',
      ]);
      const condition = t.condition(text, `${marks} >= ${limit}`, result);
      t.step(`Test ${text}`, {
        kind: 'condition',
        line: t.line(i === 0 ? `if (${text})` : `else if (${text})`),
        node: `c${i + 1}`,
        condition,
        explanation: result
          ? `${marks} >= ${limit} is true, so this branch runs. The remaining branches of the chain are skipped.`
          : `${marks} >= ${limit} is false, so this block is skipped and ${i < 2 ? 'the next else if is tested' : 'the else block runs'}.`,
      });
      if (result) {
        t.out(`${message}\n`);
        t.step(`Print "${message}"`, {
          kind: 'output',
          line: t.line(`"${message}"`),
          node: `o${i + 1}`,
          explanation: `The chosen branch prints ${message}.`,
        });
        printed = true;
        break;
      }
    }
    if (!printed) {
      t.out('Fail\n');
      t.step('Print "Fail"', {
        kind: 'output',
        line: t.line('"Fail"'),
        node: 'o4',
        explanation: 'No condition was true, so the else block runs and prints Fail.',
      });
    }
    t.out('Result declared\n');
    t.step('Print "Result declared"', {
      kind: 'output',
      line: t.line('"Result declared"'),
      node: 'after',
      explanation: 'This statement comes after the whole if-else chain, so it runs whichever branch was chosen.',
    });
    end(t);
  },
};

const switchModel: Model = {
  source: switchCase,
  columns: ['choice', 'Matching label', 'Statements run'],
  flow: [
    { id: 'start', kind: 'start', label: 'Start' },
    { id: 'set', kind: 'process', label: 'choice = value' },
    {
      id: 'sw',
      kind: 'decision',
      label: 'switch (choice)',
      out: [
        { label: '1', to: 'k1' },
        { label: '2', to: 'k2' },
        { label: '3 or 4', to: 'k3' },
        { label: 'any other value', to: 'kd' },
      ],
    },
    { id: 'k1', kind: 'io', label: 'case 1: print "Tea"; break', next: 'after' },
    { id: 'k2', kind: 'io', label: 'case 2: print "Coffee"; break', next: 'after' },
    { id: 'k3', kind: 'io', label: 'case 3, case 4: print "Cold drink"; break', next: 'after' },
    { id: 'kd', kind: 'io', label: 'default: print "Invalid choice"; break' },
    { id: 'after', kind: 'io', label: 'Print "Order complete"' },
    { id: 'end', kind: 'end', label: 'End' },
  ],
  build: (t, v) => {
    const choice = v.choice;
    const sections: { labels: number[]; message: string; node: string }[] = [
      { labels: [1], message: 'Tea', node: 'k1' },
      { labels: [2], message: 'Coffee', node: 'k2' },
      { labels: [3, 4], message: 'Cold drink', node: 'k3' },
    ];
    const hit = sections.find((s) => s.labels.includes(choice));
    const message = hit?.message ?? 'Invalid choice';
    const node = hit?.node ?? 'kd';
    start(t);
    t.declare('choice', 'int', choice);
    t.step('Declare choice', { kind: 'declare', line: t.line('int choice ='), node: 'set', explanation: `choice = ${choice}.` });
    t.step('Evaluate switch (choice)', {
      kind: 'case',
      line: t.line('switch (choice)'),
      node: 'sw',
      explanation: `The switch expression is evaluated once: choice is ${choice}. Control goes to the case label with that value, or to default if there is none.`,
      predict: {
        question: `choice is ${choice}. Which message will the switch print?`,
        ...options(message, ['Tea', 'Coffee', 'Cold drink', 'Invalid choice']),
        explanation: hit
          ? `choice ${choice} matches case ${choice}, which prints ${message}.`
          : `No case label is ${choice}, so default prints Invalid choice.`,
      },
    });
    t.event(hit ? `CASE ${choice}` : 'CASE default');
    const row = t.row([choice, hit ? `case ${choice}` : 'default', '']);
    t.step(hit ? `Jump to case ${choice}` : 'Jump to default', {
      kind: 'jump',
      line: t.line(hit ? `case ${choice}:` : 'default:'),
      node,
      explanation: hit
        ? hit.labels.length > 1
          ? `case ${choice} matches. case 3 and case 4 are stacked labels: both lead to the same statements.`
          : `case ${choice} matches.`
        : `No case label equals ${choice}, so the default section runs.`,
    });
    t.out(`${message}\n`);
    t.cell(row, 2, `print "${message}"; break`);
    const msgLine = t.line(`"${message}"`);
    t.step(`Print "${message}"`, { kind: 'output', line: msgLine, node, explanation: `This section prints ${message}.` });
    t.event('BREAK');
    t.step('break', {
      kind: 'jump',
      line: msgLine + 1,
      node,
      explanation: 'break ends the switch statement. Control continues with the first statement after the switch.',
    });
    t.out('Order complete\n');
    t.step('Print "Order complete"', {
      kind: 'output',
      line: t.line('"Order complete"'),
      node: 'after',
      explanation: 'This runs after the switch whatever the choice.',
    });
    end(t);
  },
};

const forModel: Model = {
  source: forLoop,
  columns: ['Pass', 'i', 'i <= n', 'sum before', 'sum after'],
  flow: [
    { id: 'start', kind: 'start', label: 'Start' },
    { id: 'set', kind: 'process', label: 'n = value; sum = 0' },
    { id: 'init', kind: 'process', label: 'int i = 1 (runs once)' },
    {
      id: 'cond',
      kind: 'decision',
      label: 'i <= n?',
      out: [
        { label: 'true', to: 'body' },
        { label: 'false', to: 'after' },
      ],
    },
    { id: 'body', kind: 'process', label: 'sum += i; print i and sum' },
    { id: 'inc', kind: 'process', label: 'i++', next: 'cond' },
    { id: 'after', kind: 'io', label: 'Print "Final sum = ..."' },
    { id: 'end', kind: 'end', label: 'End' },
  ],
  build: (t, v) => {
    const n = v.n;
    const forLine = t.line('for (int i = 1');
    start(t);
    t.declare('n', 'int', n);
    t.step('Declare n', {
      kind: 'declare',
      line: t.line('int n ='),
      node: 'set',
      explanation: `n = ${n}: the loop adds the numbers 1 to ${n}.`,
    });
    let sum = 0;
    t.declare('sum', 'int', sum);
    t.step('Declare sum', { kind: 'declare', line: t.line('int sum ='), node: 'set', explanation: 'sum starts at 0.' });
    let i = 1;
    t.declare('i', 'int', i, 'loop');
    t.setLoops([{ label: 'for loop', variable: 'i', n: 0 }]);
    t.step('Initialise i = 1', {
      kind: 'loop',
      line: forLine,
      node: 'init',
      explanation: 'The initialiser int i = 1 runs once, before the first test.',
      predict: {
        question: `n is ${n}. How many times will the loop body run?`,
        ...numericOptions(n, [n + 1, n - 1, 1]),
        explanation:
          n === 0
            ? '1 <= 0 is false at the first test, so the body never runs.'
            : `i takes the values 1 to ${n}: the body runs ${plural(n, 'time')}.`,
      },
    });
    let pass = 0;
    for (;;) {
      const ok = i <= n;
      const row = t.row([ok ? pass + 1 : 'end', i, tf(ok), sum, ok ? '' : sum]);
      const condition = t.condition('i <= n', `${i} <= ${n}`, ok);
      t.step(`Test i <= n (i = ${i})`, {
        kind: 'condition',
        line: forLine,
        node: 'cond',
        condition,
        explanation: ok ? `${i} <= ${n} is true, so the body runs.` : `${i} <= ${n} is false, so the loop ends.`,
      });
      if (!ok) break;
      pass++;
      t.setLoops([{ label: 'for loop', variable: 'i', n: pass }]);
      sum += i;
      t.set('sum', sum);
      t.cell(row, 4, sum);
      t.step(`sum += i (pass ${pass})`, {
        kind: 'assign',
        line: t.line('sum += i;'),
        node: 'body',
        explanation: `sum = ${sum - i} + ${i} = ${sum}.`,
      });
      t.out(`i = ${i}, sum = ${sum}\n`);
      t.step(`Print pass ${pass}`, { kind: 'output', line: t.line('"i = "'), node: 'body', explanation: `Prints i = ${i}, sum = ${sum}.` });
      i++;
      t.set('i', i);
      t.step(`i++ (i = ${i})`, {
        kind: 'assign',
        line: forLine,
        node: 'inc',
        explanation: `The iterator i++ runs after the body: i becomes ${i}. Then the condition is tested again.`,
      });
    }
    t.drop('i');
    t.setLoops([]);
    t.out(`Final sum = ${sum}\n`);
    t.step('Print the final sum', {
      kind: 'output',
      line: t.line('"Final sum = "'),
      node: 'after',
      explanation: `The loop has ended and i no longer exists. Final sum = ${sum}.`,
    });
    end(t);
  },
};

const whileModel: Model = {
  source: whileLoop,
  columns: ['Pass', 'number', 'number > 0', 'digit', 'digitSum', 'number / 10'],
  flow: [
    { id: 'start', kind: 'start', label: 'Start' },
    { id: 'set', kind: 'process', label: 'number = value; digitSum = 0' },
    {
      id: 'cond',
      kind: 'decision',
      label: 'number > 0?',
      out: [
        { label: 'true', to: 'body' },
        { label: 'false', to: 'after' },
      ],
    },
    { id: 'body', kind: 'process', label: 'digit = number % 10; digitSum += digit; number = number / 10', next: 'cond' },
    { id: 'after', kind: 'io', label: 'Print "Sum of digits = ..."' },
    { id: 'end', kind: 'end', label: 'End' },
  ],
  build: (t, v) => {
    let number = v.number;
    const whileLine = t.line('while (number > 0)');
    const passes = number === 0 ? 0 : String(number).length;
    start(t);
    t.declare('number', 'int', number);
    t.step('Declare number', {
      kind: 'declare',
      line: t.line('int number ='),
      node: 'set',
      explanation: `number = ${number}.`,
      predict: {
        question: `number is ${number}. How many times will the loop body run?`,
        ...numericOptions(passes, [passes + 1, passes - 1, 1]),
        explanation:
          number === 0
            ? '0 > 0 is false at the first test, so the body never runs.'
            : `Once for each digit of ${number}: ${plural(passes, 'time')}.`,
      },
    });
    let digitSum = 0;
    t.declare('digitSum', 'int', 0);
    t.step('Declare digitSum', { kind: 'declare', line: t.line('int digitSum ='), node: 'set', explanation: 'digitSum starts at 0.' });
    let pass = 0;
    t.setLoops([{ label: 'while loop', n: 0 }]);
    for (;;) {
      const ok = number > 0;
      const row = t.row([ok ? pass + 1 : 'end', number, tf(ok), ok ? '' : '–', digitSum, ok ? '' : '–']);
      const condition = t.condition('number > 0', `${number} > 0`, ok);
      t.step(`Test number > 0 (number = ${number})`, {
        kind: 'condition',
        line: whileLine,
        node: 'cond',
        condition,
        explanation: ok
          ? `${number} > 0 is true, so the body runs.`
          : `${number} > 0 is false, so the loop ends${pass === 0 ? ' without running its body even once' : ''}.`,
      });
      if (!ok) break;
      pass++;
      t.setLoops([{ label: 'while loop', n: pass }]);
      const digit = number % 10;
      t.declare('digit', 'int', digit);
      t.cell(row, 3, digit);
      t.step(`digit = number % 10 (pass ${pass})`, {
        kind: 'declare',
        line: t.line('int digit ='),
        node: 'body',
        explanation: `The last digit: ${number} % 10 = ${digit}. digit is a variable that exists only inside the loop body.`,
      });
      digitSum += digit;
      t.set('digitSum', digitSum);
      t.cell(row, 4, digitSum);
      t.step('digitSum += digit', {
        kind: 'assign',
        line: t.line('digitSum += digit;'),
        node: 'body',
        explanation: `digitSum = ${digitSum - digit} + ${digit} = ${digitSum}.`,
      });
      const next = Math.trunc(number / 10);
      t.set('number', next);
      t.cell(row, 5, next);
      t.step('number = number / 10', {
        kind: 'assign',
        line: t.line('number = number / 10;'),
        node: 'body',
        explanation: `Integer division removes the last digit: ${number} / 10 = ${next}. The body ends, digit goes out of scope, and the condition is tested again.`,
      });
      number = next;
      t.drop('digit');
    }
    t.setLoops([]);
    t.out(`Sum of digits = ${digitSum}\n`);
    t.step('Print the sum of digits', {
      kind: 'output',
      line: t.line('"Sum of digits = "'),
      node: 'after',
      explanation: `Sum of digits = ${digitSum}.`,
    });
    end(t);
  },
};

const doWhileModel: Model = {
  source: doWhile,
  columns: ['Pass', 'count printed', 'count after count++', 'count <= limit'],
  flow: [
    { id: 'start', kind: 'start', label: 'Start' },
    { id: 'set', kind: 'process', label: 'limit = value; count = 1' },
    { id: 'body', kind: 'process', label: 'Print "Attempt count"; count++' },
    {
      id: 'cond',
      kind: 'decision',
      label: 'count <= limit?',
      out: [
        { label: 'true', to: 'body' },
        { label: 'false', to: 'after' },
      ],
    },
    { id: 'after', kind: 'io', label: 'Print "Attempts made: ..."' },
    { id: 'end', kind: 'end', label: 'End' },
  ],
  build: (t, v) => {
    const limit = v.limit;
    const attempts = Math.max(1, limit);
    start(t);
    t.declare('limit', 'int', limit);
    t.step('Declare limit', { kind: 'declare', line: t.line('int limit ='), node: 'set', explanation: `limit = ${limit}.` });
    let count = 1;
    t.declare('count', 'int', count);
    t.step('Declare count', {
      kind: 'declare',
      line: t.line('int count ='),
      node: 'set',
      explanation: 'count = 1.',
      predict: {
        question: `limit is ${limit}. How many "Attempt" lines will be printed?`,
        ...numericOptions(attempts, [limit, limit + 1, 0]),
        explanation:
          limit < 1
            ? `The body runs once before the condition is tested, so one line is printed although 2 <= ${limit} is false.`
            : `The body runs for count = 1 to ${limit}: ${plural(limit, 'line')}.`,
      },
    });
    let pass = 0;
    t.setLoops([{ label: 'do-while loop', n: 0 }]);
    t.step('Enter the do block', {
      kind: 'loop',
      line: t.line('do'),
      node: 'body',
      explanation: 'do starts the body immediately. There is no test before the first pass.',
    });
    for (;;) {
      pass++;
      t.setLoops([{ label: 'do-while loop', n: pass }]);
      const row = t.row([pass, count, '', '']);
      t.out(`Attempt ${count}\n`);
      t.step(`Print Attempt ${count}`, {
        kind: 'output',
        line: t.line('"Attempt "'),
        node: 'body',
        explanation: `Prints Attempt ${count}.`,
      });
      count++;
      t.set('count', count);
      t.cell(row, 2, count);
      t.step(`count++ (count = ${count})`, {
        kind: 'assign',
        line: t.line('count++;'),
        node: 'body',
        explanation: `count becomes ${count}.`,
      });
      const ok = count <= limit;
      t.cell(row, 3, tf(ok));
      const condition = t.condition('count <= limit', `${count} <= ${limit}`, ok);
      t.step(`Test count <= limit (count = ${count})`, {
        kind: 'condition',
        line: t.line('while (count <= limit);'),
        node: 'cond',
        condition,
        explanation: ok
          ? `${count} <= ${limit} is true: the body runs again.`
          : `${count} <= ${limit} is false: the loop ends after ${plural(pass, 'pass')}.`,
      });
      if (!ok) break;
    }
    t.setLoops([]);
    t.out(`Attempts made: ${count - 1}\n`);
    t.step('Print the number of attempts', {
      kind: 'output',
      line: t.line('"Attempts made: "'),
      node: 'after',
      explanation: `count - 1 = ${count - 1}.`,
    });
    end(t);
  },
};

const foreachModel: Model = {
  source: foreachLoop,
  columns: ['Pass', 'm', 'total before', 'total after'],
  flow: [
    { id: 'start', kind: 'start', label: 'Start' },
    { id: 'set', kind: 'process', label: 'marks = { 45, 78, 62, 90 }; total = 0' },
    {
      id: 'next',
      kind: 'decision',
      label: 'Another element?',
      out: [
        { label: 'yes: m = next element', to: 'body' },
        { label: 'no', to: 'after' },
      ],
    },
    { id: 'body', kind: 'process', label: 'total += m; print m and total', next: 'next' },
    { id: 'after', kind: 'io', label: 'Print "Average = ..."' },
    { id: 'end', kind: 'end', label: 'End' },
  ],
  build: (t) => {
    const marks = [45, 78, 62, 90];
    const foreachLine = t.line('foreach (int m in marks)');
    start(t);
    t.declare('marks', 'int[]', `{ ${marks.join(', ')} }`);
    t.step('Create the array', {
      kind: 'declare',
      line: t.line('int[] marks ='),
      node: 'set',
      explanation: `marks is an array of ${marks.length} int values.`,
    });
    let total = 0;
    t.declare('total', 'int', 0);
    t.step('Declare total', { kind: 'declare', line: t.line('int total ='), node: 'set', explanation: 'total starts at 0.' });
    marks.forEach((m, k) => {
      if (k === 0) t.declare('m', 'int', m, 'loop');
      else t.set('m', m);
      t.setLoops([{ label: 'foreach loop', variable: 'm', n: k + 1 }]);
      const row = t.row([k + 1, m, total, '']);
      t.step(`Next element: m = ${m}`, {
        kind: 'loop',
        line: foreachLine,
        node: 'next',
        explanation: `foreach takes element [${k}] of marks: m = ${m}.`,
      });
      total += m;
      t.set('total', total);
      t.cell(row, 3, total);
      t.step(`total += m (pass ${k + 1})`, {
        kind: 'assign',
        line: t.line('total += m;'),
        node: 'body',
        explanation: `total = ${total - m} + ${m} = ${total}.`,
      });
      t.out(`Added ${m}, total = ${total}\n`);
      t.step(`Print pass ${k + 1}`, {
        kind: 'output',
        line: t.line('"Added "'),
        node: 'body',
        explanation: `Prints Added ${m}, total = ${total}.`,
      });
    });
    t.event('NEXT done');
    t.drop('m');
    t.setLoops([]);
    const avg = Math.trunc(total / marks.length);
    const exact = (total / marks.length).toFixed(2);
    t.row(['end', '–', total, total]);
    t.step('No more elements', {
      kind: 'loop',
      line: foreachLine,
      node: 'next',
      explanation: 'Every element has been visited, so the loop ends and m goes out of scope.',
      predict: {
        question: `total is ${total} and marks.Length is ${marks.length}. What will the program print as the average?`,
        ...options(String(avg), [exact, String(avg + 1), String(total)]),
        explanation: `total / marks.Length divides two int values: ${total} / ${marks.length} = ${avg} (the fraction is discarded).`,
      },
    });
    t.out(`Average = ${avg}\n`);
    t.step('Print the average', {
      kind: 'output',
      line: t.line('"Average = "'),
      node: 'after',
      explanation: `Integer division: ${total} / ${marks.length} = ${avg}, not ${exact}.`,
    });
    end(t);
  },
};

const nestedModel: Model = {
  source: nestedLoops,
  columns: ['i', 'j', 'Condition', 'Result', 'Action'],
  flow: [
    { id: 'start', kind: 'start', label: 'Start' },
    { id: 'set', kind: 'process', label: 'rows = value; i = 1' },
    {
      id: 'outer',
      kind: 'decision',
      label: 'i <= rows?',
      out: [
        { label: 'true', to: 'jinit' },
        { label: 'false', to: 'end' },
      ],
    },
    { id: 'jinit', kind: 'process', label: 'j = 1' },
    {
      id: 'inner',
      kind: 'decision',
      label: 'j <= i?',
      out: [
        { label: 'true', to: 'star' },
        { label: 'false', to: 'newline' },
      ],
    },
    { id: 'star', kind: 'io', label: 'Print "* "; j++', next: 'inner' },
    { id: 'newline', kind: 'io', label: 'New line; i++', next: 'outer' },
    { id: 'end', kind: 'end', label: 'End' },
  ],
  build: (t, v) => {
    const rows = v.rows;
    const stars = (rows * (rows + 1)) / 2;
    const outerLine = t.line('for (int i = 1');
    const innerLine = t.line('for (int j = 1');
    start(t);
    t.declare('rows', 'int', rows);
    t.step('Declare rows', {
      kind: 'declare',
      line: t.line('int rows ='),
      node: 'set',
      explanation: `rows = ${rows}: the pattern will have ${plural(rows, 'line')}.`,
      predict: {
        question: `rows is ${rows}. How many stars will be printed in total?`,
        ...numericOptions(stars, [rows * rows, rows, rows + 1]),
        explanation: `Row i prints i stars: 1 + … + ${rows} = ${stars}.`,
      },
    });
    let i = 1;
    t.declare('i', 'int', i, 'loop');
    t.setLoops([{ label: 'outer loop', variable: 'i', n: 0 }]);
    t.step('Initialise i = 1', { kind: 'loop', line: outerLine, node: 'set', explanation: 'The outer loop starts: i counts the rows.' });
    for (;;) {
      const ok = i <= rows;
      t.row([i, '–', 'i <= rows', tf(ok), ok ? `start row ${i}` : 'end of pattern']);
      const c = t.condition('i <= rows', `${i} <= ${rows}`, ok);
      t.step(`Test i <= rows (i = ${i})`, {
        kind: 'condition',
        line: outerLine,
        node: 'outer',
        condition: c,
        explanation: ok ? `${i} <= ${rows} is true: print row ${i}.` : `${i} <= ${rows} is false: the outer loop ends.`,
      });
      if (!ok) break;
      let j = 1;
      t.declare('j', 'int', j, 'loop');
      t.setLoops([
        { label: 'outer loop', variable: 'i', n: i },
        { label: 'inner loop', variable: 'j', n: 0 },
      ]);
      t.step(`Row ${i}: initialise j = 1`, {
        kind: 'loop',
        line: innerLine,
        node: 'jinit',
        explanation: `The inner loop starts again from j = 1 for row ${i}.`,
      });
      for (;;) {
        const inOk = j <= i;
        t.row([i, j, 'j <= i', tf(inOk), inOk ? 'print "* "' : 'end of row']);
        const ic = t.condition('j <= i', `${j} <= ${i}`, inOk);
        t.step(`Test j <= i (i = ${i}, j = ${j})`, {
          kind: 'condition',
          line: innerLine,
          node: 'inner',
          condition: ic,
          explanation: inOk
            ? `${j} <= ${i} is true: print star ${j} of row ${i}.`
            : `${j} <= ${i} is false: row ${i} is complete with ${plural(i, 'star')}.`,
        });
        if (!inOk) break;
        t.setLoops([
          { label: 'outer loop', variable: 'i', n: i },
          { label: 'inner loop', variable: 'j', n: j },
        ]);
        t.out('* ');
        t.step(`Print a star (i = ${i}, j = ${j})`, {
          kind: 'output',
          line: t.line('Console.Write("* ")'),
          node: 'star',
          explanation: 'Console.Write prints "* " and stays on the same line.',
        });
        j++;
        t.set('j', j);
        t.step(`j++ (j = ${j})`, { kind: 'assign', line: innerLine, node: 'star', explanation: `j becomes ${j}.` });
      }
      t.drop('j');
      t.setLoops([{ label: 'outer loop', variable: 'i', n: i }]);
      t.out('\n');
      t.step(`End row ${i}`, {
        kind: 'output',
        line: t.line('Console.WriteLine();'),
        node: 'newline',
        explanation: 'The inner loop has ended (j no longer exists). Console.WriteLine() moves to the next line.',
      });
      i++;
      t.set('i', i);
      t.step(`i++ (i = ${i})`, { kind: 'assign', line: outerLine, node: 'newline', explanation: `i becomes ${i}.` });
    }
    t.drop('i');
    t.setLoops([]);
    end(t, `The pattern is complete: ${plural(rows, 'line')}. Main reaches its closing brace and the program ends.`);
  },
};

const breakContinueModel: Model = {
  source: breakContinue,
  columns: ['i', 'i % 3 == 0', 'i > stopAfter', 'Action'],
  flow: [
    { id: 'start', kind: 'start', label: 'Start' },
    { id: 'set', kind: 'process', label: 'stopAfter = value; i = 1' },
    {
      id: 'cond',
      kind: 'decision',
      label: 'i <= 10?',
      out: [
        { label: 'true', to: 'c3' },
        { label: 'false', to: 'after' },
      ],
    },
    {
      id: 'c3',
      kind: 'decision',
      label: 'i % 3 == 0?',
      out: [
        { label: 'true: continue', to: 'inc' },
        { label: 'false', to: 'cs' },
      ],
    },
    {
      id: 'cs',
      kind: 'decision',
      label: 'i > stopAfter?',
      out: [
        { label: 'true: break', to: 'after' },
        { label: 'false', to: 'print' },
      ],
    },
    { id: 'print', kind: 'io', label: 'Print i' },
    { id: 'inc', kind: 'process', label: 'i++', next: 'cond' },
    { id: 'after', kind: 'io', label: 'New line; print "Loop finished"' },
    { id: 'end', kind: 'end', label: 'End' },
  ],
  build: (t, v) => {
    const stopAfter = v.stopAfter;
    const forLine = t.line('for (int i = 1');
    const printed: number[] = [];
    for (let k = 1; k <= 10; k++) {
      if (k % 3 === 0) continue;
      if (k > stopAfter) break;
      printed.push(k);
    }
    const show = (xs: number[]) => (xs.length ? xs.join(' ') : '(nothing)');
    const noContinue = Array.from({ length: Math.min(10, stopAfter) }, (_, k) => k + 1);
    const noBreak = [1, 2, 4, 5, 7, 8, 10];
    const last = printed[printed.length - 1] ?? 0;
    start(t);
    t.declare('stopAfter', 'int', stopAfter);
    t.step('Declare stopAfter', {
      kind: 'declare',
      line: t.line('int stopAfter ='),
      node: 'set',
      explanation: `stopAfter = ${stopAfter}.`,
      predict: {
        question: `stopAfter is ${stopAfter}. Which numbers will be printed on the first line?`,
        ...options(show(printed), [show(noContinue), show(noBreak), show([...printed, last + 1])]),
        explanation: `continue skips the multiples of 3, and the first other number above ${stopAfter} triggers break: ${show(printed)}.`,
      },
    });
    let i = 1;
    t.declare('i', 'int', i, 'loop');
    t.setLoops([{ label: 'for loop', variable: 'i', n: 0 }]);
    t.step('Initialise i = 1', {
      kind: 'loop',
      line: forLine,
      node: 'set',
      explanation: 'i will count from 1 to 10 unless break ends the loop first.',
    });
    let pass = 0;
    let reason = 'i <= 10 became false';
    for (;;) {
      const ok = i <= 10;
      const c = t.condition('i <= 10', `${i} <= 10`, ok);
      if (!ok) t.row([i, '–', '–', 'loop ends: i <= 10 is false']);
      t.step(`Test i <= 10 (i = ${i})`, {
        kind: 'condition',
        line: forLine,
        node: 'cond',
        condition: c,
        explanation: ok ? `${i} <= 10 is true, so the body runs.` : `${i} <= 10 is false, so the loop ends normally.`,
      });
      if (!ok) break;
      pass++;
      t.setLoops([{ label: 'for loop', variable: 'i', n: pass }]);
      const mult = i % 3 === 0;
      const row = t.row([i, tf(mult), '', '']);
      const c3 = t.condition('i % 3 == 0', `${i} % 3 == 0, that is ${i % 3} == 0`, mult);
      t.step(`Test i % 3 == 0 (i = ${i})`, {
        kind: 'condition',
        line: t.line('if (i % 3 == 0)'),
        node: 'c3',
        condition: c3,
        explanation: mult ? `${i} is a multiple of 3.` : `${i} % 3 is ${i % 3}, not 0.`,
      });
      if (mult) {
        t.event('CONTINUE');
        t.cell(row, 2, 'not tested');
        t.cell(row, 3, 'continue');
        t.step('continue', {
          kind: 'jump',
          line: t.line('continue;'),
          node: 'c3',
          explanation: 'continue skips the rest of this pass: the second if and the Write do not run. The loop goes straight to i++.',
        });
      } else {
        const big = i > stopAfter;
        t.cell(row, 2, tf(big));
        const cs = t.condition('i > stopAfter', `${i} > ${stopAfter}`, big);
        t.step(`Test i > stopAfter (i = ${i})`, {
          kind: 'condition',
          line: t.line('if (i > stopAfter)'),
          node: 'cs',
          condition: cs,
          explanation: big ? `${i} > ${stopAfter} is true.` : `${i} > ${stopAfter} is false, so i is printed.`,
        });
        if (big) {
          t.event('BREAK');
          t.cell(row, 3, 'break');
          reason = `break ran at i = ${i}`;
          t.step('break', {
            kind: 'jump',
            line: t.line('break;'),
            node: 'cs',
            explanation: 'break leaves the loop at once. Neither i++ nor the condition runs again.',
          });
          break;
        }
        t.cell(row, 3, `print ${i}`);
        t.out(`${i} `);
        t.step(`Print ${i}`, {
          kind: 'output',
          line: t.line('Console.Write(i + " ")'),
          node: 'print',
          explanation: `Prints ${i} followed by a space, on the same line.`,
        });
      }
      i++;
      t.set('i', i);
      t.step(`i++ (i = ${i})`, { kind: 'assign', line: forLine, node: 'inc', explanation: `i becomes ${i}.` });
    }
    t.drop('i');
    t.setLoops([]);
    t.out('\n');
    t.step('End the line', {
      kind: 'output',
      line: t.line('Console.WriteLine();'),
      node: 'after',
      explanation: `The loop has ended (${reason}). Console.WriteLine() ends the line of numbers.`,
    });
    t.out('Loop finished\n');
    t.step('Print "Loop finished"', {
      kind: 'output',
      line: t.line('"Loop finished"'),
      node: 'after',
      explanation: 'Loop finished is printed on its own line.',
    });
    end(t);
  },
};

const MODELS: Record<string, Model> = {
  'if-else': ifElseModel,
  switch: switchModel,
  'for-loop': forModel,
  'while-loop': whileModel,
  'do-while': doWhileModel,
  'foreach-loop': foreachModel,
  'nested-loops': nestedModel,
  'break-continue': breakContinueModel,
};

function makeScenario(slug: string): Scenario {
  const spec = SPECS.find((s) => s.slug === slug);
  const text = L07_TEXT.find((s) => s.slug === slug);
  const model = MODELS[slug];
  if (!spec || !text || !model) throw new Error(`Incomplete L07 scenario ${slug}`);
  return {
    ...text,
    spec,
    source: model.source,
    columns: model.columns,
    tableTitle: 'Dry-run table',
    flow: model.flow,
    build: (inputs: Inputs) => {
      const t = new Tracer(model.source);
      model.build(t, inputs);
      return t.finish();
    },
  };
}

export const L07_SCENARIOS: Scenario[] = L07_TEXT.map((s) => makeScenario(s.slug));
export const l07Scenario = (slug: string): Scenario | undefined => L07_SCENARIOS.find((s) => s.slug === slug);
