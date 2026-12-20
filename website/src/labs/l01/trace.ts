/**
 * Lab L01 compilation and execution journey.
 *
 * buildJourney(example) is pure and deterministic: the same captured example always
 * gives the same steps. It uses only captured evidence (source, compiler warnings,
 * IL, sequence points, assembly metadata, the JIT order and program output) and
 * labels each step with what kind of evidence it shows:
 *  - captured:   taken from the real build or run;
 *  - simulated:  a step-by-step replay ordered by the captured data (for example,
 *                which statement runs next), not an observation of the runtime;
 *  - conceptual: an explanation of what the runtime does, with no data of its own.
 */
import type { Step } from '../../lib/step-player';
import type { CapturedExample, MethodDump } from './data';
import { CALL_OPCODES, calledOwnMethod, methodDocument, methodLines, offsetValue, ownMethods, range, type MethodRef } from './il';

export type StageId = 'source' | 'compile' | 'il' | 'assembly' | 'load' | 'types' | 'jit' | 'native' | 'execute' | 'output';
export type Phase = 'compile-time' | 'run-time';
export type Evidence = 'captured' | 'simulated' | 'conceptual';

export const STAGES: { id: StageId; label: string; phase: Phase }[] = [
  { id: 'source', label: 'Source code', phase: 'compile-time' },
  { id: 'compile', label: 'Compiler', phase: 'compile-time' },
  { id: 'il', label: 'CIL + metadata', phase: 'compile-time' },
  { id: 'assembly', label: 'Assembly', phase: 'compile-time' },
  { id: 'load', label: 'CLR loads', phase: 'run-time' },
  { id: 'types', label: 'Type loading', phase: 'run-time' },
  { id: 'jit', label: 'JIT compiler', phase: 'run-time' },
  { id: 'native', label: 'Native code', phase: 'run-time' },
  { id: 'execute', label: 'Execution', phase: 'run-time' },
  { id: 'output', label: 'Output', phase: 'run-time' },
];

export interface JourneyState {
  stage: StageId;
  phase: Phase;
  /** The .NET component responsible for this step. */
  component: string;
  input: string;
  artifact: string;
  /** Beginner explanation. */
  explanation: string;
  /** Extra detail for advanced learners. */
  detail: string;
  evidence: Evidence;
  terms: string[];
  /** Source file shown and the lines highlighted in it. */
  file: string | null;
  sourceLines: number[];
  /** Method whose IL is shown (JIT key) and the highlighted IL offsets. */
  method: string | null;
  ilOffsets: string[];
  /** Methods compiled by the JIT so far, in order. */
  jitted: string[];
  /** Program output so far. */
  output: string[];
  /** Methods currently running, outermost first. */
  callStack: string[];
  /** True on the step that shows the captured JIT disassembly. */
  showNative: boolean;
  /** JIT tier from the captured log, on JIT steps. */
  tier: string | null;
}

const COMPILERS: Record<string, string> = {
  'C#': 'C# compiler (Roslyn csc, run by dotnet build)',
  'Visual Basic': 'Visual Basic compiler (Roslyn vbc, run by dotnet build)',
  'F#': 'F# compiler (fsc, run by dotnet build)',
};

const shortName = (r: MethodRef) => (r.method.name === '.ctor' ? `${r.type.name} constructor` : `${r.type.name}.${r.method.name}`);
const describe = (r: MethodRef) => (r.method.name === '.ctor' ? `the ${r.type.name} constructor` : `${shortName(r)}()`);

function writesIn(m: MethodDump, from = 0, to = Infinity): number {
  return (m.il ?? []).filter(
    (i) => offsetValue(i.offset) >= from && offsetValue(i.offset) < to && /System\.Console::WriteLine\(/.test(i.operand ?? ''),
  ).length;
}

export function buildJourney(ex: CapturedExample): Step<JourneyState>[] {
  const methods = ownMethods(ex);
  const main = ex.assemblies[0];
  const entry = methods.find(
    (r) => r.assembly === main && main.entryPoint?.includes(`::${r.method.name}(`) && r.method.name.toLowerCase() === 'main',
  );
  if (!entry) throw new Error(`${ex.id}: entry point not found`);
  const outputLines = ex.output.replace(/\n$/, '').split('\n');
  const compiler = COMPILERS[ex.language] ?? 'Compiler';
  const entryFile = methodDocument(entry.method) ?? ex.files[0]?.file ?? null;
  const fileOf = (r: MethodRef) => {
    const doc = methodDocument(r.method);
    return doc ? (ex.files.find((f) => f.file.endsWith(doc))?.file ?? doc) : entryFile;
  };
  const dlls = ex.assemblies.map((a) => `${a.name}.dll`);
  const refs = [...new Set(ex.assemblies.flatMap((a) => a.references.map((r) => r.name)))].filter(
    (n) => !ex.assemblies.some((a) => a.name === n),
  );
  const nativeKey = ex.native ? methods.find((r) => r.method.name === ex.native!.method)?.key : undefined;
  const jitLog = new Map(ex.jit.ownMethods.map((j) => [j.method, j.tier]));

  const steps: Step<JourneyState>[] = [];
  let jitted: string[] = [];
  let output: string[] = [];
  let stack: string[] = [];
  const base = (): Omit<
    JourneyState,
    'stage' | 'phase' | 'component' | 'input' | 'artifact' | 'explanation' | 'detail' | 'evidence' | 'terms'
  > => ({
    file: entryFile,
    sourceLines: [],
    method: null,
    ilOffsets: [],
    jitted: [...jitted],
    output: [...output],
    callStack: [...stack],
    showNative: false,
    tier: null,
  });
  const push = (id: string, title: string, announce: string, state: JourneyState) => steps.push({ id, title, announce, state });

  // ---- Compile time ----------------------------------------------------------------
  push('source', 'You write the source code', `The program starts as ${ex.language} source code in ${entryFile}.`, {
    ...base(),
    stage: 'source',
    phase: 'compile-time',
    component: 'You, the programmer (any editor or Visual Studio)',
    input: '—',
    artifact: ex.files.map((f) => f.file).join(', '),
    explanation: `A program starts as plain text written in a .NET language, here ${ex.language}. The computer cannot run this text directly; it must first be compiled.`,
    detail: `Source: ${ex.files.map((f) => f.file).join(', ')}. Target framework ${ex.build.targetFramework}, ${ex.build.configuration} build.`,
    evidence: 'captured',
    terms: ['source code', ex.language],
  });

  const warn = ex.build.warnings.length;
  push(
    'compile',
    `The ${ex.language} compiler checks and translates the code`,
    `The ${compiler} compiles the source code to CIL and metadata.`,
    {
      ...base(),
      stage: 'compile',
      phase: 'compile-time',
      component: compiler,
      input: ex.files.map((f) => f.file).join(', '),
      artifact: 'CIL instructions + metadata',
      explanation:
        'The compiler checks the syntax and the types. If the code is correct, it translates it into Common Intermediate Language (CIL, also called MSIL) and writes metadata that describes every type and method. This happens once, before the program runs.',
      detail:
        warn > 0
          ? `The build reported ${warn} warning(s): ${ex.build.warnings.join(' | ')}. Warnings do not stop compilation.`
          : 'The build reported no warnings. The compiler does not produce machine code for the processor; that is left to the runtime.',
      evidence: 'captured',
      terms: ['compiler', 'CIL / MSIL', 'metadata', 'compile time'],
    },
  );

  push('il', 'CIL and metadata are produced', `${entry.method.name} becomes ${entry.method.il?.length ?? 0} CIL instructions.`, {
    ...base(),
    stage: 'il',
    phase: 'compile-time',
    component: compiler,
    input: 'Checked source code',
    artifact: `CIL for ${ownMethods(ex).length} method(s) + metadata tables`,
    explanation: `CIL is a CPU-independent instruction set for a stack machine: instructions push values onto an evaluation stack and pop them off. ${shortName(entry)} is shown below as the real CIL the compiler produced.`,
    detail: `Metadata tables in ${main.name}.dll: ${main.tables.TypeDef} type definitions, ${main.tables.MethodDef} method definitions, ${main.tables.MemberRef} member references, ${main.tables.AssemblyRef} assembly references.`,
    evidence: 'captured',
    terms: ['CIL', 'evaluation stack', 'metadata', 'metadata token'],
    method: entry.key,
    ilOffsets: (entry.method.il ?? []).map((i) => i.offset),
    sourceLines: methodLines(entry.method),
  });

  push('assembly', 'The assembly file is written', `The compiler writes ${dlls.join(' and ')}.`, {
    ...base(),
    stage: 'assembly',
    phase: 'compile-time',
    component: 'Compiler and MSBuild (dotnet build)',
    input: 'CIL + metadata',
    artifact: dlls.join(' + '),
    explanation: `CIL and metadata are packed into an assembly (${dlls.join(', ')}). Its manifest records the assembly's name and version and the assemblies it depends on: ${refs.join(', ')}.`,
    detail: `${main.name} ${main.version}, culture ${main.culture}, ${main.kind === 'exe' ? `entry point ${main.entryPoint}` : 'library'}. The assembly contains no native machine code.`,
    evidence: 'captured',
    terms: ['assembly', 'manifest', 'assembly reference', '.dll'],
  });

  // ---- Run time --------------------------------------------------------------------
  push('load', 'The CLR starts and loads the assembly', `The dotnet host starts the CLR, which loads ${main.name}.dll.`, {
    ...base(),
    stage: 'load',
    phase: 'run-time',
    component: 'dotnet host + Common Language Runtime (CLR) assembly loader',
    input: `${main.name}.dll`,
    artifact: 'Assembly loaded into the process',
    explanation: `Running the program (dotnet ${main.name}.dll) starts the CLR. The assembly loader reads the manifest and loads ${main.name}.dll; referenced assemblies such as ${refs.slice(0, 3).join(', ')} are loaded when they are first needed.`,
    detail:
      'In modern .NET most framework assemblies ship with ReadyToRun (precompiled) code, so many framework methods do not need the JIT. Your own methods do.',
    evidence: 'conceptual',
    terms: ['CLR', 'assembly loading', 'run time', 'host'],
  });

  push('types', `The CLR loads the ${entry.type.name} type`, `The class loader reads the metadata of ${entry.type.name} and prepares it.`, {
    ...base(),
    stage: 'types',
    phase: 'run-time',
    component: 'CLR type loader (class loader)',
    input: `Metadata of ${entry.type.name}`,
    artifact: `In-memory description of ${entry.type.name}`,
    explanation: `Before ${shortName(entry)} can run, the CLR reads the metadata of ${entry.type.name} and builds an in-memory description of the type (its methods and fields). Other types are loaded only when the program first uses them.`,
    detail: 'Type loading uses the TypeDef and TypeRef metadata tables shown in the Assembly and IL explorer.',
    evidence: 'conceptual',
    terms: ['type loading', 'metadata', 'class loader'],
  });

  const jitStep = (r: MethodRef, caller: string | null) => {
    jitted = [...jitted, r.key];
    const tier = jitLog.get(r.key) ?? null;
    push(
      `jit-${r.key}`,
      `JIT compiles ${shortName(r)}`,
      `First call of ${describe(r)}: the JIT compiler turns its CIL into native machine code.`,
      {
        ...base(),
        stage: 'jit',
        phase: 'run-time',
        component: 'JIT compiler (RyuJIT)',
        input: `CIL of ${shortName(r)} (${r.method.codeSize ?? 0} bytes)`,
        artifact: `Native code for ${shortName(r)}`,
        explanation: `${caller ? `${caller} is about to call ${describe(r)} for the first time. ` : ''}The JIT compiles one method at a time, just before its first call, not the whole assembly. Later calls reuse the compiled code.`,
        detail: tier
          ? `Captured from the real run: this method was JIT-compiled at ${tier}. Tiered compilation first produces quick code (Tier0) and may recompile frequently used methods with full optimisation later.`
          : 'This method was not listed in the captured JIT log.',
        evidence: 'captured',
        terms: ['JIT compilation', 'method-level compilation', 'tiered compilation'],
        file: fileOf(r),
        sourceLines: methodLines(r.method),
        method: r.key,
        ilOffsets: (r.method.il ?? []).map((i) => i.offset),
        tier,
      },
    );
    if (r.key === nativeKey && ex.native) {
      push(`native-${r.key}`, `Native machine code for ${shortName(r)}`, `The JIT produced x64 machine code for ${shortName(r)}.`, {
        ...base(),
        stage: 'native',
        phase: 'run-time',
        component: 'JIT compiler output, executed by the CPU',
        input: `CIL of ${shortName(r)}`,
        artifact: 'x64 machine code in memory',
        explanation: `This is the machine code the JIT really produced for ${shortName(r)} on the capture machine. It is kept in memory only for this run; it is never written back into the assembly.`,
        detail: `Captured with DOTNET_JitDisasm on ${ex.capturedWith.os}, .NET ${ex.capturedWith.runtime}. Machine code differs between processors, operating systems, .NET versions and JIT tiers; memory addresses change on every run.`,
        evidence: 'captured',
        terms: ['native code', 'machine code', 'x64'],
        file: fileOf(r),
        sourceLines: methodLines(r.method),
        method: r.key,
        showNative: true,
        tier: jitLog.get(r.key) ?? null,
      });
    }
  };

  const runCallee = (r: MethodRef, caller: MethodRef, depth: number) => {
    if (!jitted.includes(r.key)) jitStep(r, shortName(caller));
    stack = [...stack, r.key];
    const writes = writesIn(r.method);
    output = [...output, ...outputLines.slice(output.length, output.length + writes)];
    push(`run-${r.key}-${steps.length}`, `${shortName(r)} runs`, `${describe(r)} runs${writes ? ' and writes output' : ''}.`, {
      ...base(),
      stage: 'execute',
      phase: 'run-time',
      component: 'CPU running JIT-compiled code, managed by the CLR',
      input: `Native code of ${shortName(r)}`,
      artifact: writes ? 'Output written' : 'Return value / changed objects',
      explanation: `${shortName(caller)} calls ${describe(r)}. The call stack now has ${stack.length} method(s); when ${shortName(r)} finishes, control returns to ${shortName(caller)}.`,
      detail: `CIL of ${shortName(r)}: ${(r.method.il ?? []).map((i) => i.opcode).join(' ')}.`,
      evidence: 'simulated',
      terms: ['method call', 'call stack'],
      file: fileOf(r),
      sourceLines: methodLines(r.method),
      method: r.key,
      ilOffsets: (r.method.il ?? []).map((i) => i.offset),
    });
    if (depth < 3) for (const callee of ownCalls(r.method)) runCallee(callee, r, depth + 1);
    stack = stack.slice(0, -1);
  };

  const ownCalls = (m: MethodDump, from = 0, to = Infinity) =>
    (m.il ?? [])
      .filter((i) => CALL_OPCODES.has(i.opcode) && offsetValue(i.offset) >= from && offsetValue(i.offset) < to && i.operand)
      .map((i) => calledOwnMethod(i.operand!, methods))
      .filter((x): x is MethodRef => Boolean(x));

  jitStep(entry, null);
  stack = [entry.key];

  const points = (entry.method.sequencePoints ?? [])
    .filter((sp) => sp.line !== null)
    .sort((a, b) => offsetValue(a.offset) - offsetValue(b.offset));
  points.forEach((sp, i) => {
    const from = offsetValue(sp.offset);
    const to = i + 1 < points.length ? offsetValue(points[i + 1].offset) : Infinity;
    const offsets = (entry.method.il ?? [])
      .filter((ins) => offsetValue(ins.offset) >= from && offsetValue(ins.offset) < to)
      .map((ins) => ins.offset);
    const lines = range(sp.line!, sp.endLine ?? sp.line!);
    const calls = ownCalls(entry.method, from, to);
    const writes = writesIn(entry.method, from, to);
    const isReturn = offsets.length === 1 && (entry.method.il ?? []).find((x) => x.offset === offsets[0])?.opcode === 'ret';
    if (isReturn) return;
    const lineText = `line ${sp.line}`;
    if (calls.length === 0) output = [...output, ...outputLines.slice(output.length, output.length + writes)];
    push(
      `stmt-${sp.offset}`,
      `${shortName(entry)}: ${lineText} runs`,
      `${shortName(entry)} runs ${lineText}${writes && calls.length === 0 ? ' and writes a line of output' : ''}.`,
      {
        ...base(),
        stage: 'execute',
        phase: 'run-time',
        component: 'CPU running JIT-compiled code, managed by the CLR',
        input: `Native code of ${shortName(entry)}`,
        artifact: writes && calls.length === 0 ? 'Output written' : 'Values on the stack and in local variables',
        explanation:
          calls.length > 0
            ? `The statement on ${lineText} calls ${calls.map(describe).join(' and ')}.`
            : `The machine code for ${lineText} runs. These CIL instructions came from that line: ${offsets.map((o) => (entry.method.il ?? []).find((x) => x.offset === o)?.opcode).join(', ')}.`,
        detail: `Sequence point ${sp.offset}: the compiler recorded that the CIL from ${sp.offset} belongs to ${lineText} of ${sp.document ?? entryFile}.`,
        evidence: 'simulated',
        terms: ['execution', 'statement', 'sequence point'],
        sourceLines: lines,
        method: entry.key,
        ilOffsets: offsets,
      },
    );
    if (calls.length > 0) {
      for (const callee of calls) runCallee(callee, entry, 1);
      output = [...output, ...outputLines.slice(output.length, output.length + writes)];
      push(
        `back-${sp.offset}`,
        `Back in ${shortName(entry)}: ${lineText} completes`,
        `Control returns to ${shortName(entry)}; ${lineText} completes.`,
        {
          ...base(),
          stage: 'execute',
          phase: 'run-time',
          component: 'CPU running JIT-compiled code, managed by the CLR',
          input: 'Return value',
          artifact: writes ? 'Output written' : 'Result stored',
          explanation: `The call${calls.length > 1 ? 's' : ''} returned, so ${shortName(entry)} continues with the result${writes ? ' and writes output' : ''}.`,
          detail: 'No JIT work is needed for methods that were already compiled.',
          evidence: 'simulated',
          terms: ['return', 'call stack'],
          sourceLines: lines,
          method: entry.key,
          ilOffsets: offsets,
        },
      );
    }
  });

  stack = [];
  output = outputLines;
  push('output', 'The program ends', `${shortName(entry)} returns and the process ends. Output: ${outputLines.join(' / ')}`, {
    ...base(),
    stage: 'output',
    phase: 'run-time',
    component: 'CLR (shutdown) and operating system',
    input: '—',
    artifact: 'Console output',
    explanation: `${shortName(entry)} returns, the CLR shuts down and the process exits. The output matches the output captured from the real run.`,
    detail: `${jitted.length} of your own method(s) were JIT-compiled in this run; the real run JIT-compiled ${ex.jit.totalMethodsJitted} methods in total, the rest belonging to the framework.`,
    evidence: 'captured',
    terms: ['output', 'process exit'],
  });
  return steps;
}

/** JIT order in a trace, for checking against the captured JIT log. */
export function jitOrder(steps: Step<JourneyState>[]): string[] {
  return steps.filter((s) => s.state.stage === 'jit').map((s) => s.state.method!);
}
