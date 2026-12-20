/**
 * Lab L03 execution models: one per reference program in lab-sources/l03/programs/. The panels show
 * a conceptual teaching model of variables and objects, not CLR storage. Values, shared references
 * and output are compared with recordings of the real programs
 * (tests/unit/lab-memory-verification.test.ts).
 */
import specJson from '../../../lab-sources/l03/scenarios.json';
import constReadonly from '../../../lab-sources/l03/programs/const-readonly.cs?raw';
import declareAssign from '../../../lab-sources/l03/programs/declare-assign.cs?raw';
import methodLifetime from '../../../lab-sources/l03/programs/method-lifetime.cs?raw';
import mutateReassign from '../../../lab-sources/l03/programs/mutate-reassign.cs?raw';
import nullReference from '../../../lab-sources/l03/programs/null-reference.cs?raw';
import referenceCopy from '../../../lab-sources/l03/programs/reference-copy.cs?raw';
import scope from '../../../lab-sources/l03/programs/scope.cs?raw';
import valueCopy from '../../../lab-sources/l03/programs/value-copy.cs?raw';
import { memScenarios, raw, type MemModel, type MemTracer, type Ref } from '../exec/memory';
import { numericOptions, options } from '../exec/tracer';
import type { Scenario, ScenarioSpec } from '../exec/types';
import { L03_TEXT } from './meta';

const HEAP = 'Objects (conceptual teaching model)';
const given = (m: MemTracer, name: string, v: number) => m.let(name, 'int', v, `${name} starts with the value you chose: ${v}.`);
const student = (m: MemTracer): Ref =>
  m.object('Student', [
    ['Name', null],
    ['Marks', 0],
  ]);
const NEW = 'new Student() creates an object. Its fields start with default values: null for Name and 0 for Marks.';

const declareModel: MemModel = {
  source: declareAssign,
  build: (m, { bonus }) => {
    m.main();
    given(m, 'bonus', bonus);
    m.put('marks', 'int', undefined);
    m.at('int marks;', 'marks is declared but has no value yet. C# does not allow a local variable to be read before it is assigned.', {
      kind: 'declare',
    });
    m.to('marks', 60, 'The first assignment gives marks a value. This is its initialisation.');
    m.to(
      'marks',
      60 + bonus,
      `The right side is calculated first: 60 + ${bonus} = ${60 + bonus}. Then the result replaces the old value.`,
      {
        code: 'marks = marks + bonus',
      },
    );
    m.let('copy', 'int', 60 + bonus, 'The VALUE of marks is copied into copy. The two variables are not linked.', {
      predict: {
        question: 'The next statement is marks = 90. What will copy contain after it?',
        ...numericOptions(60 + bonus, [90, 60, bonus]),
        explanation: `copy received its own value, ${60 + bonus}. Assigning to marks later does not change it.`,
      },
    });
    m.to('marks', 90, 'Only marks changes.', { code: 'marks = 90' });
    m.let('name', 'string', 'Asha', 'A string variable is declared and initialised in one statement.');
    m.to('name', 'Ravi', 'name now refers to another string. The text "Asha" itself was not changed: strings are immutable.', {
      code: 'name = "Ravi"',
    });
    m.print(`marks = 90, copy = ${60 + bonus}\n`, 'Console.WriteLine("marks', 'The two variables have different values.');
    m.print('name = Ravi\n', 'Console.WriteLine("name', 'The last value assigned to name is printed.');
    m.end();
  },
};

const scopeModel: MemModel = {
  source: scope,
  columns: ['Pass', 'i', 'square', 'total'],
  build: (m, { limit }) => {
    m.main();
    given(m, 'limit', limit);
    let total = 0;
    m.let('total', 'int', 0, 'total is declared in the body of Main, so it can be used until Main ends.');
    m.setLoops([{ label: 'for loop', variable: 'i', n: 0 }]);
    m.forInit('i', 1, 'i is declared in the for statement. It exists only for this loop.', {
      predict: {
        question: 'Which of these variables can still be used in the last statement of Main?',
        ...options('total', ['i', 'square', 'message']),
        explanation:
          'i, square and message are declared inside a loop or a block, so they are out of scope after it. total is declared in Main itself.',
      },
    });
    for (let i = 1; ; i++) {
      const more = i <= limit;
      if (more) m.setLoops([{ label: 'for loop', variable: 'i', n: i }]);
      m.test('i <= limit', `${i} <= ${limit}`, more, more ? 'The loop body is entered.' : 'The loop ends, and i goes out of scope.');
      if (!more) break;
      m.let('square', 'int', i * i, 'square is declared inside the loop body. Each pass has its own square.');
      total += i * i;
      m.to('total', total, 'total belongs to the surrounding block, so the loop body may use it.', { row: [i, i, i * i, total] });
      m.drop('square');
      m.forNext('i', i + 1, `The body has ended, so square is out of scope. i++ makes i ${i + 1}.`);
    }
    m.drop('i');
    m.setLoops([]);
    const big = m.test(
      'total > 4',
      `${total} > 4`,
      total > 4,
      total > 4 ? 'The block of the if statement is entered.' : 'The block is skipped, so message is never created.',
    );
    if (big) {
      m.let('message', 'string', 'More than 4', 'message exists only inside this block.');
      m.print('More than 4\n', 'Console.WriteLine(message)', 'message is used before its block ends.');
      m.drop('message');
    }
    m.print(`total = ${total}\n`, 'Console.WriteLine("total', 'Only limit, total and args are in scope here.');
    m.end();
  },
};

const valueCopyModel: MemModel = {
  source: valueCopy,
  build: (m, { a }) => {
    const pt = (x: number, y: number) => raw(`Point{X=${x},Y=${y}}`);
    m.main();
    given(m, 'a', a);
    m.let('b', 'int', a, 'int is a value type: the value of a is copied into b.');
    m.to('b', a + 1, 'b changes. a keeps its value, because b is a separate copy.', { code: 'b = b + 1' });
    m.print(`a = ${a}, b = ${a + 1}\n`, 'Console.WriteLine("a =', 'The two variables are independent.');
    m.let('p', 'Point', pt(0, 0), 'Point is a struct, so it is a value type too. The variable p contains the two fields directly.');
    m.assign('p', pt(3, 0));
    m.at('p.X = 3', 'One field of p is changed.');
    m.assign('p', pt(3, 4));
    m.at('p.Y = 4', 'The other field of p is changed.');
    m.let('q', 'Point', pt(3, 4), 'The assignment copies the WHOLE struct, field by field. p and q are two separate values.', {
      predict: {
        question: 'The next statement is q.X = 99. What will p.X be after it?',
        ...numericOptions(3, [99, 4, 0]),
        explanation: 'q is a copy of p. Changing a field of the copy does not affect the original.',
      },
    });
    m.assign('q', pt(99, 4));
    m.at('q.X = 99', 'Only q changes. If Point were a class, p and q would refer to the same object and both would show 99.');
    m.print('p.X = 3, q.X = 99\n', 'Console.WriteLine("p.X', 'p.X is still 3.');
    m.end();
  },
};

const referenceCopyModel: MemModel = {
  source: referenceCopy,
  heapTitle: HEAP,
  build: (m, { newMarks }) => {
    m.main();
    given(m, 'newMarks', newMarks);
    const one = student(m);
    m.let('first', 'Student', one, `${NEW} first holds a REFERENCE to the object, drawn as an arrow.`);
    m.field(one, 'Name', 'Asha', 'first.Name');
    m.at('first.Name = "Asha"', 'The program follows the reference in first and changes a field of the object.');
    m.field(one, 'Marks', 60, 'first.Marks');
    m.at('first.Marks = 60', 'The second field is set.');
    m.let(
      'second',
      'Student',
      one,
      'Student is a class. The assignment copies the reference, not the object. There is still only ONE object.',
      {
        predict: {
          question: `The next statement is second.Marks = ${newMarks} (the value of newMarks). What will first.Marks be after it?`,
          ...numericOptions(newMarks, [60, 0, 60 + newMarks]),
          explanation: 'first and second refer to the same object, so a change made through second is visible through first.',
        },
      },
    );
    m.field(one, 'Marks', newMarks, 'second.Marks');
    m.at('second.Marks = newMarks', 'The shared object is changed. Look at the object: both names refer to it.');
    m.print(`first.Marks = ${newMarks}\n`, 'Console.WriteLine("first', 'The change is visible through first as well.');
    m.print('Same object: True\n', 'Console.WriteLine("Same', 'For this class, == compares the references. Both refer to the same object.');
    const two = student(m);
    m.assign('second', two);
    m.at('second = new Student()', 'A second object is created, and second now refers to it. first is not affected.');
    m.field(two, 'Name', 'Asha', 'second.Name');
    m.at('second.Name = "Asha"', 'The new object receives the same name.', { nth: 1 });
    m.field(two, 'Marks', newMarks, 'second.Marks');
    m.at('second.Marks = newMarks', 'The new object receives the same marks.', { nth: 2 });
    m.print(
      'Same object: False\n',
      'Console.WriteLine("Same',
      'The fields are equal, but these are two different objects, so == gives False.',
      { nth: 2 },
    );
    m.end();
  },
};

const mutateModel: MemModel = {
  source: mutateReassign,
  heapTitle: HEAP,
  build: (m, { bonus }) => {
    m.main();
    given(m, 'bonus', bonus);
    const one = student(m);
    m.let('asha', 'Student', one, NEW);
    m.field(one, 'Name', 'Asha', 'asha.Name');
    m.at('asha.Name = "Asha"', 'The object receives its name.');
    m.field(one, 'Marks', 60, 'asha.Marks');
    m.at('asha.Marks = 60', 'The object receives its marks.');
    m.at('Update(asha, bonus)', 'Main calls Update. The reference in asha and the value of bonus are copied into the parameters.', {
      kind: 'call',
      title: 'Call Update(asha, bonus)',
      rec: false,
      phase: 'calling',
    });
    m.call('Update', `Update(object 1, ${bonus})`, [
      { name: 's', type: 'Student', value: one },
      { name: 'extra', type: 'int', value: bonus },
    ]);
    m.at('static void Update', 's is a new variable, but it refers to the SAME object as asha.', {
      kind: 'enter',
      title: 'Enter Update',
      rec: 'E',
    });
    m.field(one, 'Marks', 60 + bonus, 's.Marks');
    m.at('s.Marks = s.Marks + extra', `The shared object is changed (mutated): 60 + ${bonus} = ${60 + bonus}. Main will see this change.`, {
      predict: {
        question: 'The next statement is s = new Student(). What will asha refer to in Main after it?',
        ...options('The old object, Asha', ['The old object, Asha', 'The new object', 'null']),
        explanation: 's is a copy of the reference. Assigning a new reference to s does not change the variable asha in Main.',
      },
    });
    const two = student(m);
    m.assign('s', two);
    m.at('s = new Student()', 's is REASSIGNED: it now refers to a new object. asha still refers to the first object.');
    m.field(two, 'Name', 'Nobody', 's.Name');
    m.at('s.Name = "Nobody"', 'This changes the new object, not the one that belongs to Main.');
    m.print('Inside: Nobody\n', 'Console.WriteLine("Inside', 'Inside the method, s refers to the new object.');
    m.ret(
      undefined,
      undefined,
      'Update ends. Its variables s and extra no longer exist. No variable refers to the second object any more.',
    );
    m.at('Update(asha, bonus)', 'Control returns to Main. The marks were changed, but asha still refers to the same object.', {
      kind: 'resume',
      title: 'Back in Main',
      phase: 'returning',
    });
    m.print(
      `Asha: ${60 + bonus}\n`,
      'Console.WriteLine(asha.Name',
      'Changing the object was visible to the caller; replacing the reference was not.',
    );
    m.end();
  },
};

const constModel: MemModel = {
  source: constReadonly,
  heapTitle: HEAP,
  build: (m, { booked }) => {
    m.main();
    const course = (code: string) =>
      m.object('Course', [
        ['Code', code],
        ['Seats', 0],
      ]);
    m.put('MaxSeats', 'int', 60, 'const');
    m.at(
      'const int MaxSeats = 60',
      'A constant gets its value when the program is compiled and can never be changed. MaxSeats = 70; would not compile.',
      { kind: 'declare' },
    );
    given(m, 'booked', booked);
    const one = course('403');
    m.let(
      'course',
      'Course',
      one,
      'The constructor sets the readonly field Code. After the constructor has ended, Code cannot be assigned again.',
    );
    m.field(one, 'Seats', 60 - booked, 'course.Seats');
    m.at('course.Seats = MaxSeats - booked', `Seats is an ordinary field, so it can be set from outside: 60 - ${booked} = ${60 - booked}.`);
    m.print(`403: ${60 - booked} seats left\n`, 'Console.WriteLine(course.Code + ":', 'Both fields are read through the reference.');
    m.field(one, 'Seats', 59 - booked, 'course.Seats');
    m.at('course.Seats = course.Seats - 1', 'Seats changes again. The readonly field Code of the same object stays as it is.');
    m.print(`After one more booking: ${59 - booked}\n`, 'Console.WriteLine("After', 'The new number of seats is printed.', {
      predict: {
        question: 'Code is readonly. Will the next statement, course = new Course("402"), compile?',
        ...options('Yes', ['Yes', 'No']),
        explanation:
          'readonly protects the FIELD Code of each object. The variable course is an ordinary variable and may refer to another object.',
      },
    });
    const two = course('402');
    m.assign('course', two);
    m.at(
      'course = new Course("402")',
      'The variable now refers to a new object with another Code. The Code of the first object was not changed.',
    );
    m.print('Now: 402\n', 'Console.WriteLine("Now', 'The Code of the new object is printed.');
    m.end();
  },
};

const nullModel: MemModel = {
  source: nullReference,
  heapTitle: HEAP,
  build: (m, { create }) => {
    const made = create === 1;
    m.main();
    m.let('create', 'int', create, made ? 'You chose to create an object.' : 'You chose not to create an object.');
    m.let('student', 'Student', null, 'null means that the variable refers to no object at all.');
    m.test('create == 1', `${create} == 1`, made, made ? 'An object will be created.' : 'No object is created, so student stays null.', {
      predict: {
        question: 'Later the program prints student.Name inside a try block. What happens there?',
        ...options(made ? 'Asha is printed' : 'NullReferenceException', [
          'Asha is printed',
          'NullReferenceException',
          'An empty name is printed',
        ]),
        explanation: made
          ? 'student refers to an object, so its Name can be read.'
          : 'student is null. There is no object whose Name could be read, so an exception is thrown.',
      },
    });
    if (made) {
      const s = student(m);
      m.assign('student', s);
      m.at('student = new Student()', NEW);
      m.field(s, 'Name', 'Asha', 'student.Name');
      m.at('student.Name = "Asha"', 'The object receives a name.');
      m.field(s, 'Marks', 60, 'student.Marks');
      m.at('student.Marks = 60', 'The object receives marks.');
    }
    m.print(
      `student is null: ${made ? 'False' : 'True'}\n`,
      'Console.WriteLine("student is null',
      'Comparing a reference with null is always allowed.',
    );
    if (made) m.print('Name: Asha\n', 'Console.WriteLine("Name: "', 'The reference leads to an object, so Name can be read.');
    else {
      m.thrown(
        'Console.WriteLine("Name: "',
        'NullReferenceException',
        'The program tries to follow a reference that leads nowhere. Nothing is printed by this statement.',
      );
      m.caught(
        'NullReferenceException',
        'The catch block handles the exception. In real programs, test for null instead of catching this exception.',
      );
      m.print('There is no object to read from\n', 'Console.WriteLine("There', 'The message of the catch block is printed.');
    }
    const safe = made ? 'Asha' : 'unknown';
    m.let(
      'safe',
      'string',
      safe,
      made
        ? '?. reads Name because student is not null. ?? is not needed here.'
        : '?. gives null instead of an exception, and ?? replaces that null with "unknown".',
    );
    m.print(`Safe name: ${safe}\n`, 'Console.WriteLine("Safe', 'This statement works in both cases.');
    m.end();
  },
};

const lifetimeModel: MemModel = {
  source: methodLifetime,
  heapTitle: HEAP,
  build: (m, { marks }) => {
    m.main();
    given(m, 'marks', marks);
    m.at('Student kept = Create(marks)', 'Main calls Create. kept will receive the result when the method returns.', {
      kind: 'call',
      title: 'Call Create(marks)',
      rec: false,
      phase: 'calling',
    });
    m.call('Create', `Create(${marks})`, [{ name: 'marks', type: 'int', value: marks }]);
    m.at('static Student Create', 'The parameter marks is a new variable of Create. It only has the same name as the variable in Main.', {
      kind: 'enter',
      title: 'Enter Create',
      rec: 'E',
    });
    const draft = student(m);
    m.let('draft', 'Student', draft, 'draft is a local variable of Create. It refers to a new object.');
    m.field(draft, 'Name', 'Draft', 'draft.Name');
    m.at('draft.Name = "Draft"', 'The first object receives a name.');
    const result = student(m);
    m.let('result', 'Student', result, 'A second object is created.');
    m.field(result, 'Name', 'Asha', 'result.Name');
    m.at('result.Name = "Asha"', 'The second object receives a name.');
    m.field(result, 'Marks', marks, 'result.Marks');
    m.at('result.Marks = marks', 'The parameter value is copied into the object.', {
      predict: {
        question: 'Which object can Main still use after Create has returned?',
        ...options('The object named Asha', ['The object named Asha', 'The object named Draft', 'Both objects', 'Neither object']),
        explanation:
          'Only the reference in result is returned. The local variables disappear, so nothing refers to the Draft object any more.',
      },
    });
    m.ret(
      'return result',
      result,
      'The reference to the second object is returned. The local variables draft, result and marks of Create end here.',
    );
    m.put('kept', 'Student', result);
    m.at(
      'Student kept = Create(marks)',
      'kept refers to the returned object, which outlives the method that created it. The Draft object can no longer be reached.',
      {
        kind: 'resume',
        title: 'Back in Main: kept = result',
        phase: 'returning',
      },
    );
    m.print(`Asha: ${marks}\n`, 'Console.WriteLine(kept.Name', 'The fields of the object are read through kept.');
    m.assign('kept', null);
    m.at(
      'kept = null',
      'Now no variable refers to the object. The garbage collector MAY reclaim unreachable objects later; the program does not decide when.',
    );
    m.print('kept is null: True\n', 'Console.WriteLine("kept is', 'kept refers to no object.');
    m.end();
  },
};

export const L03_SCENARIOS: Scenario[] = memScenarios('L03', L03_TEXT, specJson.scenarios as ScenarioSpec[], {
  'declare-assign': declareModel,
  scope: scopeModel,
  'value-copy': valueCopyModel,
  'reference-copy': referenceCopyModel,
  'mutate-reassign': mutateModel,
  'const-readonly': constModel,
  'null-reference': nullModel,
  'method-lifetime': lifetimeModel,
});
export const l03Scenario = (slug: string): Scenario | undefined => L03_SCENARIOS.find((s) => s.slug === slug);
