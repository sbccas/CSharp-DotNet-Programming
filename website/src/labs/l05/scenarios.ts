/**
 * Lab L05 execution models: one per reference program in lab-sources/l05/programs/. Every step that
 * stands for a statement, including each Count and Capacity, is compared with a recording of the
 * real program (tests/unit/lab-memory-verification.test.ts).
 */
import specJson from '../../../lab-sources/l05/scenarios.json';
import countCapacity from '../../../lab-sources/l05/programs/count-capacity.cs?raw';
import dictionary from '../../../lab-sources/l05/programs/dictionary.cs?raw';
import dictionaryKeys from '../../../lab-sources/l05/programs/dictionary-keys.cs?raw';
import emptyCollections from '../../../lab-sources/l05/programs/empty-collections.cs?raw';
import hashset from '../../../lab-sources/l05/programs/hashset.cs?raw';
import listBasics from '../../../lab-sources/l05/programs/list-basics.cs?raw';
import nonGeneric from '../../../lab-sources/l05/programs/non-generic.cs?raw';
import queue from '../../../lab-sources/l05/programs/queue.cs?raw';
import stack from '../../../lab-sources/l05/programs/stack.cs?raw';
import { memScenarios, raw, show, type MemModel, type MemTracer, type Val } from '../exec/memory';
import { numericOptions, options } from '../exec/tracer';
import type { Scenario, ScenarioSpec } from '../exec/types';
import { L05_TEXT } from './meta';

const HEAP = 'Collections (teaching model)';
const TF = (b: boolean) => (b ? 'True' : 'False');
const yesNo = ['True', 'False', 'An exception is thrown'];
const given = (m: MemTracer, name: string, v: number) => m.let(name, 'int', v, `${name} starts with the value you chose: ${v}.`);

const listModel: MemModel = {
  source: listBasics,
  heapTitle: HEAP,
  build: (m, { removeValue }) => {
    m.main();
    given(m, 'removeValue', removeValue);
    const marks = m.list('int');
    m.let('marks', 'List<int>', marks, 'new List<int>() creates an empty list. <int> means that every element must be an int.');
    const add = (v: number, text: string) => {
      m.insert(marks, m.items(marks).length, v);
      m.at(`marks.Add(${v})`, text, { kind: 'assign' });
    };
    add(10, 'Add puts the value at the end. The list now has one element, at index 0.');
    add(20, 'The second element goes to index 1.');
    add(40, 'The third element goes to index 2.');
    m.insert(marks, 2, 30);
    m.at('marks.Insert(2, 30)', 'Insert puts 30 AT index 2. The element that was there (40) moves to index 3.');
    m.write(marks, 0, 15, 'marks[0]');
    m.at('marks[0] = 15', 'An index works as with arrays, but only for elements that already exist.');
    const at = (m.items(marks) as number[]).indexOf(removeValue);
    if (at >= 0) m.items(marks).splice(at, 1);
    m.let(
      'removed',
      'bool',
      at >= 0,
      at >= 0
        ? `Remove searches for the VALUE ${removeValue}, finds it at index ${at}, deletes it and returns True. Later elements move one position to the left.`
        : `Remove searches for the VALUE ${removeValue}. It is not in the list, so nothing is removed and Remove returns False. No exception is thrown.`,
    );
    m.print(`Removed ${removeValue}: ${TF(at >= 0)}\n`, 'Console.WriteLine("Removed', 'The result of Remove is printed.', {
      predict: {
        question: 'The next statement is marks.RemoveAt(0). What will marks.Count be after it?',
        ...numericOptions(m.items(marks).length - 1, [m.items(marks).length, 4, 1]),
        explanation: `RemoveAt(0) removes the element at INDEX 0, so the count goes from ${m.items(marks).length} to ${m.items(marks).length - 1}.`,
      },
    });
    const gone = m.items(marks).shift();
    m.at(
      'marks.RemoveAt(0)',
      `RemoveAt works with an INDEX. The element at index 0 (${String(gone)}) is removed and the others move left.`,
    );
    const items = [...m.items(marks)] as number[];
    m.print(`Count: ${items.length}\n`, 'Console.WriteLine("Count', 'A list has Count (a property); an array has Length.');
    items.forEach((v, i) => {
      m.setLoops([{ label: 'foreach loop', variable: 'mark', n: i + 1 }]);
      m.mark(marks, i, 'read');
      m.each('int', 'mark', v, 'foreach visits the elements of a list in index order.');
      m.print(`${v} `, 'Console.Write(mark', 'The element is printed.');
      m.drop('mark');
    });
    m.setLoops([]);
    m.eachDone('int', 'mark');
    m.print('\n', 'Console.WriteLine();', 'The output line ends.');
    m.end();
  },
};

const capacityModel: MemModel = {
  source: countCapacity,
  heapTitle: HEAP,
  columns: ['Action', 'Count', 'Capacity'],
  tableTitle: 'Count and Capacity (values observed in real .NET 8 runs)',
  build: (m, { items }) => {
    m.main();
    given(m, 'items', items);
    const list = m.list('int');
    const cap = () => m.obj(list).capacity!;
    const n = () => m.items(list).length;
    m.let('list', 'List<int>', list, 'A new list is empty.');
    const line = () => `Count ${n()}, Capacity ${cap()}\n`;
    m.print(
      line(),
      'Console.WriteLine("Count "',
      'Count is the number of elements. Capacity is the number of places the list has reserved internally.',
      {
        row: ['new List<int>()', 0, 0],
      },
    );
    m.setLoops([{ label: 'for loop', variable: 'i', n: 0 }]);
    const grown = items === 0 ? 0 : items <= 4 ? 4 : items <= 8 ? 8 : 16;
    m.forInit('i', 1, 'i counts from 1 to items.', {
      predict: {
        question: `After ${items} call${items === 1 ? '' : 's'} of Add, what will Count be?`,
        ...numericOptions(items, [grown, items + 1, 4]),
        explanation: `Count is always the number of elements that were added: ${items}. Capacity may be larger (here it becomes ${grown}).`,
      },
    });
    for (let i = 1; ; i++) {
      const more = i <= items;
      if (more) m.setLoops([{ label: 'for loop', variable: 'i', n: i }]);
      m.test('i <= items', `${i} <= ${items}`, more, more ? 'Another element is added.' : 'All elements were added.');
      if (!more) break;
      const before = cap();
      m.insert(list, n(), i * 10);
      m.at(
        'list.Add(i * 10)',
        cap() === before
          ? 'There is a free place, so Capacity does not change.'
          : `The reserved places were full (${before}). In the recorded .NET runs the list reserved ${cap()} places and copied its elements there.`,
        { row: [`Add(${i * 10})`, n(), cap()] },
      );
      m.print(line(), 'Console.WriteLine("Count "', 'Count grows by one with every Add; Capacity grows only now and then.', { nth: 2 });
      m.forNext('i', i + 1);
    }
    m.drop('i');
    m.setLoops([]);
    if (n() < Math.floor(cap() * 0.9)) m.obj(list).capacity = n();
    m.at(
      'list.TrimExcess()',
      'TrimExcess gives back unused places when many are free. The exact rule is an implementation detail, so programs should not depend on it.',
      { row: ['TrimExcess()', n(), cap()] },
    );
    m.print(`After TrimExcess: Capacity ${cap()}\n`, 'Console.WriteLine("After Trim', 'The new capacity is printed.');
    m.items(list).length = 0;
    m.at('list.Clear()', 'Clear removes all elements, so Count becomes 0. The reserved places stay.', { row: ['Clear()', 0, cap()] });
    m.print(`After Clear: Count 0, Capacity ${cap()}\n`, 'Console.WriteLine("After Clear', 'An empty list can still have a capacity.');
    m.end();
  },
};

const dictionaryModel: MemModel = {
  source: dictionary,
  heapTitle: HEAP,
  build: (m, { newMarks }) => {
    m.main();
    given(m, 'newMarks', newMarks);
    const marks = m.dictionary('string', 'int');
    m.let('marks', 'Dictionary<string, int>', marks, 'A dictionary stores pairs: a string key (the name) and an int value (the marks).');
    const add = (key: string, v: number, text: string) => {
      m.putKey(marks, key, v, `marks["${key}"]`);
      m.at(`marks.Add("${key}", ${v})`, text);
    };
    add('Asha', 72, 'Add stores a new pair. The key "Asha" must not exist yet.');
    add('Ravi', 58, 'The second pair has another key.');
    m.putKey(marks, 'Meena', 81, 'marks["Meena"]');
    m.at('marks["Meena"] = 81', 'Assigning through the indexer adds the pair when the key does not exist.');
    m.putKey(marks, 'Ravi', newMarks, 'marks["Ravi"]');
    m.at('marks["Ravi"] = newMarks', 'The same syntax REPLACES the value when the key already exists. No second "Ravi" is created.', {
      predict: {
        question: 'How many pairs does the dictionary contain now?',
        ...numericOptions(3, [4, 2, 1]),
        explanation: 'Keys are unique. The assignment changed the value of "Ravi", so there are still 3 pairs.',
      },
    });
    m.markKey(marks, 'Ravi', 'read');
    m.print(`Ravi: ${newMarks}\n`, 'Console.WriteLine("Ravi', 'marks["Ravi"] looks up the value that belongs to the key.');
    m.print('Count: 3\n', 'Console.WriteLine("Count', 'Count is the number of pairs.');
    m.print('Has Kiran: False\n', 'Console.WriteLine("Has', 'ContainsKey answers True or False without throwing an exception.');
    let total = 0;
    m.let('total', 'int', 0, 'total will hold the sum of all values.');
    (m.items(marks) as number[]).forEach((v, i) => {
      m.setLoops([{ label: 'foreach loop', variable: 'mark', n: i + 1 }]);
      m.mark(marks, i, 'read');
      m.each(
        'int',
        'mark',
        v,
        'marks.Values gives the values without the keys. The order shown is the one seen in the recorded run; a Dictionary does not guarantee any order.',
      );
      total += v;
      m.to('total', total, `${v} is added. The sum does not depend on the order.`);
      m.drop('mark');
    });
    m.setLoops([]);
    m.eachDone('int', 'mark', 'All values were visited.');
    m.print(`Total: ${total}\n`, 'Console.WriteLine("Total', 'The sum of the three values is printed.');
    m.removeAt(marks, 0);
    m.let('removed', 'bool', true, 'Remove deletes the pair with the key "Asha" and returns True because the key existed.');
    m.print('Removed Asha: True\n', 'Console.WriteLine("Removed', 'For a missing key, Remove would return False.');
    m.end();
  },
};

const keysModel: MemModel = {
  source: dictionaryKeys,
  heapTitle: HEAP,
  build: (m, { rollNo }) => {
    m.main();
    given(m, 'rollNo', rollNo);
    const students = m.dictionary('int', 'string');
    m.let('students', 'Dictionary<int, string>', students, 'Roll numbers are the keys and names are the values.');
    m.putKey(students, 1, 'Asha', 'students[1]');
    m.at('students.Add(1, "Asha")', 'Roll number 1 is stored.');
    const duplicate = rollNo <= 2;
    m.putKey(students, 2, 'Ravi', 'students[2]');
    m.at('students.Add(2, "Ravi")', 'Roll number 2 is stored.', {
      predict: {
        question: `The next statement is students.Add(rollNo, "Meena"), and rollNo is ${rollNo}. What happens?`,
        ...options(duplicate ? 'An exception is thrown' : 'A new pair is added', [
          'An exception is thrown',
          'A new pair is added',
          'The old name is replaced',
        ]),
        explanation: duplicate
          ? `The key ${rollNo} already exists, and Add never replaces a value: it throws an ArgumentException.`
          : `The key ${rollNo} is not in use, so Add stores a new pair.`,
      },
    });
    if (duplicate) {
      m.markKey(students, rollNo, 'error');
      m.thrown(
        'students.Add(rollNo',
        'ArgumentException',
        `The key ${rollNo} already exists. Add refuses the duplicate and throws an exception. The dictionary is not changed, and the rest of the try block is skipped.`,
      );
      m.caught('ArgumentException', 'The catch block for this exception type takes over, so the program continues.');
      m.print(
        `Roll number ${rollNo} already exists\n`,
        'Console.WriteLine("Roll number " + rollNo',
        'The message of the catch block is printed.',
      );
    } else {
      m.putKey(students, rollNo, 'Meena', `students[${rollNo}]`);
      m.at('students.Add(rollNo', `The key ${rollNo} is new, so the pair is added.`);
      m.print(`Added roll number ${rollNo}\n`, 'Console.WriteLine("Added', 'No exception was thrown, so the catch block is skipped.');
    }
    m.put('name', 'string', undefined);
    m.at('string name;', 'name is declared without a value. TryGetValue will assign it.', { kind: 'declare' });
    const has3 = rollNo === 3;
    m.assign('name', has3 ? 'Meena' : null);
    if (has3) m.markKey(students, 3, 'read');
    m.test(
      'students.TryGetValue(3, out name)',
      has3 ? 'key 3 exists' : 'key 3 is missing',
      has3,
      has3
        ? 'The key 3 exists: TryGetValue returns True and puts the value into name.'
        : 'The key 3 is missing: TryGetValue returns False and sets name to null. It does not throw an exception.',
    );
    if (has3) m.print('Roll number 3: Meena\n', 'Console.WriteLine("Roll number 3: "', 'The name that was found is printed.');
    else m.print('Roll number 3 is missing\n', 'Console.WriteLine("Roll number 3 is', 'The else block reports the missing key.');
    if (rollNo === 4) {
      m.markKey(students, 4, 'read');
      m.print(
        'Roll number 4: Meena\n',
        'Console.WriteLine("Roll number 4',
        'The key 4 exists because you chose rollNo = 4, so the indexer returns its value.',
      );
    } else {
      m.thrown(
        'Console.WriteLine("Roll number 4',
        'KeyNotFoundException',
        'The indexer students[4] needs an existing key. There is none, so it throws an exception before anything is printed.',
      );
      m.caught('KeyNotFoundException', 'The catch block handles the missing key.');
      m.print('students[4] failed: key not found\n', 'Console.WriteLine("students[4]', 'Prefer TryGetValue when a key may be missing.');
    }
    m.end();
  },
};

/** Stack and queue share their shape: fill, peek, then empty with a while loop. */
const lifoFifo = (kind: 'stack' | 'queue'): MemModel => {
  const S = kind === 'stack';
  const c = S
    ? { coll: 'history', type: 'Stack<string>', put: 'Push', take: 'Pop', word: 'Page', next: 'current', item: 'page', n: 'pages' }
    : { coll: 'counter', type: 'Queue<string>', put: 'Enqueue', take: 'Dequeue', word: 'Token', next: 'next', item: 'token', n: 'people' };
  return {
    source: S ? stack : queue,
    heapTitle: HEAP,
    columns: ['Operation', 'Item', 'Count after'],
    tableTitle: 'Order of operations',
    build: (m, v) => {
      const n = v[c.n];
      m.main();
      given(m, c.n, n);
      const box = m.collection(kind, 'string');
      const items = m.items(box) as string[];
      m.let(
        c.coll,
        c.type,
        box,
        S
          ? 'A stack works like a pile: the last item put on it is the first one taken off (LIFO: last in, first out).'
          : 'A queue works like a waiting line: the first item in is the first one out (FIFO: first in, first out).',
      );
      m.setLoops([{ label: 'for loop', variable: 'i', n: 0 }]);
      m.forInit('i', 1, `The loop adds ${n} item${n === 1 ? '' : 's'}.`);
      for (let i = 1; ; i++) {
        const more = i <= n;
        if (more) m.setLoops([{ label: 'for loop', variable: 'i', n: i }]);
        m.test(`i <= ${c.n}`, `${i} <= ${n}`, more, more ? 'Another item is added.' : 'All items were added.');
        if (!more) break;
        const item = `${c.word} ${i}`;
        if (S) items.unshift(item);
        else items.push(item);
        m.mark(box, S ? 0 : items.length - 1, 'new');
        m.at(`${c.coll}.${c.put}(`, S ? `Push puts "${item}" on TOP of the stack.` : `Enqueue puts "${item}" at the BACK of the queue.`, {
          row: [c.put, item, items.length],
        });
        m.forNext('i', i + 1);
      }
      m.drop('i');
      m.setLoops([]);
      m.mark(box, 0, 'read');
      m.let(c.next, 'string', items[0], `Peek returns the ${S ? 'top' : 'front'} item without removing it. Count stays ${items.length}.`, {
        row: ['Peek', items[0], items.length],
        predict: {
          question: `Which item will the first ${c.take}() return?`,
          ...options(items[0], [`${c.word} 1`, `${c.word} ${n}`, `${c.word} ${Math.ceil(n / 2)}`, 'null']),
          explanation: S
            ? `A stack returns the item that was added last: "${items[0]}".`
            : `A queue returns the item that was added first: "${items[0]}".`,
        },
      });
      m.print(
        `${S ? 'On top' : 'Next'}: ${items[0]}\n`,
        `Console.WriteLine("${S ? 'On top' : 'Next'}`,
        'The peeked item is printed; it is still in the collection.',
      );
      for (let pass = 1; ; pass++) {
        const more = items.length > 0;
        m.setLoops([{ label: 'while loop', n: more ? pass : pass - 1 }]);
        m.test(
          `${c.coll}.Count > 0`,
          `${items.length} > 0`,
          more,
          more
            ? `It is safe to call ${c.take}, because the collection is not empty.`
            : `The collection is empty. Testing Count prevents an exception from ${c.take}.`,
        );
        if (!more) break;
        const item = items.shift()!;
        m.let(c.item, 'string', item, `${c.take} removes the ${S ? 'top' : 'front'} item and returns it.`, {
          row: [c.take, item, items.length],
        });
        m.print(`${S ? 'Back from' : 'Serving'} ${item}\n`, `Console.WriteLine("${S ? 'Back' : 'Serving'}`, 'The removed item is printed.');
        m.drop(c.item);
      }
      m.setLoops([]);
      m.print(`${S ? 'Count' : 'Waiting'}: 0\n`, `Console.WriteLine("${S ? 'Count' : 'Waiting'}`, 'All items were removed, so Count is 0.');
      m.end();
    },
  };
};

const emptyModel: MemModel = {
  source: emptyCollections,
  heapTitle: HEAP,
  build: (m, { start }) => {
    const fill = start > 0;
    m.main();
    given(m, 'start', start);
    const plates = m.collection('stack', 'int');
    m.let('plates', 'Stack<int>', plates, 'The new stack is empty.');
    m.test('start > 0', `${start} > 0`, fill, fill ? 'One plate is pushed.' : 'Nothing is pushed, so the stack stays empty.', {
      predict: {
        question: 'The last statement of the program calls plates.Pop(). How will the program end?',
        ...options('It stops with an exception', ['It prints Next plate: 0', 'It prints Next plate: null']),
        explanation: fill
          ? 'TryPop removes the only plate first. When Pop is called, the stack is empty again, and Pop throws an exception.'
          : 'The stack is empty all the time. Pop cannot return a plate, so it throws an exception.',
      },
    });
    if (fill) {
      m.items(plates).unshift(start);
      m.mark(plates, 0, 'new');
      m.at('plates.Push(start)', `${start} is now on top of the stack.`);
    }
    m.put('top', 'int', undefined);
    m.at('int top;', 'top is declared without a value; TryPop will assign it.', { kind: 'declare' });
    if (fill) m.items(plates).shift();
    m.assign('top', fill ? start : 0);
    m.test(
      'plates.TryPop(out top)',
      fill ? 'one plate on the stack' : 'the stack is empty',
      fill,
      fill
        ? `TryPop removes the top item, puts ${start} into top and returns True.`
        : 'TryPop returns False and sets top to the default value 0. It does not throw an exception.',
    );
    if (fill) m.print(`TryPop gave ${start}\n`, 'Console.WriteLine("TryPop gave', 'The removed item is printed.');
    else m.print('TryPop: the stack is empty\n', 'Console.WriteLine("TryPop: ', 'The else block reports the empty stack.');
    const jobs = m.collection('queue', 'int');
    m.let('jobs', 'Queue<int>', jobs, 'The new queue is empty as well.');
    m.thrown(
      'int job = jobs.Dequeue()',
      'InvalidOperationException',
      'Dequeue needs at least one item. The queue is empty, so an exception is thrown and job never receives a value.',
    );
    m.caught('InvalidOperationException', 'The catch block handles the exception, and the program continues.');
    m.print('Dequeue failed: the queue is empty\n', 'Console.WriteLine("Dequeue', 'The message of the catch block is printed.');
    m.thrown(
      'Console.WriteLine("Next plate',
      'InvalidOperationException',
      'Pop is called on an empty stack. This time there is no try block around the call.',
    );
    m.crash(
      'Console.WriteLine("Next plate',
      { type: 'InvalidOperationException', message: 'Stack empty.' },
      'Nothing handles the exception, so the program stops here. Test Count or use TryPop before you take an item.',
    );
  },
};

const setModel: MemModel = {
  source: hashset,
  heapTitle: HEAP,
  build: (m, { extra }) => {
    m.main();
    given(m, 'extra', extra);
    const set = m.collection('set', 'int');
    const items = m.items(set) as number[];
    m.let('rollNumbers', 'HashSet<int>', set, 'A HashSet stores each value at most once. It has no index and guarantees no order.');
    const add = (v: number) => {
      items.push(v);
      m.mark(set, items.length - 1, 'new');
    };
    add(101);
    m.at('rollNumbers.Add(101)', '101 is new, so it is stored.');
    add(102);
    const isNew = extra > 102;
    m.at('rollNumbers.Add(102)', '102 is new, so it is stored.', {
      predict: {
        question: `What will rollNumbers.Add(${extra}) return?`,
        ...options(isNew ? 'True' : 'False', yesNo),
        explanation: isNew
          ? `${extra} is not in the set yet, so it is added and Add returns True.`
          : `${extra} is already in the set. The set does not change and Add returns False; no exception is thrown.`,
      },
    });
    if (isNew) add(extra);
    else m.mark(set, items.indexOf(extra), 'compare');
    m.let(
      'added',
      'bool',
      isNew,
      isNew
        ? `${extra} was not in the set. It is stored and Add returns True.`
        : `${extra} is already in the set. Nothing is stored and Add returns False.`,
    );
    m.print(`Added ${extra}: ${TF(isNew)}\n`, 'Console.WriteLine("Added', 'The result of Add is printed.');
    m.print(`Count: ${items.length}\n`, 'Console.WriteLine("Count', `The set contains ${items.length} different values.`);
    const has = extra === 103;
    if (has) m.mark(set, items.indexOf(103), 'compare');
    m.test(
      'rollNumbers.Contains(103)',
      has ? '103 is in the set' : '103 is not in the set',
      has,
      'Contains answers the question "is this value in the set?". This is what a HashSet is made for.',
    );
    if (has) m.print('103 is present\n', 'Console.WriteLine("103 is present', 'The value was added in this run.');
    else m.print('103 is absent\n', 'Console.WriteLine("103 is absent', 'The value was never added in this run.');
    items.splice(0, 1);
    m.at('rollNumbers.Remove(101)', 'Remove deletes the value 101 from the set.');
    m.print('Contains 101: False\n', 'Console.WriteLine("Contains', '101 is no longer in the set.');
    m.end();
  },
};

const nonGenericModel: MemModel = {
  source: nonGeneric,
  heapTitle: HEAP,
  build: (m, { position }) => {
    m.main(
      'ArrayList and Hashtable are older, non-generic collections. They are shown for comparison; new programs should use List<T> and Dictionary<TKey, TValue>.',
    );
    given(m, 'position', position);
    const items = m.arrayList();
    m.let('items', 'ArrayList', items, 'An ArrayList has no element type: every element is treated as object.');
    const add = (v: Val, code: string, text: string) => {
      m.insert(items, m.items(items).length, v);
      m.at(code, text);
    };
    add(raw('int 10'), 'items.Add(10)', 'The int is boxed: it is wrapped in an object so that it can be stored as object.');
    add(
      'twenty',
      'items.Add("twenty")',
      'A string is accepted too. The compiler cannot warn about mixed types. A List<int> would not compile here.',
    );
    const bad = position === 1;
    add(raw('int 30'), 'items.Add(30)', 'Another boxed int is added.');
    const ask = {
      question: `The next statement is int number = (int)items[position], and position is ${position}. What happens?`,
      ...options(bad ? 'InvalidCastException' : `number becomes ${position === 0 ? 10 : 30}`, [
        'InvalidCastException',
        `number becomes ${bad ? 20 : position === 0 ? 10 : 30}`,
        'The program does not compile',
      ]),
      explanation: bad
        ? 'The element is a string. The cast to int compiles, but it fails at run time.'
        : 'The element is a boxed int, so the cast unboxes it successfully.',
    };
    m.predictLast(ask);
    if (bad) {
      m.mark(items, 1, 'error');
      m.thrown(
        'int number = (int)items[position]',
        'InvalidCastException',
        'items[1] is the string "twenty". It cannot be unboxed to int, so the cast throws an exception.',
      );
      m.caught('InvalidCastException', 'The catch block handles the failed cast.');
      m.print('Element 1 is not an int\n', 'Console.WriteLine("Element', 'With a generic list this mistake would be a compile-time error.');
    } else {
      const v = position === 0 ? 10 : 30;
      m.mark(items, position, 'read');
      m.let('number', 'int', v, `items[${position}] has the type object. The cast (int) unboxes the value ${v}.`);
      m.print(`Number: ${v}\n`, 'Console.WriteLine("Number', 'The unboxed number is printed.');
      m.drop('number');
    }
    const codes = m.hashtable();
    m.let('codes', 'Hashtable', codes, 'A Hashtable stores key and value pairs, both treated as object. It guarantees no order.');
    m.putKey(codes, 'IT', raw('int 403'), 'codes["IT"]');
    m.at('codes.Add("IT", 403)', 'The key is a string and the value is a boxed int.');
    m.putKey(codes, 'CS', 'four hundred', 'codes["CS"]');
    m.at('codes["CS"] = "four hundred"', 'The next value is a string. Again nothing checks that the types match.');
    m.markKey(codes, 'IT', 'read');
    m.let('found', 'object', m.box('int', 403), 'The lookup returns object. found refers to the boxed int.');
    m.print('IT: 403\n', 'Console.WriteLine("IT: "', 'Printing works without a cast, because every object can be turned into text.');
    m.let('missing', 'object', null, 'A Hashtable returns null for a missing key. A Dictionary would throw a KeyNotFoundException.');
    m.print('ME is null: True\n', 'Console.WriteLine("ME', `missing is ${show(null)}, so the comparison is True.`);
    m.end();
  },
};

export const L05_SCENARIOS: Scenario[] = memScenarios('L05', L05_TEXT, specJson.scenarios as ScenarioSpec[], {
  'list-basics': listModel,
  'count-capacity': capacityModel,
  dictionary: dictionaryModel,
  'dictionary-keys': keysModel,
  stack: lifoFifo('stack'),
  queue: lifoFifo('queue'),
  'empty-collections': emptyModel,
  hashset: setModel,
  'non-generic': nonGenericModel,
});
export const l05Scenario = (slug: string): Scenario | undefined => L05_SCENARIOS.find((s) => s.slug === slug);
