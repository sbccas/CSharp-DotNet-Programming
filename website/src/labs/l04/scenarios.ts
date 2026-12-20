/**
 * Lab L04 execution models: one per reference program in lab-sources/l04/programs/. Every step that
 * stands for a statement is compared with a recording of the real program
 * (tests/unit/lab-memory-verification.test.ts).
 */
import specJson from '../../../lab-sources/l04/scenarios.json';
import bounds from '../../../lab-sources/l04/programs/bounds.cs?raw';
import declareInitialise from '../../../lab-sources/l04/programs/declare-initialise.cs?raw';
import jagged from '../../../lab-sources/l04/programs/jagged.cs?raw';
import linearSearch from '../../../lab-sources/l04/programs/linear-search.cs?raw';
import matrix from '../../../lab-sources/l04/programs/matrix.cs?raw';
import readModify from '../../../lab-sources/l04/programs/read-modify.cs?raw';
import resize from '../../../lab-sources/l04/programs/resize.cs?raw';
import selectionSort from '../../../lab-sources/l04/programs/selection-sort.cs?raw';
import sortReverse from '../../../lab-sources/l04/programs/sort-reverse.cs?raw';
import traversal from '../../../lab-sources/l04/programs/traversal.cs?raw';
import { memScenarios, type MemModel, type MemTracer, type Ref } from '../exec/memory';
import { numericOptions, options } from '../exec/tracer';
import type { Scenario, ScenarioSpec } from '../exec/types';
import { L04_TEXT } from './meta';

const HEAP = 'Arrays (teaching model)';
const tf = (b: boolean) => (b ? 'true' : 'false');
const nums = (m: MemTracer, r: Ref) => m.items(r) as number[];
const joined = (m: MemTracer, r: Ref) => nums(m, r).join(' ');
const given = (m: MemTracer, name: string, v: number) => m.let(name, 'int', v, `${name} starts with the value you chose: ${v}.`);

const declareModel: MemModel = {
  source: declareInitialise,
  heapTitle: HEAP,
  build: (m, { size }) => {
    m.main();
    given(m, 'size', size);
    const marks = m.array('int', Array<number>(size).fill(0));
    m.let(
      'marks',
      'int[]',
      marks,
      `new int[size] creates an array of ${size} int element${size === 1 ? '' : 's'}. Every element starts with the default value 0, and the length can never change.`,
    );
    m.write(marks, 0, 72, 'marks[0]');
    m.at('marks[0] = 72', 'Index 0 is the FIRST element, because indexes start at zero.');
    m.write(marks, size - 1, 90, `marks[${size - 1}]`);
    m.at(
      'marks[size - 1] = 90',
      size === 1
        ? 'size - 1 is 0: with one element, the first element is also the last, so 72 is replaced by 90.'
        : `size - 1 is ${size - 1}, the index of the LAST element. marks[${size}] would be outside the array.`,
    );
    const ages = m.array('int', [19, 20, 21]);
    m.let('ages', 'int[]', ages, 'An initialiser list creates the array and fills it at once. The length, 3, is counted from the list.');
    const names = m.array('string', [null, null]);
    m.let(
      'names',
      'string[]',
      names,
      'string is a reference type, so each element of a new string array starts as null, not as an empty string.',
      {
        predict: {
          question: 'What is the index of the last element of marks?',
          ...numericOptions(size - 1, [size, size + 1, 0]),
          explanation: `marks has ${size} element${size === 1 ? '' : 's'}. Indexes start at 0, so the last index is ${size} - 1 = ${size - 1}.`,
        },
      },
    );
    m.write(names, 0, 'Asha', 'names[0]');
    m.at('names[0] = "Asha"', 'Only names[0] receives a value. names[1] is still null.');
    m.print(
      `marks has ${size} elements\n`,
      'Console.WriteLine("marks has',
      `marks.Length is the number of elements, ${size}; it is not the last index.`,
    );
    m.read(ages, 0);
    m.print('ages[0] = 19\n', 'Console.WriteLine("ages[0]', 'ages[0] reads the first element, 19.');
    m.read(names, 1);
    m.print('names[1] is null: True\n', 'Console.WriteLine("names[1]', 'names[1] was never assigned, so the comparison with null is True.');
    m.end();
  },
};

const readModifyModel: MemModel = {
  source: readModify,
  heapTitle: HEAP,
  build: (m, { index }) => {
    m.main();
    given(m, 'index', index);
    const prices = m.array('int', [10, 25, 40, 15, 30]);
    m.let('prices', 'int[]', prices, 'Five prices are stored at indexes 0 to 4.');
    m.track(prices, 'index');
    const old = m.read(prices, index) as number;
    m.let('old', 'int', old, `prices[index] is prices[${index}]. Reading copies the value ${old} into old; the array is not changed.`, {
      predict: {
        question: 'The next statement is prices[index] = old + 5. What will the variable old contain after it?',
        ...numericOptions(old, [old + 5, 5, index]),
        explanation: `old received a copy of the value ${old}. Changing the array element later does not change that copy.`,
      },
    });
    m.write(prices, index, old + 5, `prices[${index}]`);
    m.at(
      'prices[index] = old + 5',
      `The element at index ${index} is replaced by ${old} + 5 = ${old + 5}. The variable old keeps its value.`,
    );
    const last = m.read(prices, 4) as number;
    m.write(prices, 0, last, 'prices[0]');
    m.at(
      'prices[0] = prices[prices.Length - 1]',
      `prices.Length - 1 is 4, the last index. Its value ${last} is copied into prices[0]; the last element stays where it is.`,
    );
    m.print(`Old value: ${old}\n`, 'Console.WriteLine("Old', 'old still holds the value that was read earlier.');
    const now = m.read(prices, index) as number;
    m.print(
      `New value: ${now}\n`,
      'Console.WriteLine("New',
      index === 0
        ? `index is 0, and prices[0] was overwritten by the previous assignment, so ${now} is printed.`
        : `prices[${index}] is now ${now}.`,
    );
    m.read(prices, 0);
    m.print(`First element: ${last}\n`, 'Console.WriteLine("First', `prices[0] holds the copy of the last element, ${last}.`);
    m.end();
  },
};

const traversalModel: MemModel = {
  source: traversal,
  heapTitle: HEAP,
  columns: ['Loop', 'Index', 'Element', 'total'],
  build: (m, { bonus }) => {
    m.main();
    given(m, 'bonus', bonus);
    const marks = m.array('int', [40, 55, 70, 85]);
    m.let('marks', 'int[]', marks, 'Four marks are stored at indexes 0 to 3.');
    m.track(marks, 'i');
    let total = 0;
    m.let('total', 'int', 0, 'total starts at 0 so that each mark can be added to it.');
    m.setLoops([{ label: 'for loop', variable: 'i', n: 0 }]);
    m.forInit('i', 0, 'The loop variable i starts at 0, the first index.');
    for (let i = 0; ; i++) {
      const ok = i < 4;
      if (ok) m.setLoops([{ label: 'for loop', variable: 'i', n: i + 1 }]);
      m.test(
        'i < marks.Length',
        `${i} < 4`,
        ok,
        ok ? `${i} is a valid index, so the body runs.` : '4 is not less than 4. The loop stops before it reaches the invalid index 4.',
      );
      if (!ok) break;
      const v = nums(m, marks)[i] + bonus;
      m.write(marks, i, v, `marks[${i}]`);
      m.at('marks[i] = marks[i] + bonus', `The for loop knows the index, so it can write a new value into marks[${i}].`);
      total += v;
      m.read(marks, i);
      m.to('total', total, `${v} is added to total.`, { row: ['for', i, v, total] });
      m.forNext('i', i + 1);
    }
    m.drop('i');
    m.setLoops([]);
    m.print(`Total = ${total}\n`, 'Console.WriteLine("Total', 'The total of the changed marks is printed.', {
      predict: {
        question: 'The foreach loop that comes next reads the same array. Which value does it print first?',
        ...numericOptions(40 + bonus, [40, total, 85 + bonus, 85]),
        explanation:
          bonus === 0
            ? 'With a bonus of 0 every element keeps its value, so the first element is 40.'
            : `The for loop wrote ${40 + bonus} into marks[0], and foreach starts with the first element.`,
      },
    });
    nums(m, marks).forEach((v, i) => {
      m.setLoops([{ label: 'foreach loop', variable: 'mark', n: i + 1 }]);
      m.mark(marks, i, 'read');
      m.each(
        'int',
        'mark',
        v,
        `foreach copies the next element, ${v}, into mark. There is no index, and mark cannot be used to change the array.`,
      );
      m.print(`${v} `, 'Console.Write(mark', 'The element is printed, followed by a space.', { row: ['foreach', '-', v, total] });
      m.drop('mark');
    });
    m.setLoops([]);
    m.eachDone('int', 'mark');
    m.print('\n', 'Console.WriteLine();', 'WriteLine without an argument ends the output line.');
    m.end();
  },
};

const searchModel: MemModel = {
  source: linearSearch,
  heapTitle: HEAP,
  columns: ['i', 'numbers[i]', 'numbers[i] == target'],
  build: (m, { target }) => {
    m.main();
    given(m, 'target', target);
    const data = [17, 8, 42, 23, 4];
    const numbers = m.array('int', data);
    const hit = data.indexOf(target);
    m.let('numbers', 'int[]', numbers, 'The array is not sorted, so the search must look at the elements one by one.');
    m.track(numbers, 'i');
    m.let('position', 'int', -1, 'position starts at -1, which can never be an index. It means "not found yet".', {
      predict: {
        question: `How many elements will be compared with target (${target})?`,
        ...numericOptions(hit < 0 ? 5 : hit + 1, [5, 1, 4, 0, 3]),
        explanation:
          hit < 0
            ? 'The value is not in the array, so all 5 elements must be checked.'
            : `The value is at index ${hit}. The loop checks every element up to that index, and break then ends it.`,
      },
    });
    m.setLoops([{ label: 'for loop', variable: 'i', n: 0 }]);
    m.forInit('i', 0, 'The search starts at the first index.');
    for (let i = 0; ; i++) {
      const more = i < 5;
      if (more) m.setLoops([{ label: 'for loop', variable: 'i', n: i + 1 }]);
      m.test(
        'i < numbers.Length',
        `${i} < 5`,
        more,
        more ? `There is an element at index ${i}.` : 'Every element was checked without a match.',
      );
      if (!more) break;
      m.mark(numbers, i, 'compare');
      const same = data[i] === target;
      m.test(
        'numbers[i] == target',
        `${data[i]} == ${target}`,
        same,
        same ? `The element at index ${i} is the one we want.` : 'No match, so the loop moves on to the next element.',
        { row: [i, data[i], tf(same)] },
      );
      if (same) {
        m.to('position', i, `The index ${i} is remembered.`);
        m.jump('break', 'break leaves the loop at once; the remaining elements are not checked.');
        break;
      }
      m.forNext('i', i + 1);
    }
    m.drop('i');
    m.setLoops([]);
    m.test(
      'position == -1',
      `${hit} == -1`,
      hit < 0,
      hit < 0 ? 'position never changed, so the value was not found.' : 'position holds a real index, so the value was found.',
    );
    if (hit < 0) m.print(`${target} was not found\n`, 'Console.WriteLine(target + " was', 'The not-found message is printed.');
    else m.print(`${target} found at index ${hit}\n`, 'Console.WriteLine(target + " found', 'The index of the first match is printed.');
    m.end();
  },
};

const sortModel: MemModel = {
  source: sortReverse,
  heapTitle: HEAP,
  build: (m, { first }) => {
    m.main();
    given(m, 'first', first);
    const values = m.array('int', [first, 12, 56, 7, 25]);
    const n = nums(m, values);
    const reorder = (change: () => void) => {
      const before = [...n];
      change();
      n.forEach((v, i) => v !== before[i] && m.mark(values, i, 'write'));
    };
    m.let('values', 'int[]', values, 'The first element comes from the variable first.');
    m.print(
      `Before: ${joined(m, values)}\n`,
      'Console.WriteLine("Before',
      'string.Join puts the elements into one text, separated by spaces.',
    );
    reorder(() => n.sort((a, b) => a - b));
    m.at(
      'Array.Sort(values)',
      'Array.Sort rearranges the SAME array into ascending order. Only the result is shown here: the steps inside the library method are not part of this model.',
    );
    m.print(`Sorted: ${joined(m, values)}\n`, 'Console.WriteLine("Sorted', 'The elements are now in ascending order.', {
      predict: {
        question: 'After the next statement, Array.Reverse(values), which value is at index 0?',
        ...numericOptions(Math.max(first, 56), [Math.min(first, 7), first, 25]),
        explanation: 'Sort puts the largest value last. Reverse turns the order around, so the largest value comes first.',
      },
    });
    reorder(() => n.reverse());
    m.at(
      'Array.Reverse(values)',
      'Array.Reverse turns the current order around. It does not sort; here the array was sorted first, so the result is descending.',
    );
    m.print(`Reversed: ${joined(m, values)}\n`, 'Console.WriteLine("Reversed', 'The elements are now in descending order.');
    const at = n.indexOf(12);
    m.mark(values, at, 'compare');
    m.print(
      `Index of 12: ${at}\n`,
      'Console.WriteLine("Index',
      `Array.IndexOf returns the index of the first element equal to 12, which is ${at}. It would return -1 if there were none.`,
    );
    m.end();
  },
};

const selectionModel: MemModel = {
  source: selectionSort,
  heapTitle: HEAP,
  columns: ['i', 'Smallest at', 'Swap', 'Array after the pass'],
  tableTitle: 'Passes of the teaching algorithm',
  build: (m, { first }) => {
    m.main(
      'This program sorts with a simple algorithm called selection sort, written out so that every comparison can be seen. It is a teaching algorithm, not the method that Array.Sort uses inside .NET.',
    );
    given(m, 'first', first);
    const values = m.array('int', [first, 12, 56, 7]);
    const n = nums(m, values);
    m.let('values', 'int[]', values, 'Four values are to be sorted into ascending order.', {
      predict: {
        question: 'Which value will be at index 0 after the first pass of the outer loop?',
        ...numericOptions(Math.min(...n), [first, 12, 56]),
        explanation: `The first pass finds the smallest of all elements, ${Math.min(...n)}, and swaps it into index 0.`,
      },
    });
    for (const p of ['i', 'j', 'smallest']) m.track(values, p);
    m.setLoops([{ label: 'outer loop', variable: 'i', n: 0 }]);
    m.forInit('i', 0, 'Each pass of the outer loop puts the smallest remaining value at index i.');
    for (let i = 0; ; i++) {
      const more = i < 3;
      if (more) m.setLoops([{ label: 'outer loop', variable: 'i', n: i + 1 }]);
      m.test(
        'i < values.Length - 1',
        `${i} < 3`,
        more,
        more ? `Index ${i} still has to receive its final value.` : 'Three values are in place, so the fourth one must be too.',
      );
      if (!more) break;
      let smallest = i;
      m.let('smallest', 'int', i, `We assume that index ${i} holds the smallest remaining value.`);
      const loops = (p: number) =>
        m.setLoops([
          { label: 'outer loop', variable: 'i', n: i + 1 },
          { label: 'inner loop', variable: 'j', n: p },
        ]);
      loops(0);
      m.forInit('j', i + 1, 'The inner loop compares the remaining elements with the smallest one found so far.');
      for (let j = i + 1; ; j++) {
        const inner = j < 4;
        if (inner) loops(j - i);
        m.test('j < values.Length', `${j} < 4`, inner, inner ? `values[${j}] is checked next.` : 'All remaining elements were compared.');
        if (!inner) break;
        m.mark(values, j, 'compare');
        m.mark(values, smallest, 'compare');
        const less = n[j] < n[smallest];
        m.test(
          'values[j] < values[smallest]',
          `${n[j]} < ${n[smallest]}`,
          less,
          less ? `${n[j]} is smaller, so it becomes the new candidate.` : `${n[smallest]} stays the smallest value found so far.`,
        );
        if (less) {
          smallest = j;
          m.to('smallest', j, `smallest now holds the index ${j}.`);
        }
        m.forNext('j', j + 1);
      }
      m.drop('j');
      m.setLoops([{ label: 'outer loop', variable: 'i', n: i + 1 }]);
      const temp = m.read(values, i) as number;
      m.let('temp', 'int', temp, 'The swap needs a temporary variable, otherwise the first value would be lost.');
      const low = m.read(values, smallest) as number;
      m.write(values, i, low, `values[${i}]`);
      m.at('values[i] = values[smallest]', `The smallest remaining value, ${low}, is written to index ${i}.`);
      m.write(values, smallest, temp, `values[${smallest}]`);
      m.at(
        'values[smallest] = temp',
        smallest === i
          ? 'The smallest value was already in place, so the swap changes nothing.'
          : `The saved value ${temp} is written to index ${smallest}.`,
        { row: [i, smallest, smallest === i ? 'no change' : `${temp} and ${low}`, n.join(' ')] },
      );
      m.drop('temp');
      m.drop('smallest');
      m.forNext('i', i + 1);
    }
    m.drop('i');
    m.setLoops([]);
    m.print(`${joined(m, values)}\n`, 'Console.WriteLine(string.Join', 'The sorted array is printed.');
    m.end();
  },
};

const matrixModel: MemModel = {
  source: matrix,
  heapTitle: HEAP,
  columns: ['row', 'col', 'table[row, col]', 'rowTotal'],
  build: (m, { corner }) => {
    m.main();
    given(m, 'corner', corner);
    const data = [
      [1, 2, 3],
      [4, 5, corner],
    ];
    const table = m.matrix('int', data);
    m.let('table', 'int[,]', table, 'A rectangular array has rows and columns. Every row has the same number of elements.');
    m.print(
      'Rows: 2, Columns: 3\n',
      'Console.WriteLine("Rows',
      'GetLength(0) is the number of rows and GetLength(1) the number of columns.',
    );
    m.setLoops([{ label: 'row loop', variable: 'row', n: 0 }]);
    m.forInit('row', 0, 'The outer loop chooses the row.');
    for (let r = 0; ; r++) {
      const more = r < 2;
      if (more) m.setLoops([{ label: 'row loop', variable: 'row', n: r + 1 }]);
      m.test('row < table.GetLength(0)', `${r} < 2`, more, more ? `Row ${r} is processed.` : 'There is no row 2, so the outer loop ends.');
      if (!more) break;
      let total = 0;
      const sum = data[r][0] + data[r][1] + data[r][2];
      const ask = {
        question: 'What will rowTotal be when this row is finished?',
        ...numericOptions(sum, [6 + sum, 6, corner, 9]),
        explanation: `rowTotal is declared inside the outer loop, so it starts at 0 for every row: 4 + 5 + ${corner} = ${sum}.`,
      };
      m.let('rowTotal', 'int', 0, 'A new row starts with a total of 0.', r === 1 ? { predict: ask } : {});
      const loops = (p: number) =>
        m.setLoops([
          { label: 'row loop', variable: 'row', n: r + 1 },
          { label: 'column loop', variable: 'col', n: p },
        ]);
      loops(0);
      m.forInit('col', 0, 'The inner loop moves across the columns of this row.');
      for (let c = 0; ; c++) {
        const inner = c < 3;
        if (inner) loops(c + 1);
        m.test(
          'col < table.GetLength(1)',
          `${c} < 3`,
          inner,
          inner ? `The element at row ${r}, column ${c} is next.` : 'The row is complete.',
        );
        if (!inner) break;
        total += data[r][c];
        m.read(table, c, r);
        m.to('rowTotal', total, `table[${r}, ${c}] is ${data[r][c]}; it is added to the total of this row.`, {
          row: [r, c, data[r][c], total],
        });
        m.read(table, c, r);
        m.print(`${data[r][c]} `, 'Console.Write(table', 'The element is printed on the current line.');
        m.forNext('col', c + 1);
      }
      m.drop('col');
      m.setLoops([{ label: 'row loop', variable: 'row', n: r + 1 }]);
      m.print(`= ${total}\n`, 'Console.WriteLine("= "', 'The row total is printed and the line ends.');
      m.drop('rowTotal');
      m.forNext('row', r + 1);
    }
    m.drop('row');
    m.setLoops([]);
    m.print('Elements: 6\n', 'Console.WriteLine("Elements', 'For a rectangular array, Length counts ALL elements: 2 × 3 = 6.');
    m.end();
  },
};

const jaggedModel: MemModel = {
  source: jagged,
  heapTitle: HEAP,
  columns: ['b', 's', 'batches[b][s]'],
  build: (m, { students }) => {
    m.main();
    given(m, 'students', students);
    const batches = m.array('int[]', [null, null, null]);
    m.let(
      'batches',
      'int[][]',
      batches,
      'new int[3][] creates an array of three references. No inner array exists yet, so each element is null.',
    );
    const put = (i: number, items: number[], text: string) => {
      m.write(batches, i, m.array('int', items), `batches[${i}]`);
      m.at(`batches[${i}] = new`, text);
    };
    put(0, [70, 80], 'The first inner array has 2 elements. batches[0] now refers to it.');
    put(
      1,
      Array<number>(students).fill(0),
      `The second inner array has ${students} element${students === 1 ? '' : 's'}, all 0. Inner arrays may have different lengths.`,
    );
    put(2, [90], 'The third inner array has only 1 element.');
    const inner = m.items(batches) as Ref[];
    m.mark(batches, 1, 'read');
    m.write(inner[1], 0, 65, 'batches[1][0]');
    m.at('batches[1][0] = 65', 'batches[1] selects the inner array; [0] selects its first element. Note the two pairs of brackets.');
    m.track(batches, 'b');
    m.setLoops([{ label: 'batch loop', variable: 'b', n: 0 }]);
    m.forInit('b', 0, 'The outer loop chooses an inner array.');
    for (let b = 0; ; b++) {
      const more = b < 3;
      if (more) m.setLoops([{ label: 'batch loop', variable: 'b', n: b + 1 }]);
      m.test('b < batches.Length', `${b} < 3`, more, more ? `batches[${b}] is processed.` : 'All three inner arrays were printed.');
      if (!more) break;
      const ask = {
        question: 'How many times will the body of the inner loop run for this batch?',
        ...numericOptions(students, [3, 2, 1, students + 1]),
        explanation: `The inner loop uses batches[1].Length, which is ${students}. Each inner array has its own length.`,
      };
      m.print(
        `Batch ${b + 1}:`,
        'Console.Write("Batch',
        'People count from 1, so 1 is added to the index for the label.',
        b === 1 ? { predict: ask } : {},
      );
      const items = m.items(inner[b]) as number[];
      const loops = (p: number) =>
        m.setLoops([
          { label: 'batch loop', variable: 'b', n: b + 1 },
          { label: 'student loop', variable: 's', n: p },
        ]);
      loops(0);
      m.track(inner[b], 's');
      m.forInit('s', 0, 'The inner loop starts at the first element of this inner array.');
      for (let s = 0; ; s++) {
        const go = s < items.length;
        if (go) loops(s + 1);
        m.test(
          's < batches[b].Length',
          `${s} < ${items.length}`,
          go,
          go
            ? `There is an element at index ${s}.`
            : `This inner array has ${items.length} element${items.length === 1 ? '' : 's'}, so the inner loop ends.`,
        );
        if (!go) break;
        m.mark(batches, b, 'read');
        m.read(inner[b], s);
        m.print(` ${items[s]}`, 'Console.Write(" "', `batches[${b}][${s}] is ${items[s]}.`, { row: [b, s, items[s]] });
        m.forNext('s', s + 1);
      }
      m.untrack('s');
      m.drop('s');
      m.setLoops([{ label: 'batch loop', variable: 'b', n: b + 1 }]);
      m.print('\n', 'Console.WriteLine();', 'The output line of this batch ends.');
      m.forNext('b', b + 1);
    }
    m.drop('b');
    m.setLoops([]);
    m.end();
  },
};

const boundsModel: MemModel = {
  source: bounds,
  heapTitle: HEAP,
  columns: ['i', 'i < count', 'marks[i]'],
  build: (m, { count }) => {
    m.main();
    given(m, 'count', count);
    const data = [60, 75, 90];
    const marks = m.array('int', data);
    m.let('marks', 'int[]', marks, 'The array has 3 elements, so the valid indexes are 0, 1 and 2.', {
      predict: {
        question: `The loop runs while i < count, and count is ${count}. How will this program end?`,
        ...options(count > 3 ? 'It stops with an exception' : 'It prints "All marks printed"', [
          'It prints "All marks printed"',
          'It stops with an exception',
          'It does not compile',
        ]),
        explanation:
          count > 3
            ? 'The loop does not look at marks.Length. It tries marks[3], which does not exist, and the program stops.'
            : 'count is not larger than marks.Length (3), so only valid indexes are used.',
      },
    });
    m.track(marks, 'i');
    m.setLoops([{ label: 'for loop', variable: 'i', n: 0 }]);
    m.forInit('i', 0, 'The loop starts at index 0.');
    for (let i = 0; ; i++) {
      const more = i < count;
      if (more) m.setLoops([{ label: 'for loop', variable: 'i', n: i + 1 }]);
      m.test(
        'i < count',
        `${i} < ${count}`,
        more,
        !more
          ? 'The loop ends.'
          : i < 3
            ? `${i} is a valid index.`
            : 'The condition is true, although there is no element at index 3. The compiler does not report this mistake.',
        more ? {} : { row: [i, 'false', '-'] },
      );
      if (!more) break;
      if (i > 2) {
        m.thrown(
          'Console.WriteLine("marks["',
          'IndexOutOfRangeException',
          'marks[3] is outside the array. .NET checks the index at run time and throws an exception instead of reading other data. Nothing is printed by this statement.',
          { row: [i, 'true', 'exception'] },
        );
        m.crash(
          'Console.WriteLine("marks["',
          { type: 'IndexOutOfRangeException', message: 'Index was outside the bounds of the array.' },
          'No catch block handles the exception, so the program stops here. "All marks printed" never appears. Use i < marks.Length as the condition to avoid this.',
        );
        return;
      }
      m.read(marks, i);
      m.print(`marks[${i}] = ${data[i]}\n`, 'Console.WriteLine("marks["', `The element at index ${i} is ${data[i]}.`, {
        row: [i, 'true', data[i]],
      });
      m.forNext('i', i + 1);
    }
    m.drop('i');
    m.setLoops([]);
    m.print('All marks printed\n', 'Console.WriteLine("All', 'The loop ended normally, so the program continues after it.');
    m.end();
  },
};

const resizeModel: MemModel = {
  source: resize,
  heapTitle: HEAP,
  build: (m, { newSize }) => {
    const same = newSize === 3;
    m.main();
    given(m, 'newSize', newSize);
    const old = m.array('int', [10, 20, 30]);
    m.let('first', 'int[]', old, 'first refers to an array of three elements.');
    m.let(
      'second',
      'int[]',
      old,
      'Assigning an array variable copies the REFERENCE, not the elements. Both variables now refer to the same array.',
    );
    m.write(old, 0, 99, 'second[0]');
    m.at('second[0] = 99', 'The change is made through second, but there is only one array.');
    m.read(old, 0);
    m.print('first[0] = 99\n', 'Console.WriteLine("first[0]', 'first refers to the same array, so it shows the changed value.');
    const now = same
      ? old
      : m.array(
          'int',
          Array.from({ length: newSize }, (_, i) => [99, 20, 30][i] ?? 0),
        );
    if (!same) m.assign('first', now);
    m.at(
      'Array.Resize(ref first, newSize)',
      same
        ? 'The requested size equals the present length, so Array.Resize keeps the same array.'
        : `An array cannot change its length. Array.Resize creates a NEW array of ${newSize} elements, copies what fits and makes first refer to it. second still refers to the old array.`,
      {
        predict: {
          question: 'The next statement is first[1] = 77. What will second[1] contain after it?',
          ...numericOptions(same ? 77 : 20, [77, 20, 0, 99]),
          explanation: same
            ? 'No new array was created, so first and second still share one array.'
            : 'first now refers to a new array. Writing to it does not affect the old array, to which second still refers.',
        },
      },
    );
    m.write(now, 1, 77, 'first[1]');
    m.at('first[1] = 77', 'The element at index 1 of the array that first refers to is changed.');
    m.print(
      `first: ${joined(m, now)}\n`,
      'Console.WriteLine("first: "',
      newSize > 3 ? 'The added elements have the default value 0.' : 'The elements of the array that first refers to are printed.',
    );
    m.print(
      `second: ${joined(m, old)}\n`,
      'Console.WriteLine("second',
      'second still refers to the array that was created at the start of the program.',
    );
    m.end();
  },
};

export const L04_SCENARIOS: Scenario[] = memScenarios('L04', L04_TEXT, specJson.scenarios as ScenarioSpec[], {
  'declare-initialise': declareModel,
  'read-modify': readModifyModel,
  traversal: traversalModel,
  'linear-search': searchModel,
  'sort-reverse': sortModel,
  'selection-sort': selectionModel,
  matrix: matrixModel,
  jagged: jaggedModel,
  bounds: boundsModel,
  resize: resizeModel,
});
export const l04Scenario = (slug: string): Scenario | undefined => L04_SCENARIOS.find((s) => s.slug === slug);
