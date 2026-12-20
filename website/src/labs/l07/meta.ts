/**
 * Lab L07 Control Flow Visualizer: identity, scenarios and teaching text. Imported by the Astro
 * pages; the execution models are in scenarios.ts (loaded only by the L07 island).
 */
import type { ScenarioText } from '../exec/types';

export const LAB_ID = 'L07';
export const LAB_TITLE = 'Control Flow Visualizer';
/** Marker placed on the L07 island; the production output check rejects it while L07 is unapproved. */
export const LAB_MARKER = 'c403-lab-l07-model';
export const TOPICS = ['c403-u2-t08'];

export const L07_TEXT: ScenarioText[] = [
  {
    slug: 'if-else',
    title: 'if, else if and else',
    short: 'if-else',
    summary: 'A chain of conditions is tested from the top; the first true condition chooses the branch.',
    objectives: [
      'Evaluate each condition of an if-else-if chain with the current value.',
      'Explain why only one branch of the chain runs.',
      'Find the boundary values where the result changes.',
    ],
    explore: [
      'Try marks = 75, 74, 60, 59, 40 and 39: these are the boundaries.',
      'Try 100 and 0. How many conditions are tested in each case?',
    ],
    mistakes: [
      {
        title: 'Wrong order of conditions',
        text: 'Testing marks >= 40 first would print "Pass" for 90 marks: put the strictest condition first.',
      },
      { title: '= instead of ==', text: 'if (marks = 75) does not compile in C#: = assigns, == compares.' },
      { title: 'A stray semicolon', text: 'if (marks >= 75); ends the if statement immediately, so the block below always runs.' },
    ],
  },
  {
    slug: 'switch',
    title: 'switch-case selection',
    short: 'switch',
    summary: 'One value selects a case label; break ends the switch. Two labels can share the same statements.',
    objectives: [
      'Follow how the value of the switch expression selects a case label or default.',
      'Use stacked case labels for values that need the same statements.',
      'Explain why each section ends with break.',
    ],
    explore: ['Try choice = 3 and choice = 4: the same statements run.', 'Try 0, 5 and 6: no label matches, so default runs.'],
    mistakes: [
      {
        title: 'Missing break',
        text: 'In C# a non-empty case section must end with break (or return, throw, goto). Falling through to the next section is a compile-time error.',
      },
      {
        title: 'Forgetting default',
        text: 'Without default, a value that matches no label simply skips the switch, which can hide invalid input.',
      },
    ],
  },
  {
    slug: 'for-loop',
    title: 'for loop',
    short: 'for',
    summary: 'Initialise, test, run the body, update: the classic counting loop with a running sum.',
    objectives: [
      'Name the three parts of a for statement and when each one runs.',
      'Fill a dry-run table for a counting loop.',
      'Predict how many times the body runs.',
    ],
    explore: [
      'Try n = 0: the condition is false at once and the body never runs.',
      'Try n = 10 and check the final sum with n × (n + 1) / 2.',
    ],
    mistakes: [
      { title: 'Off-by-one', text: 'i < n instead of i <= n runs the body one time fewer.' },
      { title: 'Using i after the loop', text: 'i is declared in the for statement, so it does not exist after the loop.' },
    ],
  },
  {
    slug: 'while-loop',
    title: 'while loop',
    short: 'while',
    summary: 'The condition is tested before every pass: here the loop takes the digits of a number one by one.',
    objectives: [
      'Explain that a while loop tests its condition before each pass and may run zero times.',
      'Trace a loop whose number of passes depends on the data.',
      'Use % 10 and / 10 to take the last digit off a number.',
    ],
    explore: ['Try 0: the body never runs.', 'Try 7, 10, 100 and 99999. How many passes does each need?'],
    mistakes: [
      { title: 'Infinite loop', text: 'Forgetting number = number / 10 leaves number unchanged, so number > 0 stays true for ever.' },
    ],
  },
  {
    slug: 'do-while',
    title: 'do-while loop',
    short: 'do-while',
    summary: 'The body runs first and the condition is tested afterwards, so it always runs at least once.',
    objectives: ['Explain why a do-while body runs at least once.', 'Compare the position of the test in while and do-while loops.'],
    explore: ['Try limit = 0: the condition is false, yet one attempt is printed.', 'Try limit = 6 and count the tests of the condition.'],
    mistakes: [{ title: 'Missing semicolon', text: 'A do-while statement ends with a semicolon after while (condition);.' }],
  },
  {
    slug: 'foreach-loop',
    title: 'foreach loop',
    short: 'foreach',
    summary: 'foreach visits every element of an array in order, without an index variable.',
    objectives: ['Trace a foreach loop over an array.', 'Accumulate a total and compute an average with integer division.'],
    explore: ['Watch m take each value of the array in turn.', 'Compare the average shown with the exact average 68.75.'],
    mistakes: [
      {
        title: 'Integer division',
        text: 'total / marks.Length divides two int values, so the fraction is discarded: 275 / 4 is 68, not 68.75.',
      },
      {
        title: 'Changing the iteration variable',
        text: 'm = 0; inside the loop does not compile: the foreach iteration variable is read-only.',
      },
    ],
  },
  {
    slug: 'nested-loops',
    title: 'Nested loops and a star pattern',
    short: 'Nested loops',
    summary: 'For each row, an inner loop prints one star per column: the pattern grows line by line.',
    objectives: [
      'Track the outer and inner loop variables separately.',
      'Explain how the inner loop limit (j <= i) shapes the pattern.',
      'Count the total number of inner-loop passes.',
    ],
    explore: ['Try rows = 1 and rows = 5.', 'Pause in the inner loop and say which row and column are being printed.'],
    mistakes: [
      { title: 'Using the wrong variable', text: 'Writing j <= rows instead of j <= i prints a square, not a triangle.' },
      { title: 'Forgetting the new line', text: 'Without Console.WriteLine() after the inner loop, every star ends up on one line.' },
    ],
  },
  {
    slug: 'break-continue',
    title: 'break and continue',
    short: 'break and continue',
    summary: 'continue skips the rest of one pass; break leaves the loop at once.',
    objectives: ['Explain the difference between continue and break.', 'Trace which statements are skipped by each jump.'],
    explore: [
      'Try stopAfter = 10: break never runs.',
      'Try stopAfter = 0: the loop ends at i = 1.',
      'Try stopAfter = 3: why is 3 not printed even before break?',
    ],
    mistakes: [
      {
        title: 'continue in a while loop',
        text: 'In a while loop, continue jumps straight to the condition: if the update comes after continue, it is skipped and the loop may never end.',
      },
    ],
  },
];
