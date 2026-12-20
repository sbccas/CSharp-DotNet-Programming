/** The five learning modules of Lab L01 and the Unit 1 topics (stable ids) each one supports. */
export interface LabModule {
  slug: string;
  title: string;
  short: string;
  summary: string;
  /** Stable topic ids from 1_Syllabus/syllabus.json. */
  topics: string[];
}

export const LAB_ID = 'L01';
export const LAB_SLUG = 'dotnet-architecture-explorer';
export const LAB_TITLE = '.NET Architecture Explorer';

export const MODULES: LabModule[] = [
  {
    slug: 'compilation',
    title: 'Compilation and execution visualizer',
    short: 'Compilation and execution',
    summary: 'Follow a C# program from source code through the compiler, CIL, the assembly, the CLR and the JIT to native code and output.',
    topics: ['c403-u1-t02', 'c403-u1-t03', 'c403-u1-t06'],
  },
  {
    slug: 'clr',
    title: 'CLR architecture explorer',
    short: 'CLR architecture',
    summary: 'Select the parts of the Common Language Runtime and see what each one does and how they work together.',
    topics: ['c403-u1-t02', 'c403-u1-t03'],
  },
  {
    slug: 'cts-cls',
    title: 'CTS and CLS explorer',
    short: 'CTS and CLS',
    summary: 'Compare C# keywords with .NET types, value types with reference types, and see real CLS-compliance warnings.',
    topics: ['c403-u1-t04', 'c403-u1-t05'],
  },
  {
    slug: 'languages',
    title: 'Multi-language interoperability',
    short: 'Multiple languages',
    summary: 'The same program in C#, Visual Basic and F#, compiled for real, and the CIL each compiler produced.',
    topics: ['c403-u1-t01', 'c403-u1-t05', 'c403-u1-t06'],
  },
  {
    slug: 'assembly-il',
    title: 'Assembly and IL explorer',
    short: 'Assembly and IL',
    summary: 'Open real compiled assemblies: manifest, references, metadata tables, types, methods and their CIL, linked to the source.',
    topics: ['c403-u1-t06', 'c403-u1-t07'],
  },
];

export const labModulesForTopic = (topicId: string): LabModule[] => MODULES.filter((m) => m.topics.includes(topicId));
