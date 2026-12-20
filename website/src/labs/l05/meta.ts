/**
 * Lab L05 Collection Explorer: identity, scenarios and teaching text. Imported by the Astro pages;
 * the execution models are in scenarios.ts (loaded only by the L05 island).
 */
import type { ScenarioText } from '../exec/types';

export const LAB_ID = 'L05';
export const LAB_TITLE = 'Collection Explorer';
/** Marker placed on the L05 island; the production output check rejects it while L05 is unapproved. */
export const LAB_MARKER = 'c403-lab-l05-model';
export const TOPICS = ['c403-u2-t06'];

export const L05_TEXT: ScenarioText[] = [
  {
    slug: 'list-basics',
    title: 'List<T>: add, insert, index and remove',
    short: 'List<T>',
    summary: 'Build a list of marks, insert and change elements, and remove by value and by index.',
    objectives: [
      'Use Add, Insert, the indexer, Remove and RemoveAt.',
      'Distinguish removing a value from removing an index.',
      'Predict how later elements move after an insertion or a removal.',
    ],
    explore: [
      'Choose removeValue = 99. What does Remove return, and does the program fail?',
      'Choose removeValue = 10. Why is it not found, although 10 was added first?',
    ],
    mistakes: [
      { title: 'Remove and RemoveAt', text: 'Remove(2) looks for the value 2. RemoveAt(2) removes the element at index 2.' },
      {
        title: 'Writing to an index that does not exist',
        text: 'marks[10] = 5 does not extend the list. It throws an ArgumentOutOfRangeException.',
      },
    ],
  },
  {
    slug: 'count-capacity',
    title: 'Count and Capacity of a list',
    short: 'Count and Capacity',
    summary: 'Compare the number of elements with the places a list reserves. The capacity values come from real .NET runs.',
    objectives: [
      'Explain the difference between Count and Capacity.',
      'See that the list grows by itself when it is full.',
      'Treat exact capacity values as an implementation detail.',
    ],
    explore: ['Run with items = 4 and items = 5 and compare the capacity.', 'What stays after Clear, and what does not?'],
    mistakes: [
      {
        title: 'Using Capacity as a loop limit',
        text: 'Only Count elements exist. list[i] for i >= Count throws an exception, even if Capacity is larger.',
      },
      {
        title: 'Relying on 4, 8, 16',
        text: 'These numbers were observed with .NET 8. The documentation does not promise them, and another version may grow differently.',
      },
    ],
  },
  {
    slug: 'dictionary',
    title: 'Dictionary: insert, look up, update and remove',
    short: 'Dictionary',
    summary: 'Store marks under names, replace a value through its key, add up the values and remove a pair.',
    objectives: [
      'Store and read values through keys.',
      'Explain what dictionary[key] = value does for new and for existing keys.',
      'Know that a Dictionary does not guarantee an order.',
    ],
    explore: ['Change newMarks and watch which pair changes.', 'Why does the total not depend on the order of the pairs?'],
    mistakes: [
      {
        title: 'Expecting insertion order',
        text: 'The order you see when you print a Dictionary is not guaranteed. Sort the keys, or use a SortedDictionary, when order matters.',
      },
      { title: 'Confusing keys and values', text: 'ContainsKey searches the keys. A value can occur more than once; a key cannot.' },
    ],
  },
  {
    slug: 'dictionary-keys',
    title: 'Duplicate and missing keys',
    short: 'Duplicate and missing keys',
    summary: 'See when Add and the indexer throw exceptions, and how TryGetValue avoids them.',
    objectives: [
      'Predict what Add does with a key that already exists.',
      'Read a value safely with TryGetValue.',
      'Handle a missing key with try and catch.',
    ],
    explore: ['Choose rollNo = 1, 3, 4 and 9. Which messages change?', 'For which value of rollNo does the last lookup succeed?'],
    mistakes: [
      {
        title: 'Adding without checking',
        text: 'Use ContainsKey or TryAdd first, or use the indexer if replacing the old value is intended.',
      },
      { title: 'Reading a missing key', text: 'students[4] does not return null for a missing key. It throws a KeyNotFoundException.' },
    ],
  },
  {
    slug: 'stack',
    title: 'Stack<T>: last in, first out',
    short: 'Stack<T>',
    summary: 'Model the Back button of a browser: the page visited last is the first one you return to.',
    objectives: [
      'Use Push, Peek and Pop.',
      'Predict the order in which items leave a stack (LIFO).',
      'Empty a stack safely with a while loop.',
    ],
    explore: ['Choose pages = 5 and write down the output before you run it.', 'What is the difference between Peek and Pop for Count?'],
    mistakes: [
      { title: 'Using foreach to empty a stack', text: 'foreach only reads the items. Use Pop inside while (Count > 0) to remove them.' },
      {
        title: 'Expecting the first item first',
        text: 'A stack returns the newest item. If the oldest one must come first, use a Queue<T>.',
      },
    ],
  },
  {
    slug: 'queue',
    title: 'Queue<T>: first in, first out',
    short: 'Queue<T>',
    summary: 'Model a service counter: people are served in the order in which they arrive.',
    objectives: [
      'Use Enqueue, Peek and Dequeue.',
      'Predict the order in which items leave a queue (FIFO).',
      'Compare a queue with a stack.',
    ],
    explore: ['Compare the operations table with the one of the stack scenario.', 'Choose people = 1: are LIFO and FIFO different now?'],
    mistakes: [
      { title: 'Looking for an index', text: 'A queue has no indexer. Only the front item can be read (Peek) or removed (Dequeue).' },
      {
        title: 'Changing a queue inside foreach',
        text: 'Calling Dequeue inside foreach over the same queue causes an exception. Use while instead.',
      },
    ],
  },
  {
    slug: 'empty-collections',
    title: 'Empty collections',
    short: 'Empty collections',
    summary: 'Pop and Dequeue fail when there is nothing to take. Compare TryPop, try and catch, and no protection at all.',
    objectives: [
      'Name the exception thrown by Pop and Dequeue on an empty collection.',
      'Use TryPop or a Count test to avoid the exception.',
      'Distinguish a handled from an unhandled exception.',
    ],
    explore: [
      'Choose start = 5. Why does the program still end with an exception?',
      'Which line would you change so that the program ends normally?',
    ],
    mistakes: [
      { title: 'Expecting 0 or null', text: 'Pop on an empty Stack<int> does not return 0. It throws an InvalidOperationException.' },
      {
        title: 'Catching instead of testing',
        text: 'An empty collection is a normal situation. Testing Count first is clearer than catching the exception.',
      },
    ],
  },
  {
    slug: 'hashset',
    title: 'HashSet<T>: unique values',
    short: 'HashSet<T>',
    summary: 'Add roll numbers to a set, try a duplicate, and test membership with Contains.',
    objectives: [
      'Explain that a set stores each value at most once.',
      'Use the result of Add to detect a duplicate.',
      'Test membership with Contains.',
    ],
    explore: ['Compare extra = 102 and extra = 103.', 'For which value of extra is "103 is present" printed?'],
    mistakes: [
      { title: 'Expecting an exception', text: 'Adding a duplicate to a HashSet is not an error. Add simply returns False.' },
      { title: 'Using an index or an order', text: 'A HashSet has no indexer, and the order of its elements is not guaranteed.' },
    ],
  },
  {
    slug: 'non-generic',
    title: 'ArrayList and Hashtable compared with generic collections',
    short: 'Non-generic',
    summary: 'See how collections without a type parameter move type errors from compile time to run time.',
    objectives: [
      'Explain why ArrayList accepts values of different types.',
      'Explain why reading an element needs a cast that can fail.',
      'Give reasons for preferring List<T> and Dictionary<TKey, TValue>.',
    ],
    explore: ['Choose position = 0, 1 and 2. Which cast fails, and why?', 'How do Hashtable and Dictionary differ for a missing key?'],
    mistakes: [
      { title: 'Forgetting the cast', text: 'int n = items[0]; does not compile, because the element type is object.' },
      {
        title: 'Using them in new programs',
        text: 'ArrayList and Hashtable remain for old code. Microsoft recommends the generic collections for new development.',
      },
    ],
  },
];
