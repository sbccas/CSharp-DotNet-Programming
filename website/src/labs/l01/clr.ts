/**
 * CLR architecture explorer data. These are conceptual descriptions (no data of their own),
 * written from the Microsoft Learn pages in references.ts. Where a captured example shows
 * the component at work, `evidence` points to it.
 */
import type { Step } from '../../lib/step-player';
import { REF, type Reference } from './references';

export type ClrComponentId = 'host' | 'loader' | 'types' | 'jit' | 'execution' | 'memory' | 'gc' | 'exceptions';

export interface ClrComponent {
  id: ClrComponentId;
  name: string;
  oneLine: string;
  responsibilities: string[];
  /** When this component does its work in a normal program run. */
  when: string;
  /** Where the lab shows it with captured data, if anywhere. */
  evidence?: string;
  advanced: string;
  topics: string[];
  references: Reference[];
}

export const CLR_COMPONENTS: ClrComponent[] = [
  {
    id: 'host',
    name: '.NET host',
    oneLine: 'Starts the runtime for your program.',
    responsibilities: [
      'Runs when you type dotnet MyApp.dll (or start MyApp.exe).',
      'Reads MyApp.runtimeconfig.json to find the right .NET runtime version.',
      'Starts the CLR and asks it to run the entry point (Main).',
    ],
    when: 'Once, at program start.',
    advanced:
      'The host (dotnet / apphost) uses the .deps.json file to find dependencies, then loads the runtime (coreclr) into the process.',
    topics: ['c403-u1-t02', 'c403-u1-t03'],
    references: [REF.managedExecution, REF.dependencyLoading],
  },
  {
    id: 'loader',
    name: 'Assembly loading',
    oneLine: 'Finds assembly files and loads them into the process.',
    responsibilities: [
      'Loads your assembly, then each referenced assembly when it is first needed.',
      'Reads the manifest: name, version, culture and the list of referenced assemblies.',
      'Makes sure every type comes from the right assembly (the assembly is part of the type identity).',
    ],
    when: 'At start-up for your assembly; later, on demand, for referenced assemblies.',
    evidence: 'The Assembly and IL explorer shows the real manifest and assembly references of each example.',
    advanced:
      'In .NET, loading is organised by AssemblyLoadContext; the default context resolves assemblies listed in the .deps.json file.',
    topics: ['c403-u1-t03', 'c403-u1-t07'],
    references: [REF.assemblies, REF.manifest, REF.dependencyLoading],
  },
  {
    id: 'types',
    name: 'Type loading',
    oneLine: 'Turns type metadata into an in-memory type the runtime can use.',
    responsibilities: [
      'Reads the TypeDef metadata of a class or struct the first time it is used.',
      'Works out the fields, methods, base type and memory layout of each object.',
      'Runs a static constructor, if the type has one, before the type is first used.',
    ],
    when: 'The first time code uses a type.',
    evidence: 'Each example in the Assembly and IL explorer lists its TypeDef and TypeRef metadata.',
    advanced: 'The loader builds a method table for each type; method table slots initially point to stubs that call the JIT.',
    topics: ['c403-u1-t03', 'c403-u1-t04'],
    references: [REF.metadata, REF.cts],
  },
  {
    id: 'jit',
    name: 'JIT compilation',
    oneLine: 'Compiles CIL to native machine code, one method at a time.',
    responsibilities: [
      'Compiles a method just before it is called for the first time; later calls reuse the result.',
      'Produces machine code for the processor the program is running on (for example x64 or Arm64).',
      'Stops with InvalidProgramException if it meets CIL it cannot compile. Modern .NET does not run the separate type-safety verifier of the old .NET Framework security model; all code is fully trusted.',
    ],
    when: 'On the first call of each method that has no precompiled code.',
    evidence:
      'The compilation visualizer shows the real JIT order captured with DOTNET_JitDisasmSummary, and real JIT output for one method.',
    advanced:
      'Tiered compilation first produces quick Tier0 code and recompiles frequently called methods with full optimisation (Tier1). ReadyToRun assemblies contain precompiled code that the runtime can use instead. Native AOT compiles the whole app ahead of time, so there is no JIT at run time.',
    topics: ['c403-u1-t03', 'c403-u1-t06'],
    references: [REF.managedExecution, REF.compilationConfig, REF.readyToRun, REF.nativeAot],
  },
  {
    id: 'execution',
    name: 'Managed execution',
    oneLine: 'Runs the compiled code under the control of the runtime.',
    responsibilities: [
      'Calls methods, passes arguments and keeps track of the call stack.',
      'Inserts safety checks such as array bounds and null checks.',
      'Lets the garbage collector and the exception system find every managed reference.',
    ],
    when: 'Whenever your code runs.',
    evidence: 'The compilation visualizer replays the call stack of each example in the order of its statements.',
    advanced:
      'Code is "managed" because the runtime knows where object references are at all times; this is what makes garbage collection and stack unwinding possible.',
    topics: ['c403-u1-t03'],
    references: [REF.managedExecution, REF.clr],
  },
  {
    id: 'memory',
    name: 'Memory management',
    oneLine: 'Allocates memory for new objects on the managed heap.',
    responsibilities: [
      'newobj and newarr ask the runtime for memory on the managed heap.',
      'Allocation is fast: the next free address is simply moved forward.',
      'Local variables of value types are usually kept on the stack or in registers.',
    ],
    when: 'Every time the program creates an object or an array.',
    evidence: 'The newobj and newarr instructions are visible in the CIL of the class library example.',
    advanced:
      'Objects of 85,000 bytes or more go to the large object heap. Where a value type lives depends on where it is declared, not only on its type.',
    topics: ['c403-u1-t03', 'c403-u1-t04'],
    references: [REF.gc, REF.cts],
  },
  {
    id: 'gc',
    name: 'Garbage collection',
    oneLine: 'Frees memory of objects the program can no longer reach.',
    responsibilities: [
      'Runs automatically when the heap needs space; you do not free memory yourself.',
      'Finds objects that are still reachable and reclaims the rest.',
      'Uses generations 0, 1 and 2: new objects are collected often, long-lived ones rarely.',
    ],
    when: 'From time to time, when allocation needs memory.',
    advanced:
      'The GC compacts the heap to remove gaps and updates references to moved objects. Note 1.3 shows a captured run that reports the highest generation number.',
    topics: ['c403-u1-t03'],
    references: [REF.gc],
  },
  {
    id: 'exceptions',
    name: 'Exception handling',
    oneLine: 'Reports run-time errors and transfers control to a handler.',
    responsibilities: [
      'Creates an exception object when an error happens, for example IndexOutOfRangeException.',
      'Unwinds the call stack until a matching catch block is found.',
      'Runs finally blocks on the way, and ends the program if no handler exists.',
    ],
    when: 'Only when an error occurs or code throws an exception.',
    advanced: 'The same mechanism works across languages: an exception thrown in a Visual Basic library can be caught in C#.',
    topics: ['c403-u1-t03'],
    references: [REF.exceptions],
  },
];

/** How the components work together, as labelled arrows in the diagram. */
export const CLR_LINKS: { from: ClrComponentId; to: ClrComponentId; label: string }[] = [
  { from: 'host', to: 'loader', label: 'starts the CLR, which loads the assembly' },
  { from: 'loader', to: 'types', label: 'metadata of each type' },
  { from: 'types', to: 'jit', label: 'first call of a method' },
  { from: 'jit', to: 'execution', label: 'native code' },
  { from: 'execution', to: 'memory', label: 'new objects' },
  { from: 'memory', to: 'gc', label: 'heap is full' },
  { from: 'execution', to: 'exceptions', label: 'run-time error' },
];

export interface TourState {
  component: ClrComponentId;
}

/** A guided tour of the components in the order a program run needs them (conceptual). */
export function buildClrTour(): Step<TourState>[] {
  const order: ClrComponentId[] = ['host', 'loader', 'types', 'jit', 'execution', 'memory', 'gc', 'exceptions'];
  return order.map((id) => {
    const c = CLR_COMPONENTS.find((x) => x.id === id)!;
    return { id: `tour-${id}`, title: c.name, announce: `${c.name}: ${c.oneLine}`, state: { component: id } };
  });
}
