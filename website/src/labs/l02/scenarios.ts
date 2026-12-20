/**
 * Lab L02 execution models: one per reference program in lab-sources/l02/programs/. C# numbers are
 * computed with src/labs/exec/numeric.ts (BigInt, 32-bit wrapping, float rounding, exact decimals)
 * and never with plain JavaScript arithmetic where the two languages differ. Every statement is
 * compared with a recording of the real program (tests/unit/lab-memory-verification.test.ts).
 */
import specJson from '../../../lab-sources/l02/scenarios.json';
import boxing from '../../../lab-sources/l02/programs/boxing.cs?raw';
import builtInTypes from '../../../lab-sources/l02/programs/built-in-types.cs?raw';
import chooseType from '../../../lab-sources/l02/programs/choose-type.cs?raw';
import division from '../../../lab-sources/l02/programs/division.cs?raw';
import explicitCast from '../../../lab-sources/l02/programs/explicit-cast.cs?raw';
import implicit from '../../../lab-sources/l02/programs/implicit.cs?raw';
import nullable from '../../../lab-sources/l02/programs/nullable.cs?raw';
import overflow from '../../../lab-sources/l02/programs/overflow.cs?raw';
import parse from '../../../lab-sources/l02/programs/parse.cs?raw';
import precision from '../../../lab-sources/l02/programs/precision.cs?raw';
import { memScenarios, raw, type MemModel, type MemTracer } from '../exec/memory';
import {
  bitsOf,
  dec,
  decAdd,
  decEquals,
  decText,
  doubleText,
  fitsInt,
  floatText,
  INT_MAX,
  INT_MIN,
  intDiv,
  intRem,
  LONG_MAX,
  toByte,
  wrapInt,
} from '../exec/numeric';
import { numericOptions, options } from '../exec/tracer';
import type { Scenario, ScenarioSpec } from '../exec/types';
import { L02_TEXT } from './meta';

const TF = (b: boolean) => (b ? 'True' : 'False');
const given = (m: MemTracer, name: string, v: number) => m.let(name, 'int', v, `${name} starts with the value you chose: ${v}.`);

const typesModel: MemModel = {
  source: builtInTypes,
  columns: ['Type', 'Size', 'Smallest value', 'Largest value', 'Example'],
  tableTitle: 'Comparison of built-in types',
  build: (m, { age }) => {
    m.main();
    m.let('age', 'int', age, 'int is the usual type for whole numbers.', { row: ['int', '4 bytes', INT_MIN, INT_MAX, age] });
    m.let('level', 'byte', 4, 'byte holds small whole numbers without a sign, from 0 to 255.', {
      row: ['byte', '1 byte', 0, 255, 4],
      predict: {
        question: 'The next variable must hold 1450000000000 (1.45 trillion). Which type is large enough for this whole number?',
        ...options('long', ['int', 'short', 'byte']),
        explanation: `int ends at ${INT_MAX} (about 2.1 billion). long holds whole numbers of up to 19 digits.`,
      },
    });
    m.let('population', 'long', 1450000000000n, 'This number does not fit in an int, so long is used.', {
      row: ['long', '8 bytes', (-LONG_MAX - 1n).toString(), LONG_MAX.toString(), '1450000000000'],
    });
    m.let('average', 'double', raw('72.5'), 'double holds numbers with a fractional part. It has about 15 to 17 significant digits.', {
      row: ['double', '8 bytes', 'about -1.8 × 10^308', 'about 1.8 × 10^308', '72.5'],
    });
    m.let(
      'fee',
      'decimal',
      raw('1250.75'),
      'decimal stores decimal fractions exactly, which suits money. The literal needs the suffix m.',
      {
        row: ['decimal', '16 bytes', 'about -7.9 × 10^28', 'about 7.9 × 10^28', '1250.75'],
      },
    );
    m.let('grade', 'char', raw("'A'"), 'char holds one UTF-16 character, written in single quotes.', {
      row: ['char', '2 bytes', 'code 0', 'code 65535', "'A'"],
    });
    m.let('passed', 'bool', true, 'bool holds only true or false. C# prints it as True or False.', {
      row: ['bool', '1 byte', '-', '-', 'True'],
    });
    m.let('name', 'string', 'Asha', 'string holds text in double quotes. It is a reference type; the types above are value types.', {
      row: ['string', 'depends on the text', '-', '-', '"Asha"'],
    });
    m.print(
      `int: 4 bytes, max ${INT_MAX}\n`,
      'Console.WriteLine("int',
      'sizeof gives the size in bytes, and int.MaxValue the largest int.',
    );
    m.print('byte: 1 byte, max 255\n', 'Console.WriteLine("byte', 'One byte has 8 bits, which gives 256 different values: 0 to 255.');
    m.print(
      `long: 8 bytes, max ${LONG_MAX}\n`,
      'Console.WriteLine("long',
      'long has twice as many bits as int, so its range is very much larger.',
    );
    m.print('double: 8 bytes\n', 'Console.WriteLine("double', 'double and long have the same size but store numbers in a different way.');
    m.print('decimal: 16 bytes\n', 'Console.WriteLine("decimal', 'decimal needs the most space of the numeric types shown here.');
    m.print(
      'char: 2 bytes, bool: 1 byte\n',
      'Console.WriteLine("char',
      'A bool needs only one bit of information, but its size is one byte.',
    );
    m.print(
      `Asha, ${age}, level 4, grade A, passed True\n`,
      'Console.WriteLine(name',
      'When a value is joined to a string, C# converts it to text.',
    );
    m.print(
      'Average 72.5, fee 1250.75, population 1450000000000\n',
      'Console.WriteLine("Average',
      'The m of the decimal literal is not part of the value, so it is not printed.',
    );
    m.end();
  },
};

const chooseModel: MemModel = {
  source: chooseType,
  columns: ['Type', 'Range', 'Does the value fit?'],
  tableTitle: 'Range check',
  build: (m, { value }) => {
    const inByte = value >= 0 && value <= 255;
    const inShort = value >= -32768 && value <= 32767;
    m.main();
    m.let('value', 'int', value, `value starts with the number you chose: ${value}.`, {
      predict: {
        question: `Which is the smallest of these three types that can hold ${value}?`,
        ...options(inByte ? 'byte' : inShort ? 'short' : 'int', ['byte', 'short', 'int']),
        explanation: inByte
          ? `${value} lies between 0 and 255.`
          : inShort
            ? `${value} is outside 0 to 255 but inside -32768 to 32767.`
            : `${value} is outside the range of short (-32768 to 32767).`,
      },
    });
    m.test(
      'value >= byte.MinValue && value <= byte.MaxValue',
      `${value} >= 0 && ${value} <= 255`,
      inByte,
      inByte ? 'Both parts are true, so the value fits in a byte.' : 'At least one part is false, so the value does not fit in a byte.',
      { row: ['byte', '0 to 255', inByte ? 'yes' : 'no'] },
    );
    if (inByte)
      m.print(`${value} fits in byte\n`, 'Console.WriteLine(value + " fits', 'The first matching branch runs; the others are skipped.');
    else {
      m.test(
        'value >= short.MinValue && value <= short.MaxValue',
        `${value} >= -32768 && ${value} <= 32767`,
        inShort,
        inShort ? 'The value fits in a short.' : 'The value does not fit in a short either.',
        { row: ['short', '-32768 to 32767', inShort ? 'yes' : 'no'] },
      );
      if (inShort) m.print(`${value} needs short\n`, 'Console.WriteLine(value + " needs short', 'short uses 2 bytes.');
      else m.print(`${value} needs int\n`, 'Console.WriteLine(value + " needs int', 'int uses 4 bytes and holds every value of this lab.');
    }
    m.print(
      'Use int for ordinary whole numbers\n',
      'Console.WriteLine("Use int',
      'Smaller types matter mainly for large arrays and file formats. For a single variable int is the normal choice.',
    );
    m.end();
  },
};

const implicitModel: MemModel = {
  source: implicit,
  columns: ['From', 'To', 'Value after', 'Can information be lost?'],
  tableTitle: 'Implicit conversions',
  build: (m, { count }) => {
    const half = doubleText(count / 2);
    m.main();
    given(m, 'count', count);
    m.let('bigCount', 'long', count, 'Every int value fits in a long, so C# converts it without a cast.', {
      row: ['int', 'long', count, 'no'],
    });
    m.let(
      'exact',
      'double',
      raw(doubleText(count)),
      'A double can represent every int exactly. Without a fractional part it is printed without a decimal point.',
      {
        row: ['int', 'double', count, 'no (for int)'],
      },
    );
    m.let('money', 'decimal', raw(String(count)), 'decimal also accepts every int.', { row: ['int', 'decimal', count, 'no'] });
    m.let('letter', 'char', raw("'A'"), 'A char variable stores the character code of the letter.');
    m.let('code', 'int', 65, "char converts to int implicitly: the result is the character code of 'A', which is 65.", {
      row: ['char', 'int', 65, 'no'],
      predict: {
        question: `The next statement is double half = count / 2.0; and count is ${count}. What is the value of half?`,
        ...options(half, [
          doubleText(intDiv(count, 2)),
          doubleText(count),
          doubleText(count / 2 + 0.5),
          doubleText(count / 2 + 1),
          doubleText(count / 2 + 2),
        ]),
        explanation: '2.0 is a double, so count is converted to double first and the division keeps the fractional part.',
      },
    });
    m.let('half', 'double', raw(half), `One operand is a double, so count becomes a double too: ${count} / 2.0 = ${half}.`, {
      row: ['int (in count / 2.0)', 'double', half, 'no'],
    });
    m.print(`long: ${count}\n`, 'Console.WriteLine("long', 'The value is unchanged.');
    m.print(`double: ${count}, decimal: ${count}\n`, 'Console.WriteLine("double', 'All numeric variables show the same number.');
    m.print('Code of A: 65\n', 'Console.WriteLine("Code', 'code is an int, so a number is printed, not a letter.');
    m.print(`count / 2.0 = ${half}\n`, 'Console.WriteLine("count', 'The double result is printed.');
    m.end();
  },
};

const castModel: MemModel = {
  source: explicitCast,
  columns: ['Expression', 'Result', 'What happened'],
  tableTitle: 'Explicit conversions',
  build: (m, { number }) => {
    const small = toByte(number);
    const bits = [
      { label: `int ${number}`, bits: bitsOf(number, 32), dropped: 24 },
      { label: `byte ${small}`, bits: bitsOf(small, 8) },
    ];
    m.main();
    given(m, 'number', number);
    m.let('price', 'double', raw('99.99'), 'price has a fractional part.');
    m.let('rupees', 'int', 99, 'The cast (int) cuts off the fractional part. It does not round.', {
      row: ['(int)99.99', 99, 'fraction cut off'],
    });
    m.let(
      'rounded',
      'int',
      100,
      'Convert.ToInt32 rounds to the nearest whole number. A value exactly halfway goes to the even neighbour.',
      {
        row: ['Convert.ToInt32(99.99)', 100, 'rounded'],
        predict: {
          question: `The next statement is byte small = (byte)number; and number is ${number}. What is the value of small?`,
          ...numericOptions(small, [number, 255, 0, number % 100]),
          explanation:
            number <= 255
              ? `${number} fits in a byte, so the value does not change.`
              : `A byte keeps only the lowest 8 bits: ${number} - ${intDiv(number, 256)} × 256 = ${small}.`,
        },
      },
    );
    m.let(
      'small',
      'byte',
      small,
      number <= 255
        ? `${number} is inside the range 0 to 255, so nothing is lost.`
        : `${number} does not fit in a byte. Only the lowest 8 bits are kept, which gives ${small}. No exception is thrown by this cast.`,
      { row: [`(byte)${number}`, small, number <= 255 ? 'value fits' : 'upper bits lost'], bits },
    );
    m.let('letter', 'char', raw("'B'"), "66 is the character code of 'B', so the cast to char gives that letter.", {
      row: ['(char)66', "'B'", 'code to character'],
    });
    m.print('(int)99.99 = 99\n', 'Console.WriteLine("(int)', 'The cut-off value is printed.');
    m.print('Convert.ToInt32(99.99) = 100\n', 'Console.WriteLine("Convert', 'The rounded value is printed.');
    m.print(`(byte)${number} = ${small}\n`, 'Console.WriteLine("(byte)', 'Compare the number with the result of the cast.');
    m.print('(char)66 = B\n', 'Console.WriteLine("(char)', 'letter is a char, so a character is printed.');
    m.end();
  },
};

const divisionModel: MemModel = {
  source: division,
  columns: ['Expression', 'Type of the division', 'Result'],
  tableTitle: 'Integer and floating-point division',
  build: (m, { total, parts }) => {
    const whole = intDiv(total, parts);
    const left = intRem(total, parts);
    const right = doubleText(total / parts);
    m.main();
    given(m, 'total', total);
    given(m, 'parts', parts);
    m.let('whole', 'int', whole, `Both operands are int, so the result is an int: the fractional part is cut off.`, {
      row: ['total / parts', 'int / int', whole],
    });
    m.let('left', 'int', left, `% gives the remainder: ${total} = ${whole} × ${parts} + ${left}.`, {
      row: ['total % parts', 'int % int', left],
      predict: {
        question: 'The next statement is double wrong = total / parts; What is the value of wrong?',
        ...options(String(whole), [left ? right : doubleText(whole + 0.5), String(whole + 1), String(left), String(whole + 2)]),
        explanation: `The division is calculated with two int values first, giving ${whole}. Only the result is converted to double.`,
      },
    });
    m.let(
      'wrong',
      'double',
      raw(String(whole)),
      'The variable is a double, but the division was done with int values. The fraction was lost before the assignment.',
      {
        row: ['double wrong = total / parts', 'int / int', whole],
      },
    );
    m.let('right', 'double', raw(right), `The cast converts total to double BEFORE the division, so the fraction is kept.`, {
      row: ['(double)total / parts', 'double / int', right],
    });
    m.print(`int / int = ${whole}, remainder ${left}\n`, 'Console.WriteLine("int', 'Quotient and remainder of the integer division.');
    m.print(`double wrong = ${whole}\n`, 'Console.WriteLine("double', 'The value has no fraction, so no decimal point is printed.');
    m.print(
      `right is larger: ${TF(left > 0)}\n`,
      'Console.WriteLine("right',
      left > 0 ? 'The two results differ because the division leaves a remainder.' : 'There is no remainder, so both results are equal.',
    );
    m.end();
  },
};

const SAMPLES = ['75', 'abc', '', '3000000000', '7.5'];
/** int.Parse for the fixed sample texts of this scenario: digits only, checked against the int range. */
function parseInt32(text: string): { ok: true; value: number } | { ok: false; error: 'FormatException' | 'OverflowException' } {
  if (!/^-?\d+$/.test(text)) return { ok: false, error: 'FormatException' };
  return fitsInt(BigInt(text)) ? { ok: true, value: Number(text) } : { ok: false, error: 'OverflowException' };
}

const parseModel: MemModel = {
  source: parse,
  heapTitle: 'Text samples (teaching model)',
  columns: ['Call', 'Text', 'Result'],
  tableTitle: 'TryParse and Parse',
  build: (m, { choice }) => {
    const text = SAMPLES[choice];
    const p = parseInt32(text);
    m.main();
    m.let('choice', 'int', choice, `choice selects the text to convert: samples[${choice}].`);
    const samples = m.array('string', SAMPLES);
    m.let('samples', 'string[]', samples, 'Five texts a user might type. All of them are strings, even "75".');
    m.track(samples, 'choice');
    m.read(samples, choice);
    m.let('text', 'string', text, `text is "${text}". Arithmetic needs an int, so the text must be converted.`, {
      predict: {
        question: `What does int.TryParse(text, out marks) return for "${text}"?`,
        ...options(TF(p.ok), ['True', 'False', 'An exception is thrown']),
        explanation: p.ok
          ? 'The text consists of digits and the number fits in an int.'
          : `${p.error === 'OverflowException' ? `The number is larger than ${INT_MAX}` : 'The text is not a whole number'}. TryParse reports failure with False and throws no exception.`,
      },
    });
    m.put('marks', 'int', undefined);
    m.at('int marks;', 'marks is declared without a value. TryParse will always assign it.', { kind: 'declare' });
    m.assign('marks', p.ok ? p.value : 0);
    m.test(
      'int.TryParse(text, out marks)',
      `"${text}"`,
      p.ok,
      p.ok ? `TryParse returns True and stores ${p.value} in marks.` : 'TryParse returns False and stores 0 in marks.',
      { row: ['int.TryParse', `"${text}"`, p.ok ? `True, marks = ${p.value}` : 'False, marks = 0'] },
    );
    if (p.ok) m.print(`TryParse gave ${p.value}\n`, 'Console.WriteLine("TryParse gave', 'The converted number is printed.');
    else
      m.print('TryParse failed, marks = 0\n', 'Console.WriteLine("TryParse failed', 'A failed conversion can be handled with a simple if.');
    if (p.ok) {
      m.let('again', 'int', p.value, 'int.Parse also converts the text and returns the number directly.', {
        row: ['int.Parse', `"${text}"`, p.value],
      });
      m.print(`Parse gave ${p.value}\n`, 'Console.WriteLine("Parse gave', 'No exception was thrown.');
      m.drop('again');
    } else {
      const over = p.error === 'OverflowException';
      m.thrown(
        'int again = int.Parse(text)',
        p.error,
        over
          ? `The text is a whole number, but it is larger than ${INT_MAX}.`
          : 'The text is not a whole number, so Parse cannot return a result.',
        { row: ['int.Parse', `"${text}"`, p.error] },
      );
      m.caught(p.error, 'The matching catch block runs.');
      m.print(
        over ? 'Parse failed: outside the int range\n' : 'Parse failed: not a whole number\n',
        over ? 'Console.WriteLine("Parse failed: outside' : 'Console.WriteLine("Parse failed: not',
        'Use TryParse for user input, because wrong input is expected there.',
      );
    }
    m.end();
  },
};

const boxingModel: MemModel = {
  source: boxing,
  heapTitle: 'Boxed value (teaching model)',
  build: (m, { marks }) => {
    m.main();
    given(m, 'marks', marks);
    const box = m.box('int', marks);
    m.let(
      'box',
      'object',
      box,
      `An int is stored in an object variable. C# wraps a COPY of the value ${marks} in an object. This is called boxing.`,
      {
        predict: {
          question: 'The next statement is marks = marks + 5. Which value will the box contain after it?',
          ...numericOptions(marks, [marks + 5, 5, 0]),
          explanation: `The box received a copy of ${marks}. Changing the variable marks does not change the box.`,
        },
      },
    );
    m.to('marks', marks + 5, 'Only the variable changes. The box keeps its own copy.');
    m.mark(box, 0, 'read');
    m.let(
      'unboxed',
      'int',
      marks,
      'The cast (int) reads the value out of the box. This is called unboxing, and it needs an explicit cast.',
    );
    m.print(
      `marks = ${marks + 5}, unboxed = ${marks}\n`,
      'Console.WriteLine("marks',
      'The two values are different, because the box held a copy.',
    );
    m.print(
      'Type in the box: System.Int32\n',
      'Console.WriteLine("Type',
      'The box remembers the exact type of its value: int, whose .NET name is System.Int32.',
    );
    m.mark(box, 0, 'error');
    m.thrown(
      'long wide = (long)box',
      'InvalidCastException',
      'A box can only be unboxed to exactly the type it contains. It contains an int, so (long) fails, although an int variable could be converted to long.',
    );
    m.caught('InvalidCastException', 'The catch block handles the failed cast.');
    m.print(
      'The box holds an int, not a long\n',
      'Console.WriteLine("The box',
      'Correct would be (long)(int)box: unbox first, then convert.',
    );
    m.end();
  },
};

const nullableModel: MemModel = {
  source: nullable,
  columns: ['Expression', 'Result'],
  tableTitle: 'Working with int?',
  build: (m, { written }) => {
    const has = written === 1;
    const marks = has ? 64 : null;
    m.main();
    m.let('written', 'int', written, `You chose ${written}: the student ${has ? 'wrote' : 'did not write'} the test.`);
    m.let('marks', 'int?', null, 'int? can hold an int or null. null means "no value", which is different from 0 marks.');
    m.test('written == 1', `${written} == 1`, has, has ? 'The marks are entered.' : 'No marks are entered, so marks stays null.');
    if (has) m.to('marks', 64, 'marks now has a value.');
    m.print(`HasValue: ${TF(has)}\n`, 'Console.WriteLine("HasValue', 'HasValue tells whether there is a value.', {
      row: ['marks.HasValue', TF(has)],
    });
    m.let(
      'shown',
      'int',
      marks ?? 0,
      has ? '?? uses the value on its left, because marks is not null.' : '?? uses the value on its right, because marks is null.',
      {
        row: ['marks ?? 0', marks ?? 0],
      },
    );
    m.print(`Shown: ${marks ?? 0}\n`, 'Console.WriteLine("Shown', 'shown is a normal int and can never be null.', {
      predict: {
        question: 'The next statement is int? bonus = marks + 5; What is the value of bonus?',
        ...options(has ? '69' : 'null', ['69', 'null', '5', '0']),
        explanation: has ? '64 + 5 = 69.' : 'Arithmetic with null gives null: if marks is unknown, marks + 5 is unknown too.',
      },
    });
    m.let(
      'bonus',
      'int?',
      marks === null ? null : marks + 5,
      has ? 'marks has a value, so the addition gives 69.' : 'marks is null, so the result is null. No exception is thrown.',
      {
        row: ['marks + 5', has ? 69 : 'null'],
      },
    );
    m.print(`Bonus is null: ${TF(!has)}\n`, 'Console.WriteLine("Bonus', 'A nullable variable can be compared with null.');
    m.let(
      'finalMarks',
      'int',
      marks ?? 35,
      has ? 'marks has a value, so that value is returned.' : 'marks is null, so the default value 35 is returned.',
      {
        row: ['marks.GetValueOrDefault(35)', marks ?? 35],
      },
    );
    m.print(
      `Final: ${marks ?? 35}\n`,
      'Console.WriteLine("Final',
      'Reading marks.Value while marks is null would throw an InvalidOperationException.',
    );
    m.end();
  },
};

const overflowModel: MemModel = {
  source: overflow,
  columns: ['Calculation', 'Type', 'Result'],
  tableTitle: 'The same addition in three ways',
  build: (m, { add }) => {
    const sum = BigInt(INT_MAX) + BigInt(add);
    const wrapped = wrapInt(sum);
    const ok = fitsInt(sum);
    const bits = [
      { label: 'big', bits: bitsOf(INT_MAX, 32) },
      { label: `add = ${add}`, bits: bitsOf(add, 32) },
      { label: 'big + add', bits: bitsOf(wrapped, 32) },
    ];
    m.main();
    given(m, 'add', add);
    m.let('big', 'int', INT_MAX, `int.MaxValue is ${INT_MAX}, the largest int.`, {
      predict: {
        question: `What is the result of unchecked(big + add) when add is ${add}?`,
        ...options(String(wrapped), [sum.toString(), String(INT_MIN), String(INT_MAX), '0']),
        explanation: ok
          ? 'Adding 0 does not leave the int range.'
          : `The true sum ${sum} does not fit in 32 bits. The bits that remain are read as ${wrapped}.`,
      },
    });
    m.let(
      'wrapped',
      'int',
      wrapped,
      ok
        ? 'The sum fits in an int, so nothing special happens.'
        : 'The sum is too large for 32 bits. unchecked keeps the lowest 32 bits. The first bit is now 1, so the number is read as negative.',
      { row: ['unchecked(big + add)', 'int', wrapped], bits },
    );
    m.print(
      `unchecked: ${wrapped}\n`,
      'Console.WriteLine("unchecked',
      ok ? 'The correct sum is printed.' : 'The program continues with a wrong number and no warning.',
    );
    m.let('wide', 'long', sum, 'big is converted to long before the addition, so there is enough room for the true sum.', {
      row: ['(long)big + add', 'long', sum.toString()],
    });
    m.print(`long: ${sum}\n`, 'Console.WriteLine("long', 'A larger type is the usual solution when results may become large.');
    if (ok) {
      m.let('safe', 'int', wrapped, 'checked tests whether the result fits. It does, so no exception is thrown.', {
        row: ['checked(big + add)', 'int', wrapped],
        bits,
      });
      m.print(`checked: ${wrapped}\n`, 'Console.WriteLine("checked: " + safe', 'The result is printed.');
      m.drop('safe');
    } else {
      m.thrown(
        'int safe = checked(big + add)',
        'OverflowException',
        'checked tests whether the result fits in an int. It does not, so an exception is thrown instead of storing a wrong number.',
        {
          row: ['checked(big + add)', 'int', 'OverflowException'],
          bits,
        },
      );
      m.caught('OverflowException', 'The catch block handles the overflow.');
      m.print(
        'checked: OverflowException\n',
        'Console.WriteLine("checked: OverflowException',
        'The program knows that something went wrong.',
      );
    }
    m.end();
  },
};

const precisionModel: MemModel = {
  source: precision,
  columns: ['i', 'float', 'double', 'decimal'],
  tableTitle: 'Adding 0.1 again and again',
  build: (m, { times }) => {
    let single = 0;
    let binary = 0;
    let exact = dec('0');
    const tenth = dec('0.1');
    m.main();
    given(m, 'times', times);
    m.let('single', 'float', raw('0'), 'float has about 6 to 9 significant digits.');
    m.let('binary', 'double', raw('0'), 'double has about 15 to 17 significant digits.');
    let sum = 0;
    for (let i = 0; i < times; i++) sum += 0.1;
    const same = sum === times / 10;
    m.let('exact', 'decimal', raw('0'), 'decimal works with decimal digits, so 0.1 can be stored exactly.', {
      predict: {
        question: `After adding 0.1 ${times} time${times === 1 ? '' : 's'} to a double, is the result exactly equal to ${times} / 10.0?`,
        ...options(same ? 'Yes' : 'No', ['Yes', 'No']),
        explanation: same
          ? `For ${times} additions the rounding errors happen not to show. Try other values: the result is not always equal.`
          : '0.1 has no exact binary representation. Small rounding errors add up and become visible here.',
      },
    });
    m.setLoops([{ label: 'for loop', variable: 'i', n: 0 }]);
    m.forInit('i', 1, 'The loop adds 0.1 to each of the three variables.');
    for (let i = 1; ; i++) {
      const more = i <= times;
      if (more) m.setLoops([{ label: 'for loop', variable: 'i', n: i }]);
      m.test('i <= times', `${i} <= ${times}`, more, more ? 'Another 0.1 is added.' : 'The loop ends.');
      if (!more) break;
      single = Math.fround(single + Math.fround(0.1));
      m.to('single', raw(floatText(single)), '0.1f is the float nearest to 0.1. The sum is rounded to a float again.');
      binary += 0.1;
      m.to('binary', raw(doubleText(binary)), '0.1 is the double nearest to 0.1. The sum is rounded to a double again.');
      exact = decAdd(exact, tenth);
      m.to('exact', raw(decText(exact)), '0.1m is exactly 0.1, so the sum is exact.', {
        row: [i, floatText(single), doubleText(binary), decText(exact)],
      });
      m.forNext('i', i + 1);
    }
    m.drop('i');
    m.setLoops([]);
    m.let('expected', 'double', raw(doubleText(times / 10)), `${times} / 10.0 is calculated with a single division.`);
    m.print(
      `double: ${doubleText(binary)}, equal: ${TF(binary === times / 10)}\n`,
      'Console.WriteLine("double',
      'Comparing doubles with == is risky. Check whether the difference is very small instead.',
    );
    const target = dec(doubleText(times / 10));
    m.print(
      `decimal: ${decText(exact)}, equal: ${TF(decEquals(exact, target))}\n`,
      'Console.WriteLine("decimal',
      'decimal gives the result expected from school arithmetic. It is the right type for money.',
    );
    m.print(
      `float: ${floatText(single)}\n`,
      'Console.WriteLine("float',
      'float has the fewest digits, so its errors appear soonest in longer calculations.',
    );
    m.end();
  },
};

export const L02_SCENARIOS: Scenario[] = memScenarios('L02', L02_TEXT, specJson.scenarios as ScenarioSpec[], {
  'built-in-types': typesModel,
  'choose-type': chooseModel,
  implicit: implicitModel,
  'explicit-cast': castModel,
  division: divisionModel,
  parse: parseModel,
  boxing: boxingModel,
  nullable: nullableModel,
  overflow: overflowModel,
  precision: precisionModel,
});
export const l02Scenario = (slug: string): Scenario | undefined => L02_SCENARIOS.find((s) => s.slug === slug);
