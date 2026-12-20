/**
 * Lab L03 Variable and Memory Visualizer: identity, scenarios and teaching text. Imported by the
 * Astro pages; the execution models are in scenarios.ts (loaded only by the L03 island).
 * Every memory representation in this lab is a conceptual teaching model (observation P-23).
 */
import type { ScenarioText } from '../exec/types';

export const LAB_ID = 'L03';
export const LAB_TITLE = 'Variable and Memory Visualizer';
/** Marker placed on the L03 island; the production output check rejects it while L03 is unapproved. */
export const LAB_MARKER = 'c403-lab-l03-model';
export const TOPICS = ['c403-u2-t02'];

export const L03_TEXT: ScenarioText[] = [
  {
    slug: 'declare-assign',
    title: 'Declaration, initialisation and assignment',
    short: 'Declare and assign',
    summary: 'Declare variables, give them a first value, change the value and copy it.',
    objectives: [
      'Distinguish declaring a variable from assigning a value.',
      'Evaluate the right side of an assignment before the variable changes.',
      'Explain that a copied value does not follow the original variable.',
    ],
    explore: ['Find the step in which marks exists but has no value.', 'Change bonus and predict copy before you run the program.'],
    mistakes: [
      {
        title: 'Reading an unassigned variable',
        text: 'int marks; Console.WriteLine(marks); does not compile: "Use of unassigned local variable".',
      },
      { title: 'Reading = as "is equal to"', text: '= stores a value. The comparison operator is ==.' },
    ],
  },
  {
    slug: 'scope',
    title: 'Scope of local variables',
    short: 'Scope',
    summary: 'Watch variables appear and disappear as the program enters and leaves a loop and a block.',
    objectives: [
      'Name the part of a program in which a local variable can be used.',
      'Explain why i and square cannot be used after the loop.',
      'Decide where a variable such as total must be declared.',
    ],
    explore: ['Choose limit = 0. Which variables are never created?', 'Choose limit = 2 and limit = 3 and compare the if block.'],
    mistakes: [
      {
        title: 'Declaring the total inside the loop',
        text: 'A variable declared in the loop body starts again in every pass, so nothing is added up.',
      },
      {
        title: 'Using the loop variable afterwards',
        text: 'The name i does not exist after the loop. Declare a variable before the loop if you need the value later.',
      },
    ],
  },
  {
    slug: 'value-copy',
    title: 'Copying values',
    short: 'Copying values',
    summary: 'Assigning an int or a struct copies the value itself, so the two variables are independent.',
    objectives: [
      'Explain what an assignment between two int variables copies.',
      'Show that a struct is copied as a whole.',
      'Predict the original after the copy has been changed.',
    ],
    explore: [
      'Compare this scenario with "Copying references".',
      'Which word in the program would you change to make p and q share their data?',
    ],
    mistakes: [
      { title: 'Expecting a link', text: 'int b = a; does not connect b to a. It copies the value once.' },
      {
        title: 'Assuming every type behaves this way',
        text: 'Classes, arrays and collections are reference types. Assigning them copies a reference.',
      },
    ],
  },
  {
    slug: 'reference-copy',
    title: 'Copying references and shared objects',
    short: 'Copying references',
    summary: 'Two variables can refer to one object. A change made through one is visible through the other.',
    objectives: [
      'Explain what an assignment between two class variables copies.',
      'Recognise when two variables share one object.',
      'Distinguish equal contents from the same object.',
    ],
    explore: [
      'Count the objects before and after second = new Student().',
      'Why is the last comparison False, although all fields are equal?',
    ],
    mistakes: [
      {
        title: 'Using = to duplicate an object',
        text: 'second = first does not create a second student. Create a new object and copy the fields.',
      },
      {
        title: 'Expecting == to compare fields',
        text: 'For an ordinary class, == compares references. A class or record can define another meaning; string does.',
      },
    ],
  },
  {
    slug: 'mutate-reassign',
    title: 'Changing an object or replacing the reference',
    short: 'Mutate or reassign',
    summary:
      'A method changes the object it receives and then assigns a new object to its parameter. Only one of the two is visible to the caller.',
    objectives: [
      'Distinguish mutating an object from reassigning a variable.',
      'Explain that the parameter receives a copy of the reference.',
      'Predict what the caller sees after the method returns.',
    ],
    explore: ['Watch which object the variable s refers to at each step.', 'What would change if the parameter were declared with ref?'],
    mistakes: [
      {
        title: '"Objects are passed by reference"',
        text: 'More exactly, the reference is passed by value. The method can change the object, but not the caller’s variable.',
      },
      { title: 'Returning nothing', text: 'If a method creates a new object for the caller, return it or use an out parameter.' },
    ],
  },
  {
    slug: 'const-readonly',
    title: 'Constants and readonly fields',
    short: 'const and readonly',
    summary: 'Compare a const, whose value is fixed at compile time, with a readonly field that each object sets once.',
    objectives: [
      'Explain why a constant cannot be assigned again.',
      'Explain where a readonly field may be assigned.',
      'Distinguish a readonly field from the variable that refers to the object.',
    ],
    explore: ['Why may Seats change while Code may not?', 'How many different Code values exist at the end of the program?'],
    mistakes: [
      {
        title: 'const with a run-time value',
        text: 'const int n = int.Parse(text); does not compile. The value of a constant must be known at compile time.',
      },
      {
        title: 'Thinking readonly protects the whole object',
        text: 'Only the field marked readonly is protected. Other fields of the object can still change.',
      },
    ],
  },
  {
    slug: 'null-reference',
    title: 'Null references',
    short: 'null',
    summary: 'A variable can refer to no object. Reading a field through it fails, unless you test for null.',
    objectives: [
      'Explain what null means for a class variable.',
      'State when a NullReferenceException is thrown.',
      'Use ==, ?. and ?? to work safely with null.',
    ],
    explore: ['Run both choices and compare the steps inside try.', 'Read the last assignment aloud: what do ?. and ?? do?'],
    mistakes: [
      { title: 'Forgetting new', text: 'Declaring a class variable does not create an object. Without new there is nothing to fill in.' },
      {
        title: 'Hiding the problem with catch',
        text: 'A NullReferenceException is usually a programming error. Find out why the reference is null.',
      },
    ],
  },
  {
    slug: 'method-lifetime',
    title: 'Local variables and objects after a method ends',
    short: 'Lifetime',
    summary: 'The local variables of a method end when it returns. An object can outlive the method if something still refers to it.',
    objectives: [
      'Explain when the local variables of a method stop being usable.',
      'Explain how a returned object outlives its method.',
      'Describe an unreachable object without claiming when it is removed.',
    ],
    explore: [
      'At which step can no variable reach the Draft object any more?',
      'What changes for the second object when kept becomes null?',
    ],
    mistakes: [
      {
        title: 'Believing that null deletes an object',
        text: 'kept = null only removes a reference. The garbage collector decides if and when memory is reclaimed.',
      },
      {
        title: 'Learning storage locations by heart',
        text: 'Scope and reachability are rules of C#. Where a value is kept (register, stack or elsewhere) is decided by the runtime and can differ.',
      },
    ],
  },
];
