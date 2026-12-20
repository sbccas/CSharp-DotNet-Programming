/**
 * Lab L04 Array Explorer: identity, scenarios and teaching text. Imported by the Astro pages; the
 * execution models are in scenarios.ts (loaded only by the L04 island).
 */
import type { ScenarioText } from '../exec/types';

export const LAB_ID = 'L04';
export const LAB_TITLE = 'Array Explorer';
/** Marker placed on the L04 island; the production output check rejects it while L04 is unapproved. */
export const LAB_MARKER = 'c403-lab-l04-model';
export const TOPICS = ['c403-u2-t04'];

export const L04_TEXT: ScenarioText[] = [
  {
    slug: 'declare-initialise',
    title: 'Declaring and initialising arrays',
    short: 'Declare and initialise',
    summary: 'Create arrays with new and with an initialiser list, and see the default values of the elements.',
    objectives: [
      'Create an array with new and a size, or with a list of values.',
      'State the default values of int and string elements.',
      'Relate Length to the first index (0) and the last index (Length - 1).',
    ],
    explore: ['Choose size = 1. Why does marks[0] end up as 90?', 'Choose size = 6 and count the elements that keep the default value 0.'],
    mistakes: [
      {
        title: 'Using Length as an index',
        text: 'marks[marks.Length] is always outside the array. The last element is marks[marks.Length - 1].',
      },
      {
        title: 'Expecting empty strings',
        text: 'The elements of a new string array are null. Calling a method on such an element throws a NullReferenceException.',
      },
    ],
  },
  {
    slug: 'read-modify',
    title: 'Reading and modifying elements',
    short: 'Read and modify',
    summary: 'Read an element into a variable, replace an element, and copy one element to another position.',
    objectives: [
      'Use an index variable to select an element.',
      'Distinguish reading an element (a copy) from writing to it.',
      'Reach the last element with Length - 1.',
    ],
    explore: ['Choose index = 0 and explain the "New value" line.', 'Choose index = 4. Which value is copied into the first element?'],
    mistakes: [
      {
        title: 'Expecting a copied value to follow the array',
        text: 'int old = prices[index]; copies the number. Later changes to the element do not change old.',
      },
      { title: 'Counting from 1', text: 'prices[1] is the second element. The first element is prices[0].' },
    ],
  },
  {
    slug: 'traversal',
    title: 'Traversal with for and foreach',
    short: 'for and foreach',
    summary: 'A for loop changes every element through its index; a foreach loop then reads the elements.',
    objectives: [
      'Visit every element with a for loop from 0 to Length - 1.',
      'Accumulate a total while traversing.',
      'Decide when foreach is enough and when an index is needed.',
    ],
    explore: [
      'Choose bonus = 0: which steps change nothing?',
      'Find the step in which the loop condition is false. What is the value of i?',
    ],
    mistakes: [
      { title: 'i <= marks.Length', text: 'With <= the last pass uses index Length and throws an IndexOutOfRangeException.' },
      {
        title: 'Assigning to the foreach variable',
        text: 'mark = mark + 5; inside foreach does not compile. Use a for loop to change elements.',
      },
    ],
  },
  {
    slug: 'linear-search',
    title: 'Linear search',
    short: 'Linear search',
    summary: 'Compare the target with one element after another until it is found or the array ends.',
    objectives: [
      'Trace the comparisons made by a linear search.',
      'Use -1 as a marker for "not found".',
      'Explain why break saves unnecessary comparisons.',
    ],
    explore: ['Search for 17, 4 and 50. Count the comparisons each time.', 'Which target needs the most comparisons and is still found?'],
    mistakes: [
      {
        title: 'Printing "not found" inside the loop',
        text: 'One mismatch does not prove that the value is missing. Decide only after the loop has ended.',
      },
      { title: 'Starting position at 0', text: '0 is a valid index. If position starts at 0, "not found" looks like "found at index 0".' },
    ],
  },
  {
    slug: 'sort-reverse',
    title: 'Array.Sort, Array.Reverse and Array.IndexOf',
    short: 'Sort and reverse',
    summary: 'Use the ready-made methods of the Array class and see how each one changes the same array.',
    objectives: [
      'Sort an array into ascending order with Array.Sort.',
      'Get descending order by sorting and then reversing.',
      'Find the index of a value with Array.IndexOf.',
    ],
    explore: [
      'Choose first = 12. Which of the two equal values does Array.IndexOf report?',
      'What would Array.Reverse print if Array.Sort were left out? Work it out on paper.',
    ],
    mistakes: [
      { title: 'Expecting a new array', text: 'Array.Sort and Array.Reverse change the array itself. The original order is lost.' },
      { title: 'Using Reverse to sort', text: 'Array.Reverse only turns the present order around. It does not compare values.' },
    ],
  },
  {
    slug: 'selection-sort',
    title: 'How sorting can work: selection sort',
    short: 'Selection sort',
    summary: 'A teaching algorithm that shows comparisons and swaps. It is not the algorithm used inside Array.Sort.',
    objectives: [
      'Find the smallest remaining element with an inner loop.',
      'Swap two elements with a temporary variable.',
      'Explain why this program is a teaching example and Array.Sort is used in practice.',
    ],
    explore: ['Choose first = 0 and first = 99 and compare the swaps in the table.', 'In which pass does the swap change nothing?'],
    mistakes: [
      {
        title: 'Swapping without temp',
        text: 'values[i] = values[smallest]; values[smallest] = values[i]; stores the same value twice and loses the other.',
      },
      {
        title: 'Believing this is Array.Sort',
        text: 'The library method uses other, faster techniques that may differ between .NET versions. Its result is guaranteed, its internal steps are not.',
      },
    ],
  },
  {
    slug: 'matrix',
    title: 'Rectangular two-dimensional array',
    short: '2D array',
    summary: 'Read a table of two rows and three columns with nested loops and add up each row.',
    objectives: [
      'Declare an int[,] array and read an element with [row, column].',
      'Use GetLength(0) and GetLength(1) as loop limits.',
      'Trace nested loops row by row.',
    ],
    explore: ['Change corner and watch which total changes.', 'What does table.Length count?'],
    mistakes: [
      { title: 'Using Length for the rows', text: 'table.Length is 6 here, the number of all elements. Use GetLength(0) for rows.' },
      { title: 'Writing table[row][col]', text: 'A rectangular array uses one pair of brackets: table[row, col].' },
    ],
  },
  {
    slug: 'jagged',
    title: 'Jagged array',
    short: 'Jagged array',
    summary: 'An array of arrays: each batch has its own number of students.',
    objectives: [
      'Create the outer array first and each inner array afterwards.',
      'Use batches[b].Length as the limit of the inner loop.',
      'Compare a jagged array with a rectangular array.',
    ],
    explore: ['Change the number of students in the second batch and watch the inner loop.', 'At which step is batches[2] no longer null?'],
    mistakes: [
      {
        title: 'Forgetting to create the inner arrays',
        text: 'After new int[3][] every element is null. batches[1][0] = 65 would throw a NullReferenceException before batches[1] is created.',
      },
      { title: 'Assuming equal lengths', text: 'Use the Length of each inner array; a fixed limit may leave the array.' },
    ],
  },
  {
    slug: 'bounds',
    title: 'Array bounds and IndexOutOfRangeException',
    short: 'Array bounds',
    summary: 'A loop that ignores Length works for small limits and stops the program with an exception for larger ones.',
    objectives: [
      'Name the valid indexes of an array of three elements.',
      'Explain why the mistake appears at run time and not at compile time.',
      'Correct the loop condition with Length.',
    ],
    explore: ['Try count = 3 and count = 4 and compare the last steps.', 'Try count = 0. Which lines run?'],
    mistakes: [
      { title: 'A separate count variable', text: 'A limit that is not linked to the array can become wrong. Prefer i < marks.Length.' },
      {
        title: 'Thinking the remaining output still appears',
        text: 'An unhandled exception ends the program at once. Statements after the loop are never executed.',
      },
    ],
  },
  {
    slug: 'resize',
    title: 'Shared arrays and Array.Resize',
    short: 'Shared and resized',
    summary: 'Two variables share one array until Array.Resize creates a new one for the first variable.',
    objectives: [
      'Explain that assigning an array variable copies the reference.',
      'Explain why an array cannot grow in place.',
      'Recognise when List<T> is the better choice.',
    ],
    explore: ['Choose newSize = 2: which element is lost?', 'Choose newSize = 3 and compare the number of arrays at the end.'],
    mistakes: [
      {
        title: 'Using = to copy an array',
        text: 'second = first does not copy elements. Use Clone, Array.Copy or a loop for a real copy.',
      },
      {
        title: 'Expecting other variables to follow',
        text: 'Array.Resize updates only the variable passed with ref. Other variables keep the old array.',
      },
    ],
  },
];
