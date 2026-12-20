/**
 * Page text of the execution-model labs (L02 to L07) that is not tied to one scenario: purpose,
 * lab objectives and references. Used only by the Astro pages (server side).
 */
import { L02_TEXT, LAB_ID as L02, LAB_TITLE as L02_TITLE, TOPICS as L02_TOPICS } from '../../../labs/l02/meta';
import { L03_TEXT, LAB_ID as L03, LAB_TITLE as L03_TITLE, TOPICS as L03_TOPICS } from '../../../labs/l03/meta';
import { L04_TEXT, LAB_ID as L04, LAB_TITLE as L04_TITLE, TOPICS as L04_TOPICS } from '../../../labs/l04/meta';
import { L05_TEXT, LAB_ID as L05, LAB_TITLE as L05_TITLE, TOPICS as L05_TOPICS } from '../../../labs/l05/meta';
import { L06_TEXT, LAB_ID as L06, LAB_TITLE as L06_TITLE, TOPICS as L06_TOPICS } from '../../../labs/l06/meta';
import { L07_TEXT, LAB_ID as L07, LAB_TITLE as L07_TITLE, TOPICS as L07_TOPICS } from '../../../labs/l07/meta';
import type { ScenarioText } from '../../../labs/exec/types';

export interface ExecLabPage {
  id: string;
  title: string;
  intro: string;
  objectives: string[];
  topics: string[];
  scenarios: ScenarioText[];
  /** What the main panel shows (for the "how to use" list). */
  watch: string;
  references: { title: string; url: string; publisher: string }[];
}

const LEARN = 'Microsoft Learn';

export const EXEC_LABS: Record<string, ExecLabPage> = {
  [L02]: {
    id: L02,
    title: L02_TITLE,
    intro:
      'Compare the built-in data types of C#: what they can hold, how values are converted from one type to another, and what happens when a value does not fit.',
    objectives: [
      'Choose a suitable built-in type from its range and purpose.',
      'Distinguish implicit conversions, explicit casts and the parsing of text.',
      'Predict the results of integer division, overflow and repeated addition of 0.1.',
      'Use boxing and nullable value types correctly.',
    ],
    topics: L02_TOPICS,
    scenarios: L02_TEXT,
    watch: 'the variables and the comparison table',
    references: [
      {
        title: 'Built-in types',
        url: 'https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/builtin-types/built-in-types',
        publisher: LEARN,
      },
      {
        title: 'Casting and type conversions',
        url: 'https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/types/casting-and-type-conversions',
        publisher: LEARN,
      },
      {
        title: 'Floating-point numeric types',
        url: 'https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/builtin-types/floating-point-numeric-types',
        publisher: LEARN,
      },
      {
        title: 'checked and unchecked statements',
        url: 'https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/statements/checked-and-unchecked',
        publisher: LEARN,
      },
    ],
  },
  [L03]: {
    id: L03,
    title: L03_TITLE,
    intro:
      'Watch variables receive values, copies and references. The pictures are a conceptual teaching model: they show the rules of C#, not the real layout of memory.',
    objectives: [
      'Follow declaration, initialisation, assignment and scope of variables.',
      'Explain the difference between copying a value and copying a reference.',
      'Distinguish changing an object from assigning a new reference.',
      'Work safely with null and describe the lifetime of local variables conceptually.',
    ],
    topics: L03_TOPICS,
    scenarios: L03_TEXT,
    watch: 'the variables and the objects they refer to',
    references: [
      {
        title: 'Value types',
        url: 'https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/builtin-types/value-types',
        publisher: LEARN,
      },
      {
        title: 'Reference types',
        url: 'https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/keywords/reference-types',
        publisher: LEARN,
      },
      { title: 'Nullable reference types', url: 'https://learn.microsoft.com/en-us/dotnet/csharp/nullable-references', publisher: LEARN },
      {
        title: 'Fundamentals of garbage collection',
        url: 'https://learn.microsoft.com/en-us/dotnet/standard/garbage-collection/fundamentals',
        publisher: LEARN,
      },
    ],
  },
  [L04]: {
    id: L04,
    title: L04_TITLE,
    intro:
      'Create, read, change, search and sort arrays while you watch every index, comparison and value. Includes two-dimensional and jagged arrays and the exception for an invalid index.',
    objectives: [
      'Use zero-based indexes and Length correctly.',
      'Trace loops that traverse, search and sort an array.',
      'Compare rectangular and jagged arrays.',
      'Explain and avoid an IndexOutOfRangeException.',
    ],
    topics: L04_TOPICS,
    scenarios: L04_TEXT,
    watch: 'the cells of the array and the index variables that point to them',
    references: [
      { title: 'Arrays', url: 'https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/builtin-types/arrays', publisher: LEARN },
      { title: 'Array.Sort method', url: 'https://learn.microsoft.com/en-us/dotnet/api/system.array.sort', publisher: LEARN },
      { title: 'Array.Resize method', url: 'https://learn.microsoft.com/en-us/dotnet/api/system.array.resize', publisher: LEARN },
      {
        title: 'IndexOutOfRangeException class',
        url: 'https://learn.microsoft.com/en-us/dotnet/api/system.indexoutofrangeexception',
        publisher: LEARN,
      },
    ],
  },
  [L05]: {
    id: L05,
    title: L05_TITLE,
    intro:
      'Add, look up and remove items in the common .NET collections and see the state before and after every operation, including empty collections and missing keys.',
    objectives: [
      'Choose between List, Dictionary, Stack, Queue and HashSet for a task.',
      'Predict the result of adding, reading and removing items.',
      'Handle duplicate keys, missing keys and empty collections.',
      'Explain why generic collections are preferred to ArrayList and Hashtable.',
    ],
    topics: L05_TOPICS,
    scenarios: L05_TEXT,
    watch: 'the contents of the collection and its Count',
    references: [
      { title: 'Collections and data structures', url: 'https://learn.microsoft.com/en-us/dotnet/standard/collections/', publisher: LEARN },
      {
        title: 'List<T>.Capacity property',
        url: 'https://learn.microsoft.com/en-us/dotnet/api/system.collections.generic.list-1.capacity',
        publisher: LEARN,
      },
      {
        title: 'Dictionary<TKey,TValue> class',
        url: 'https://learn.microsoft.com/en-us/dotnet/api/system.collections.generic.dictionary-2',
        publisher: LEARN,
      },
      {
        title: 'HashSet<T> class',
        url: 'https://learn.microsoft.com/en-us/dotnet/api/system.collections.generic.hashset-1',
        publisher: LEARN,
      },
    ],
  },
  [L06]: {
    id: L06,
    title: L06_TITLE,
    intro:
      'Step through small C# programs and watch methods being called: arguments become parameters, each call gets its own frame on the call stack, and return values travel back to the caller.',
    objectives: [
      'Trace a method call from the calling line into the method and back.',
      'Explain how arguments are matched to parameters and copied (pass by value).',
      'Compare value, ref and out parameters by watching the caller’s variables.',
      'Follow nested and recursive calls on the call stack, down to the base case and back up.',
    ],
    topics: L06_TOPICS,
    scenarios: L06_TEXT,
    watch: 'the call stack: a box (frame) for each method that is running or waiting',
    references: [
      {
        title: 'Methods',
        url: 'https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/classes-and-structs/methods',
        publisher: LEARN,
      },
      {
        title: 'Method parameters and modifiers',
        url: 'https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/keywords/method-parameters',
        publisher: LEARN,
      },
    ],
  },
  [L07]: {
    id: L07,
    title: L07_TITLE,
    intro:
      'Step through small C# programs and watch the flow of control: which condition is tested, whether it is true or false, which branch runs, how many times a loop repeats and what break and continue skip.',
    objectives: [
      'Evaluate conditions with the current values and follow the branch they select.',
      'Trace for, while, do-while and foreach loops pass by pass with a dry-run table.',
      'Track the outer and inner variables of nested loops while a pattern is printed.',
      'Explain the effect of break and continue on a loop.',
    ],
    topics: L07_TOPICS,
    scenarios: L07_TEXT,
    watch: 'the variables, the dry-run table and the flow diagram',
    references: [
      {
        title: 'Selection statements',
        url: 'https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/statements/selection-statements',
        publisher: LEARN,
      },
      {
        title: 'Iteration statements',
        url: 'https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/statements/iteration-statements',
        publisher: LEARN,
      },
      {
        title: 'Jump statements',
        url: 'https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/statements/jump-statements',
        publisher: LEARN,
      },
    ],
  },
};
