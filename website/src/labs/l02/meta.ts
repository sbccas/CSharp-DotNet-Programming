/**
 * Lab L02 Data Type Explorer: identity, scenarios and teaching text. Imported by the Astro pages;
 * the execution models are in scenarios.ts (loaded only by the L02 island).
 */
import type { ScenarioText } from '../exec/types';

export const LAB_ID = 'L02';
export const LAB_TITLE = 'Data Type Explorer';
/** Marker placed on the L02 island; the production output check rejects it while L02 is unapproved. */
export const LAB_MARKER = 'c403-lab-l02-model';
export const TOPICS = ['c403-u2-t01'];

export const L02_TEXT: ScenarioText[] = [
  {
    slug: 'built-in-types',
    title: 'Common built-in types',
    short: 'Built-in types',
    summary: 'Declare one variable of each common type and compare sizes and ranges.',
    objectives: [
      'Name the common built-in types and write a literal for each.',
      'Compare the size and range of int, byte and long.',
      'Distinguish the value types shown here from the reference type string.',
    ],
    explore: [
      'Compare the largest int with the largest long in the table.',
      'Which types in the table have no smallest and largest value, and why?',
    ],
    mistakes: [
      {
        title: 'Forgetting the suffix m',
        text: 'decimal fee = 1250.75; does not compile, because 1250.75 is a double literal. Write 1250.75m.',
      },
      { title: 'Quotation marks', text: '\'A\' is a char and "A" is a string. They are different types.' },
    ],
  },
  {
    slug: 'choose-type',
    title: 'Ranges and choosing a type',
    short: 'Choosing a type',
    summary: 'Check whether a number fits in byte or short with MinValue and MaxValue.',
    objectives: [
      'Use MinValue and MaxValue to test a range.',
      'Combine two comparisons with &&.',
      'Choose a suitable type for a whole number.',
    ],
    explore: ['Try the borders: 255 and 256, 32767 and 32768.', 'Try -1. Why does it not fit in a byte?'],
    mistakes: [
      {
        title: 'Choosing the smallest type everywhere',
        text: 'Arithmetic on byte and short gives an int, so small types often need extra casts. Use int unless there is a reason.',
      },
      { title: 'Forgetting negative numbers', text: 'byte has no negative values. sbyte, short, int and long have.' },
    ],
  },
  {
    slug: 'implicit',
    title: 'Implicit conversions',
    short: 'Implicit conversions',
    summary: 'See which conversions C# performs by itself, because the target type can hold every value.',
    objectives: [
      'Explain why int converts to long, double and decimal without a cast.',
      'Convert a char to its character code.',
      'Recognise the conversion inside an expression such as count / 2.0.',
    ],
    explore: [
      'Choose an odd and an even value of count. When does half have a fraction?',
      'Choose a negative value and follow all conversions.',
    ],
    mistakes: [
      {
        title: 'Expecting the opposite direction',
        text: 'int n = bigCount; does not compile: a long may be too large for an int. It needs an explicit cast.',
      },
      { title: 'Writing count / 2', text: 'With the int literal 2 the division is an integer division, and the fraction is lost.' },
    ],
  },
  {
    slug: 'explicit-cast',
    title: 'Explicit casting',
    short: 'Explicit casts',
    summary: 'Force a conversion with a cast, and see what is cut off, rounded or lost.',
    objectives: [
      'Distinguish a cast to int (cuts off) from Convert.ToInt32 (rounds).',
      'Explain the result of casting a large int to byte.',
      'Know that a cast can lose information without any error message.',
    ],
    explore: ['Try 255, 256 and 257 and look at the binary digits.', 'Find two different numbers that give the same byte.'],
    mistakes: [
      { title: 'Expecting a cast to round', text: '(int)99.99 is 99. Use Math.Round or Convert.ToInt32 to round.' },
      { title: 'Casting text', text: '(int)"75" does not compile. A cast does not read text; use int.Parse or int.TryParse.' },
    ],
  },
  {
    slug: 'division',
    title: 'Integer and floating-point division',
    short: 'Division',
    summary: 'The same two numbers give different results, depending on the types of the operands.',
    objectives: [
      'Predict the result of int / int and int % int.',
      'Explain why assigning to a double does not repair an integer division.',
      'Place a cast so that the fraction is kept.',
    ],
    explore: ['Find values for which both results are equal.', 'Choose a total that is smaller than parts. What is the quotient?'],
    mistakes: [
      { title: 'Casting too late', text: '(double)(total / parts) divides the int values first. Write (double)total / parts.' },
      { title: 'Averages', text: 'sum / count with two int values loses the fraction, a very common mistake in average programs.' },
    ],
  },
  {
    slug: 'parse',
    title: 'Parse and TryParse',
    short: 'Parse and TryParse',
    summary: 'Convert text to an int and compare how the two methods react to text that is not a valid number.',
    objectives: [
      'Convert text to a number with int.Parse and int.TryParse.',
      'Name the exceptions int.Parse can throw for the given texts.',
      'Choose TryParse for input typed by a user.',
    ],
    explore: ['Run all five texts. Which one is a number but still fails?', 'What value does marks have after a failed TryParse?'],
    mistakes: [
      { title: 'Ignoring the result of TryParse', text: 'If you do not test the bool result, a wrong input silently becomes 0.' },
      { title: 'Parsing 7.5 with int.Parse', text: 'The text must be a whole number. Use double.Parse or decimal.Parse for fractions.' },
    ],
  },
  {
    slug: 'boxing',
    title: 'Boxing and unboxing',
    short: 'Boxing',
    summary: 'Store an int in an object variable, change the original, and take the value out again.',
    objectives: [
      'Describe boxing as copying a value into an object.',
      'Unbox with a cast to exactly the original type.',
      'Explain why the boxed copy does not change with the variable.',
    ],
    explore: ['Compare marks and unboxed in the output.', 'Why does (long)box fail, although int converts to long?'],
    mistakes: [
      { title: 'Unboxing to another type', text: 'A boxed int can only be unboxed to int. Convert it in a second step if necessary.' },
      { title: 'Boxing without noticing', text: 'ArrayList and other non-generic collections box every int. List<int> does not.' },
    ],
  },
  {
    slug: 'nullable',
    title: 'Nullable value types',
    short: 'Nullable types',
    summary: 'Use int? when a value may be missing, such as the marks of a student who did not write the test.',
    objectives: [
      'Explain the difference between null and 0.',
      'Use HasValue, ?? and GetValueOrDefault.',
      'Predict the result of arithmetic with null.',
    ],
    explore: [
      'Compare the results for a written and an unwritten test.',
      'Which result would be misleading if int were used instead of int?',
    ],
    mistakes: [
      { title: 'Reading Value without a test', text: 'marks.Value throws an InvalidOperationException when marks is null.' },
      { title: 'Assigning int? to int', text: 'int n = marks; does not compile. Use ?? or GetValueOrDefault.' },
    ],
  },
  {
    slug: 'overflow',
    title: 'Overflow: checked and unchecked',
    short: 'Overflow',
    summary: 'Add to the largest int and compare a silent wrong result, a larger type and an exception.',
    objectives: [
      'Explain what happens when a result does not fit in an int.',
      'Use checked to detect an overflow.',
      'Avoid the problem with a larger type.',
    ],
    explore: ['Choose add = 0. Which lines behave differently?', 'Look at the first bit of the result in the binary view.'],
    mistakes: [
      { title: 'Converting too late', text: 'long wide = big + add; adds two int values first. Convert one operand before the addition.' },
      {
        title: 'Expecting an exception by default',
        text: 'In a normal project int arithmetic with variables is unchecked: the result wraps around without an error.',
      },
    ],
  },
  {
    slug: 'precision',
    title: 'Precision: float, double and decimal',
    short: 'Precision',
    summary: 'Add 0.1 several times in three types and compare the sums.',
    objectives: [
      'Explain why 0.1 cannot be stored exactly in float and double.',
      'Choose decimal for money.',
      'Avoid comparing double values with ==.',
    ],
    explore: [
      'Try times = 2, 3, 8 and 10. When is the double result not equal?',
      'Compare the number of digits printed for float and double.',
    ],
    mistakes: [
      { title: 'Using double for money', text: 'Small errors appear in totals. Use decimal for amounts of money.' },
      { title: 'Believing decimal is always exact', text: 'decimal stores decimal fractions exactly, but 1m / 3 still has to be rounded.' },
    ],
  },
];
