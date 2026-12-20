/**
 * Lab L06 Function Execution Visualizer: identity, scenarios and teaching text. Imported by the
 * Astro pages; the execution models are in scenarios.ts (loaded only by the L06 island).
 */
import type { ScenarioText } from '../exec/types';

export const LAB_ID = 'L06';
export const LAB_TITLE = 'Function Execution Visualizer';
/** Marker placed on the L06 island; the production output check rejects it while L06 is unapproved. */
export const LAB_MARKER = 'c403-lab-l06-model';
export const TOPICS = ['c403-u2-t07'];

export const L06_TEXT: ScenarioText[] = [
  {
    slug: 'basic-call',
    title: 'Method call and return value',
    short: 'Call and return',
    summary: 'Main calls a method, the method computes a result, returns it, and Main stores it.',
    objectives: [
      'Trace how control moves from Main into a called method and back.',
      'See an argument value copied into a parameter.',
      'Follow a return value back to the variable that receives it.',
    ],
    explore: [
      'Change side to 0 and to 12. Which lines run differently? (None: only the values change.)',
      'Pause on the return step and say aloud which line runs next.',
    ],
    mistakes: [
      {
        title: 'Forgetting to use the return value',
        text: 'Writing Square(side); on its own line computes the result and throws it away.',
      },
      {
        title: 'Expecting the method to print',
        text: 'Square only returns a value. Nothing appears on the console until Main calls Console.WriteLine.',
      },
    ],
  },
  {
    slug: 'parameters',
    title: 'Method with several parameters',
    short: 'Several parameters',
    summary: 'Three arguments are matched to three parameters by position, then used in one expression.',
    objectives: [
      'Match each argument to its parameter by position.',
      'Pass both a variable and literal values as arguments.',
      'Evaluate an expression that uses operator precedence.',
    ],
    explore: [
      'Change qty from 1 to 10 and predict the bill before you press Next.',
      'Swap the arguments 40 and 10 in your notebook: what would the bill be, and why does the order matter?',
    ],
    mistakes: [
      {
        title: 'Arguments in the wrong order',
        text: 'BillAmount(qty, 10, 40) compiles, but price becomes 10 and discount 40: positional arguments must follow the parameter order.',
      },
      { title: 'Precedence', text: 'quantity * price - discount multiplies first. Use brackets when you mean something else.' },
    ],
  },
  {
    slug: 'pass-by-value',
    title: 'Pass by value',
    short: 'Pass by value',
    summary: 'A method changes its parameter, but the caller’s variable keeps its original value.',
    objectives: [
      'Explain that a value parameter receives a copy of the argument.',
      'Show that changing the parameter does not change the caller’s variable.',
    ],
    explore: [
      'Watch the score row in Main while marks changes inside AddBonus.',
      'Compare with the ref and out scenario, where the same method uses ref.',
    ],
    mistakes: [
      {
        title: 'Expecting the caller’s variable to change',
        text: 'Without ref or out, a method works on its own copy of an int. Return the new value or use ref.',
      },
    ],
  },
  {
    slug: 'ref-out',
    title: 'ref and out parameters',
    short: 'ref and out',
    summary: 'A ref parameter updates the caller’s variable; out parameters return two results from one call.',
    objectives: [
      'Explain that ref and out parameters refer to the caller’s variable instead of a copy.',
      'Know that a ref argument must already have a value and an out parameter must be assigned in the method.',
      'Use out parameters to get two results from one method.',
    ],
    explore: [
      'Try total = 4 and groups = 5. What are the quotient and remainder?',
      'Try groups = 1 and groups = 9 and check each result with long division.',
    ],
    mistakes: [
      {
        title: 'Missing the keyword at the call',
        text: 'The caller must also write ref or out: AddBonus(ref score). Without it the program does not compile.',
      },
      {
        title: 'Not assigning an out parameter',
        text: 'Every out parameter must be assigned before the method returns, otherwise the compiler reports an error.',
      },
      {
        title: 'Dividing by zero',
        text: 'a / b with b = 0 throws DivideByZeroException at run time. This lab keeps groups between 1 and 9.',
      },
    ],
  },
  {
    slug: 'nested-calls',
    title: 'Nested method calls',
    short: 'Nested calls',
    summary: 'Main calls SumOfSquares, which calls Square twice: the call stack grows to three frames and shrinks again.',
    objectives: [
      'Follow a call stack that grows and shrinks as methods call other methods.',
      'See that each frame has its own variables, even when they share a name with variables in another frame.',
    ],
    explore: [
      'Pause while Square runs and count the frames on the call stack.',
      'Both Main and SumOfSquares have variables called a and b. Change Main’s a and watch which frame changes.',
    ],
    mistakes: [
      {
        title: 'Confusing variables with the same name',
        text: 'a in Main and a in SumOfSquares are different variables in different frames.',
      },
    ],
  },
  {
    slug: 'recursion',
    title: 'Recursive factorial',
    short: 'Recursion',
    summary: 'Factorial calls itself with a smaller n until the base case, then the results are multiplied on the way back.',
    objectives: [
      'Identify the base case and the recursive case of a recursive method.',
      'Follow the calls going down and the returned results coming back up.',
      'Relate the depth of recursion to the number of frames on the call stack.',
    ],
    explore: [
      'Try n = 0 and n = 1: the base case runs at once.',
      'Try n = 10 and watch the deepest point of the call stack.',
      'Predict each returned value before you step to it.',
    ],
    mistakes: [
      {
        title: 'No base case',
        text: 'Without if (n <= 1) the method calls itself forever and the program stops with a StackOverflowException.',
      },
      {
        title: 'Overflow',
        text: 'int holds factorials only up to 12!. 13! does not fit and wraps around without an error unless the code is checked.',
      },
    ],
  },
];
