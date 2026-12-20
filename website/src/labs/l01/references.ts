/** Primary references used by Lab L01 (Microsoft Learn and ECMA). Checked by `npm run links:external`. */
export interface Reference {
  title: string;
  url: string;
  publisher: 'Microsoft Learn' | 'Ecma International';
}

export const REF = {
  managedExecution: {
    title: 'Managed execution process',
    url: 'https://learn.microsoft.com/en-us/dotnet/standard/managed-execution-process',
    publisher: 'Microsoft Learn',
  },
  clr: {
    title: 'Common Language Runtime (CLR) overview',
    url: 'https://learn.microsoft.com/en-us/dotnet/standard/clr',
    publisher: 'Microsoft Learn',
  },
  gc: {
    title: 'Fundamentals of garbage collection',
    url: 'https://learn.microsoft.com/en-us/dotnet/standard/garbage-collection/fundamentals',
    publisher: 'Microsoft Learn',
  },
  exceptions: {
    title: 'Handling and throwing exceptions in .NET',
    url: 'https://learn.microsoft.com/en-us/dotnet/standard/exceptions/',
    publisher: 'Microsoft Learn',
  },
  assemblies: {
    title: 'Assemblies in .NET',
    url: 'https://learn.microsoft.com/en-us/dotnet/standard/assembly/',
    publisher: 'Microsoft Learn',
  },
  manifest: {
    title: 'Assembly manifest',
    url: 'https://learn.microsoft.com/en-us/dotnet/standard/assembly/manifest',
    publisher: 'Microsoft Learn',
  },
  metadata: {
    title: 'Metadata and self-describing components',
    url: 'https://learn.microsoft.com/en-us/dotnet/standard/metadata-and-self-describing-components',
    publisher: 'Microsoft Learn',
  },
  cts: {
    title: 'Common type system',
    url: 'https://learn.microsoft.com/en-us/dotnet/standard/base-types/common-type-system',
    publisher: 'Microsoft Learn',
  },
  languageIndependence: {
    title: 'Language independence and language-independent components',
    url: 'https://learn.microsoft.com/en-us/dotnet/standard/language-independence',
    publisher: 'Microsoft Learn',
  },
  builtInTypes: {
    title: 'Built-in types (C# reference)',
    url: 'https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/builtin-types/built-in-types',
    publisher: 'Microsoft Learn',
  },
  opcodes: {
    title: 'OpCodes class (System.Reflection.Emit)',
    url: 'https://learn.microsoft.com/en-us/dotnet/api/system.reflection.emit.opcodes',
    publisher: 'Microsoft Learn',
  },
  nativeAot: {
    title: 'Native AOT deployment',
    url: 'https://learn.microsoft.com/en-us/dotnet/core/deploying/native-aot/',
    publisher: 'Microsoft Learn',
  },
  readyToRun: {
    title: 'ReadyToRun compilation',
    url: 'https://learn.microsoft.com/en-us/dotnet/core/deploying/ready-to-run',
    publisher: 'Microsoft Learn',
  },
  compilationConfig: {
    title: 'Runtime configuration options for compilation (tiered compilation)',
    url: 'https://learn.microsoft.com/en-us/dotnet/core/runtime-config/compilation',
    publisher: 'Microsoft Learn',
  },
  dependencyLoading: {
    title: 'Dependency loading in .NET',
    url: 'https://learn.microsoft.com/en-us/dotnet/core/dependency-loading/overview',
    publisher: 'Microsoft Learn',
  },
  vbOverview: {
    title: 'Visual Basic documentation',
    url: 'https://learn.microsoft.com/en-us/dotnet/visual-basic/',
    publisher: 'Microsoft Learn',
  },
  fsharpOverview: {
    title: 'What is F#',
    url: 'https://learn.microsoft.com/en-us/dotnet/fsharp/what-is-fsharp',
    publisher: 'Microsoft Learn',
  },
  ecma335: {
    title: 'ECMA-335 Common Language Infrastructure (CLI)',
    url: 'https://ecma-international.org/publications-and-standards/standards/ecma-335/',
    publisher: 'Ecma International',
  },
} satisfies Record<string, Reference>;
