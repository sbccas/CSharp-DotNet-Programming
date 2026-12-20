/**
 * Lab L06 execution models. Each `build` runs a TypeScript model of one reference program
 * (lab-sources/l06/programs/) and records every step with the Tracer. The models are checked
 * against real runs of the same programs (tests/unit/lab-exec-verification.test.ts).
 */
import specJson from '../../../lab-sources/l06/scenarios.json';
import basicCall from '../../../lab-sources/l06/programs/basic-call.cs?raw';
import nestedCalls from '../../../lab-sources/l06/programs/nested-calls.cs?raw';
import parameters from '../../../lab-sources/l06/programs/parameters.cs?raw';
import passByValue from '../../../lab-sources/l06/programs/pass-by-value.cs?raw';
import recursion from '../../../lab-sources/l06/programs/recursion.cs?raw';
import refOut from '../../../lab-sources/l06/programs/ref-out.cs?raw';
import { numericOptions, options, Tracer } from '../exec/tracer';
import type { Inputs, Scenario, ScenarioSpec } from '../exec/types';
import { L06_TEXT } from './meta';

const SPECS = specJson.scenarios as ScenarioSpec[];
const SOURCES: Record<string, string> = {
  'basic-call': basicCall,
  parameters,
  'pass-by-value': passByValue,
  'ref-out': refOut,
  'nested-calls': nestedCalls,
  recursion,
};
const COLUMNS = ['Event', 'Method', 'Details'];

type Build = (t: Tracer, v: Inputs) => void;

/** Program start: Main gets the first frame. */
function start(t: Tracer) {
  t.enter('Main', 'Main(args)');
  t.step('Program starts', {
    kind: 'start',
    line: t.line('static void Main'),
    explanation: 'The program starts at Main. A frame for Main is placed on the call stack to hold its local variables.',
  });
}

function end(t: Tracer) {
  t.endEvent();
  t.step('Program ends', {
    kind: 'end',
    line: t.closing('static void Main'),
    explanation: 'Main reaches its closing brace. Its frame is removed and the program ends.',
    done: true,
  });
}

const BUILDERS: Record<string, Build> = {
  'basic-call': (t, v) => {
    const side = v.side;
    start(t);
    t.declare('side', 'int', side);
    t.step('Declare side', {
      kind: 'declare',
      line: t.line('int side ='),
      explanation: `side is created in Main's frame with the value ${side}.`,
    });
    const callLine = t.line('int area = Square(side)');
    const sq = side * side;
    t.step('Call Square(side)', {
      kind: 'call',
      line: callLine,
      explanation: `To give area a value, Main must first call Square. The argument side is evaluated: ${side}.`,
      predict: {
        question: `Square is called with ${side}. What value will it return?`,
        ...numericOptions(sq, [side * 2, side, side + side + 1]),
        explanation: `Square returns number * number = ${side} * ${side} = ${sq}.`,
      },
    });
    t.enter('Square', `Square(${side})`, [{ name: 'number', type: 'int', value: side }]);
    t.row(['Call', `Square(${side})`, `number = ${side}`]);
    t.step('Enter Square', {
      kind: 'enter',
      line: t.line('static int Square'),
      explanation: `A new frame for Square is placed on top of Main's frame. The parameter number receives a copy of the argument: ${side}. Main waits at line ${callLine}.`,
    });
    t.declare('result', 'int', sq);
    t.step('Compute result', {
      kind: 'assign',
      line: t.line('int result ='),
      explanation: `number * number = ${side} * ${side} = ${sq}, stored in result.`,
    });
    t.row(['Return', 'Square', String(sq)]);
    t.step('Return result', {
      kind: 'return',
      line: t.line('return result;'),
      returning: String(sq),
      explanation: `return result sends ${sq} back to the caller. Square's frame (number and result) will be removed.`,
    });
    t.leave(sq);
    t.declare('area', 'int', sq);
    t.step('Back in Main', {
      kind: 'resume',
      line: callLine,
      explanation: `Control returns to Main at the line that made the call. The returned value ${sq} is stored in area.`,
    });
    t.out(`Area = ${sq}\n`);
    t.step('Print the area', {
      kind: 'output',
      line: t.line('Console.WriteLine'),
      explanation: `"Area = " + area joins the text and the number: Area = ${sq}.`,
    });
    end(t);
  },

  parameters: (t, v) => {
    const qty = v.qty;
    const amount = qty * 40 - 10;
    start(t);
    t.declare('qty', 'int', qty);
    t.step('Declare qty', {
      kind: 'declare',
      line: t.line('int qty ='),
      explanation: `qty is created in Main's frame with the value ${qty}.`,
    });
    const callLine = t.line('int bill = BillAmount');
    t.step('Call BillAmount(qty, 40, 10)', {
      kind: 'call',
      line: callLine,
      explanation: `The three arguments are evaluated from left to right: qty is ${qty}, then the literals 40 and 10.`,
      predict: {
        question: 'Which parameter of BillAmount receives the value 40?',
        ...options('price', ['quantity', 'discount']),
        explanation: 'Arguments are matched to parameters by position: the second argument (40) goes to the second parameter, price.',
      },
    });
    t.enter('BillAmount', `BillAmount(${qty}, 40, 10)`, [
      { name: 'quantity', type: 'int', value: qty },
      { name: 'price', type: 'int', value: 40 },
      { name: 'discount', type: 'int', value: 10 },
    ]);
    t.row(['Call', `BillAmount(${qty}, 40, 10)`, `quantity = ${qty}, price = 40, discount = 10`]);
    t.step('Enter BillAmount', {
      kind: 'enter',
      line: t.line('static int BillAmount'),
      explanation: `A frame for BillAmount is created. By position: quantity = ${qty}, price = 40, discount = 10.`,
    });
    t.declare('amount', 'int', amount);
    t.step('Compute amount', {
      kind: 'assign',
      line: t.line('int amount ='),
      explanation: `Multiplication comes before subtraction: ${qty} * 40 = ${qty * 40}, then ${qty * 40} - 10 = ${amount}.`,
    });
    t.row(['Return', 'BillAmount', String(amount)]);
    t.step('Return amount', {
      kind: 'return',
      line: t.line('return amount;'),
      returning: String(amount),
      explanation: `${amount} is returned to Main.`,
    });
    t.leave(amount);
    t.declare('bill', 'int', amount);
    t.step('Back in Main', {
      kind: 'resume',
      line: callLine,
      explanation: `BillAmount's frame is removed. The returned value ${amount} is stored in bill.`,
    });
    t.out(`Quantity: ${qty}\n`);
    t.step('Print the quantity', {
      kind: 'output',
      line: t.line('"Quantity: "'),
      explanation: `qty was not changed by the call: Quantity: ${qty}.`,
    });
    t.out(`Bill: ${amount}\n`);
    t.step('Print the bill', { kind: 'output', line: t.line('"Bill: "'), explanation: `Bill: ${amount}.` });
    end(t);
  },

  'pass-by-value': (t, v) => {
    const score = v.score;
    start(t);
    t.declare('score', 'int', score);
    t.step('Declare score', {
      kind: 'declare',
      line: t.line('int score ='),
      explanation: `score is created in Main's frame with the value ${score}.`,
    });
    const callLine = t.line('AddBonus(score);');
    t.step('Call AddBonus(score)', {
      kind: 'call',
      line: callLine,
      explanation: `Main calls AddBonus. The value of score (${score}) is copied.`,
    });
    t.enter('AddBonus', `AddBonus(${score})`, [{ name: 'marks', type: 'int', value: score }]);
    t.row(['Call', `AddBonus(${score})`, `marks = ${score} (a copy)`]);
    t.step('Enter AddBonus', {
      kind: 'enter',
      line: t.line('static void AddBonus'),
      explanation: `marks is a value parameter: a separate variable holding a copy of score's value (${score}).`,
    });
    t.set('marks', score + 5);
    t.step('Change marks', {
      kind: 'assign',
      line: t.line('marks = marks + 5;'),
      explanation: `marks becomes ${score} + 5 = ${score + 5}. Only the copy changes; score in Main is still ${score}.`,
    });
    t.out(`Inside AddBonus: ${score + 5}\n`);
    t.step('Print inside AddBonus', {
      kind: 'output',
      line: t.line('"Inside AddBonus: "'),
      explanation: `The method prints its own marks: ${score + 5}.`,
    });
    t.row(['Return', 'AddBonus', 'void (no value)']);
    t.step('End of AddBonus', {
      kind: 'return',
      line: t.closing('static void AddBonus'),
      explanation:
        'AddBonus is void, so it returns no value. Reaching the closing brace returns to Main and removes the frame, with marks in it.',
    });
    t.leave();
    t.step('Back in Main', {
      kind: 'resume',
      line: callLine,
      explanation: `Main continues after the call. Its variable score was never changed.`,
      predict: {
        question: 'What will the next line print?',
        ...options(`After the call: ${score}`, [`After the call: ${score + 5}`]),
        explanation: `AddBonus changed only its copy, so score is still ${score}.`,
      },
    });
    t.out(`After the call: ${score}\n`);
    t.step('Print score', {
      kind: 'output',
      line: t.line('"After the call: "'),
      explanation: `score is still ${score}: pass by value protected it.`,
    });
    end(t);
  },

  'ref-out': (t, v) => {
    const { total, groups } = v;
    const score = 60;
    start(t);
    t.declare('score', 'int', score);
    t.step('Declare score', { kind: 'declare', line: t.line('int score ='), explanation: `score is created with the value ${score}.` });
    const refCall = t.line('AddBonus(ref score);');
    t.step('Call AddBonus(ref score)', {
      kind: 'call',
      line: refCall,
      explanation: 'With ref, Main passes a reference to its variable score, not a copy. score must already have a value.',
    });
    t.enter('AddBonus', 'AddBonus(ref score)', [{ name: 'marks', type: 'int', kind: 'ref', refTo: 'score' }]);
    t.row(['Call', 'AddBonus(ref score)', 'marks refers to score in Main']);
    t.step('Enter AddBonus', {
      kind: 'enter',
      line: t.line('static void AddBonus'),
      explanation: `marks is another name for score in Main. Reading marks gives ${score}.`,
    });
    t.set('marks', score + 5);
    t.step('Change marks (and score)', {
      kind: 'assign',
      line: t.line('marks = marks + 5;'),
      explanation: `Assigning to marks assigns to score in Main: it becomes ${score + 5}.`,
    });
    t.row(['Return', 'AddBonus', 'void (no value)']);
    t.step('End of AddBonus', {
      kind: 'return',
      line: t.closing('static void AddBonus'),
      explanation: 'AddBonus ends. Its frame is removed, but the change it made to score remains.',
    });
    t.leave();
    t.step('Back in Main', { kind: 'resume', line: refCall, explanation: `Main continues. score is now ${score + 5}.` });
    t.out(`Score: ${score + 5}\n`);
    t.step('Print score', { kind: 'output', line: t.line('"Score: "'), explanation: `Score: ${score + 5}.` });
    t.declare('total', 'int', total);
    t.step('Declare total', { kind: 'declare', line: t.line('int total ='), explanation: `total = ${total}.` });
    t.declare('groups', 'int', groups);
    t.step('Declare groups', { kind: 'declare', line: t.line('int groups ='), explanation: `groups = ${groups}.` });
    t.declare('q', 'int');
    t.step('Declare q', {
      kind: 'declare',
      line: t.line('int q;'),
      explanation: 'q is declared without a value. It can still be passed as an out argument.',
    });
    t.declare('r', 'int');
    t.step('Declare r', { kind: 'declare', line: t.line('int r;'), explanation: 'r is declared without a value as well.' });
    const outCall = t.line('Divide(total, groups, out q, out r);');
    const quotient = Math.trunc(total / groups);
    const remainder = total % groups;
    t.step('Call Divide(total, groups, out q, out r)', {
      kind: 'call',
      line: outCall,
      explanation: `total (${total}) and groups (${groups}) are copied into a and b. quotient and remainder will refer to q and r.`,
      predict: {
        question: `After Divide(${total}, ${groups}, out q, out r), what will r hold?`,
        ...numericOptions(remainder, [quotient, groups - remainder, total - remainder]),
        explanation: `r receives the remainder: ${total} % ${groups} = ${remainder}.`,
      },
    });
    t.enter('Divide', 'Divide(total, groups, out q, out r)', [
      { name: 'a', type: 'int', value: total },
      { name: 'b', type: 'int', value: groups },
      { name: 'quotient', type: 'int', kind: 'out', refTo: 'q' },
      { name: 'remainder', type: 'int', kind: 'out', refTo: 'r' },
    ]);
    t.row(['Call', `Divide(${total}, ${groups}, out q, out r)`, `a = ${total}, b = ${groups}; quotient → q, remainder → r`]);
    t.step('Enter Divide', {
      kind: 'enter',
      line: t.line('static void Divide'),
      explanation:
        'a and b are copies. quotient and remainder are out parameters: they refer to q and r and must be assigned before Divide returns.',
    });
    t.set('quotient', quotient);
    t.step('Assign quotient', {
      kind: 'assign',
      line: t.line('quotient = a / b;'),
      explanation: `Integer division: ${total} / ${groups} = ${quotient} (the fraction is discarded). q in Main now holds ${quotient}.`,
    });
    t.set('remainder', remainder);
    t.step('Assign remainder', {
      kind: 'assign',
      line: t.line('remainder = a % b;'),
      explanation: `${total} % ${groups} = ${remainder}. r in Main now holds ${remainder}.`,
    });
    t.row(['Return', 'Divide', `void; q = ${quotient}, r = ${remainder}`]);
    t.step('End of Divide', {
      kind: 'return',
      line: t.closing('static void Divide'),
      explanation: 'Both out parameters have values, so Divide may return.',
    });
    t.leave();
    t.step('Back in Main', { kind: 'resume', line: outCall, explanation: `Main continues with q = ${quotient} and r = ${remainder}.` });
    t.out(`${total} / ${groups} = ${quotient} remainder ${remainder}\n`);
    t.step('Print the result', {
      kind: 'output',
      line: t.line('" remainder "'),
      explanation: `${total} / ${groups} = ${quotient} remainder ${remainder}.`,
    });
    end(t);
  },

  'nested-calls': (t, v) => {
    const { a, b } = v;
    start(t);
    t.declare('a', 'int', a);
    t.step('Declare a', { kind: 'declare', line: t.line('int a ='), explanation: `a = ${a} in Main.` });
    t.declare('b', 'int', b);
    t.step('Declare b', { kind: 'declare', line: t.line('int b ='), explanation: `b = ${b} in Main.` });
    const mainCall = t.line('int answer = SumOfSquares');
    t.step('Call SumOfSquares(a, b)', {
      kind: 'call',
      line: mainCall,
      explanation: `Main calls SumOfSquares with the values ${a} and ${b}.`,
    });
    t.enter('SumOfSquares', `SumOfSquares(${a}, ${b})`, [
      { name: 'a', type: 'int', value: a },
      { name: 'b', type: 'int', value: b },
    ]);
    t.row(['Call', `SumOfSquares(${a}, ${b})`, `a = ${a}, b = ${b}`]);
    t.step('Enter SumOfSquares', {
      kind: 'enter',
      line: t.line('static int SumOfSquares'),
      explanation: 'SumOfSquares gets its own frame. Its a and b are new variables that only happen to have the same names as Main’s.',
    });
    const square = (x: number, varName: 'first' | 'second', marker: string, which: string) => {
      const line = t.line(marker);
      t.step(`Call Square(${which})`, {
        kind: 'call',
        line,
        explanation: `SumOfSquares calls Square(${which}) with ${x}. SumOfSquares waits here.`,
        ...(varName === 'second'
          ? {
              predict: {
                question: 'While Square(b) runs, how many frames are on the call stack?',
                ...options('3', ['1', '2', '4']),
                explanation: 'Main waits for SumOfSquares, SumOfSquares waits for Square: three frames.',
              },
            }
          : {}),
      });
      t.enter('Square', `Square(${x})`, [{ name: 'x', type: 'int', value: x }]);
      t.row(['Call', `Square(${x})`, `x = ${x}`]);
      t.step('Enter Square', {
        kind: 'enter',
        line: t.line('static int Square'),
        explanation: `A third frame, for Square, is on top. x = ${x}.`,
      });
      t.row(['Return', 'Square', String(x * x)]);
      t.step('Return x * x', {
        kind: 'return',
        line: t.line('return x * x;'),
        returning: String(x * x),
        explanation: `${x} * ${x} = ${x * x} is returned to SumOfSquares.`,
      });
      t.leave(x * x);
      t.declare(varName, 'int', x * x);
      t.step(`Back in SumOfSquares`, { kind: 'resume', line, explanation: `Square's frame is removed. ${varName} = ${x * x}.` });
    };
    square(a, 'first', 'int first = Square(a);', 'a');
    square(b, 'second', 'int second = Square(b);', 'b');
    const sum = a * a + b * b;
    t.row(['Return', 'SumOfSquares', `${a * a} + ${b * b} = ${sum}`]);
    t.step('Return first + second', {
      kind: 'return',
      line: t.line('return first + second;'),
      returning: String(sum),
      explanation: `${a * a} + ${b * b} = ${sum} is returned to Main.`,
    });
    t.leave(sum);
    t.declare('answer', 'int', sum);
    t.step('Back in Main', { kind: 'resume', line: mainCall, explanation: `Only Main's frame is left. answer = ${sum}.` });
    t.out(`Sum of squares = ${sum}\n`);
    t.step('Print the answer', { kind: 'output', line: t.line('Console.WriteLine'), explanation: `Sum of squares = ${sum}.` });
    end(t);
  },

  recursion: (t, v) => {
    const n0 = v.n;
    start(t);
    t.declare('n', 'int', n0);
    t.step('Declare n', { kind: 'declare', line: t.line('int n ='), explanation: `n = ${n0} in Main.` });
    const mainCall = t.line('int result = Factorial(n);');
    const recLine = t.line('return n * Factorial(n - 1);');
    const depth = Math.max(n0, 1);
    t.step('Call Factorial(n)', {
      kind: 'call',
      line: mainCall,
      phase: 'calling',
      explanation: `Main calls Factorial(${n0}).`,
      predict: {
        question: `How many Factorial frames will be on the call stack at the deepest point?`,
        ...numericOptions(depth, [n0 + 1, n0 - 1, 1]),
        explanation:
          n0 <= 1
            ? `Factorial(${n0}) reaches the base case at once, so there is only 1 Factorial frame.`
            : `Factorial(${n0}) down to Factorial(1): ${depth} frames, one for each value of n.`,
      },
    });
    const fact = (n: number): number => {
      t.enter('Factorial', `Factorial(${n})`, [{ name: 'n', type: 'int', value: n }]);
      t.row(['Call', `Factorial(${n})`, `n = ${n}`]);
      t.step(`Enter Factorial(${n})`, {
        kind: 'enter',
        line: t.line('static int Factorial'),
        phase: 'calling',
        explanation: `A new frame for Factorial(${n}) is pushed. Every call has its own n, here ${n}.`,
      });
      const base = n <= 1;
      const condition = t.condition('n <= 1', `${n} <= 1`, base);
      t.step(`Test the base case (n = ${n})`, {
        kind: 'condition',
        line: t.line('if (n <= 1)'),
        phase: 'calling',
        condition,
        explanation: base
          ? `${n} <= 1 is true: this is the base case. No further call is needed.`
          : `${n} <= 1 is false, so Factorial must call itself with n - 1 = ${n - 1}.`,
      });
      if (base) {
        t.row(['Return', `Factorial(${n})`, '1 (base case)']);
        t.step(`Factorial(${n}) returns 1`, {
          kind: 'return',
          line: t.line('return 1;'),
          phase: 'returning',
          returning: '1',
          explanation: 'The base case returns 1. Now the waiting calls can finish, from the top of the stack downwards.',
        });
        t.leave(1);
        return 1;
      }
      t.step(`Call Factorial(${n - 1})`, {
        kind: 'call',
        line: recLine,
        phase: 'calling',
        explanation: `To compute n * Factorial(n - 1), Factorial(${n}) must wait for Factorial(${n - 1}).`,
      });
      const sub = fact(n - 1);
      const r = n * sub;
      t.row(['Return', `Factorial(${n})`, `${n} × ${sub} = ${r}`]);
      t.step(`Factorial(${n}) returns ${r}`, {
        kind: 'return',
        line: recLine,
        phase: 'returning',
        returning: String(r),
        explanation: `Back in Factorial(${n}): Factorial(${n - 1}) returned ${sub}, so n * ${sub} = ${n} * ${sub} = ${r} is returned.`,
      });
      t.leave(r);
      return r;
    };
    const result = fact(n0);
    t.declare('result', 'int', result);
    t.step('Back in Main', {
      kind: 'resume',
      line: mainCall,
      phase: 'returning',
      explanation: `All Factorial frames are gone. result = ${result}.`,
    });
    t.out(`${n0}! = ${result}\n`);
    t.step('Print the result', { kind: 'output', line: t.line('Console.WriteLine'), explanation: `${n0}! = ${result}.` });
    end(t);
  },
};

function makeScenario(slug: string): Scenario {
  const spec = SPECS.find((s) => s.slug === slug);
  const text = L06_TEXT.find((s) => s.slug === slug);
  const source = SOURCES[slug];
  const build = BUILDERS[slug];
  if (!spec || !text || !source || !build) throw new Error(`Incomplete L06 scenario ${slug}`);
  return {
    ...text,
    spec,
    source,
    columns: COLUMNS,
    tableTitle: 'Call history',
    build: (inputs: Inputs) => {
      const t = new Tracer(source);
      build(t, inputs);
      return t.finish();
    },
  };
}

export const L06_SCENARIOS: Scenario[] = L06_TEXT.map((s) => makeScenario(s.slug));
export const l06Scenario = (slug: string): Scenario | undefined => L06_SCENARIOS.find((s) => s.slug === slug);
