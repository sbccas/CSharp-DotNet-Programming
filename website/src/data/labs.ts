import type { Status } from '../lib/status';

/** Experience types shown as badges (see docs/DESIGN_SYSTEM.md). */
export type Experience = 'S' | 'W' | 'R' | 'VS';
export const EXPERIENCE_LABEL: Record<Experience, string> = {
  S: 'Simulation in the browser',
  W: 'Guided walkthrough',
  R: 'Run locally with the .NET SDK',
  VS: 'Visual Studio practical',
};

export interface Lab {
  id: string;
  title: string;
  unit: number;
  /** Official topic codes the lab supports. */
  topics: string[];
  summary: string;
  experiences: Experience[];
  status: Status;
}

const range = (unit: number, from: number, to: number, skip: number[] = []) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i)
    .filter((n) => !skip.includes(n))
    .map((n) => `${unit}.${n}`);

/** The ten interactive labs. All are drafts that exist in the local review build only. */
export const labs: Lab[] = [
  {
    id: 'L01',
    title: '.NET Architecture Explorer',
    unit: 1,
    topics: range(1, 1, 7),
    summary: 'Follow C# source through compilation to IL, the CLR and JIT, and see where the CTS, CLS and assemblies fit.',
    experiences: ['S', 'W'],
    status: 'draft',
  },
  {
    id: 'L02',
    title: 'Data Type Explorer',
    unit: 2,
    topics: ['2.1'],
    summary: 'Compare built-in types, ranges and conversions, and see division, overflow and precision effects step by step.',
    experiences: ['S', 'R'],
    status: 'draft',
  },
  {
    id: 'L03',
    title: 'Variable and Memory Visualizer',
    unit: 2,
    topics: ['2.2'],
    summary: 'Watch variables, copies and shared objects in a conceptual memory model as a program runs line by line.',
    experiences: ['S', 'W'],
    status: 'draft',
  },
  {
    id: 'L04',
    title: 'Array Explorer',
    unit: 2,
    topics: ['2.4'],
    summary: 'Index, traverse, search, sort and resize arrays, including two-dimensional and jagged arrays.',
    experiences: ['S', 'R'],
    status: 'draft',
  },
  {
    id: 'L05',
    title: 'Collection Explorer',
    unit: 2,
    topics: ['2.6'],
    summary: 'Add, remove and search items in lists, dictionaries, stacks, queues and sets.',
    experiences: ['S', 'R'],
    status: 'draft',
  },
  {
    id: 'L06',
    title: 'Function Execution Visualizer',
    unit: 2,
    topics: ['2.7'],
    summary: 'Step through calls, parameters and return values on the call stack.',
    experiences: ['S', 'W'],
    status: 'draft',
  },
  {
    id: 'L07',
    title: 'Control Flow Visualizer',
    unit: 2,
    topics: ['2.8'],
    summary: 'Trace branches and loops with highlighted execution paths.',
    experiences: ['S', 'W'],
    status: 'draft',
  },
  {
    id: 'L08',
    title: 'WinForms Control Explorer',
    unit: 3,
    topics: range(3, 1, 19),
    summary: 'Inspect standard controls, change properties, see which events fire and read the matching C#.',
    experiences: ['S', 'VS'],
    status: 'draft',
  },
  {
    id: 'L09',
    title: 'Interface Design Gallery',
    unit: 4,
    topics: range(4, 1, 13),
    summary: 'Explore dialogs, menus, strips and layout containers, including a text editor walkthrough.',
    experiences: ['S', 'VS'],
    status: 'draft',
  },
  {
    id: 'L10',
    title: 'ADO.NET Architecture and Database Operations Explorer',
    unit: 5,
    topics: range(5, 1, 13, [8]),
    summary: 'Follow connections, commands, readers, adapters, transactions and stored procedures step by step.',
    experiences: ['S', 'W', 'VS'],
    status: 'draft',
  },
];

export function labsForTopic(code: string): Lab[] {
  return labs.filter((l) => l.topics.includes(code));
}

export function labsForUnit(unit: number): Lab[] {
  return labs.filter((l) => l.unit === unit);
}
