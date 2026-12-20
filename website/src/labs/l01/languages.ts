/**
 * Lab L01 multi-language view. The same small program written in C#, Visual Basic and
 * F#, each built with the pinned .NET 10 SDK (captured/method.json, lang-vb.json,
 * lang-fsharp.json). Everything shown is read from those captures.
 */
import { examples, type CapturedExample, type ExampleId } from './data';
import { ownMethods, type MethodRef } from './il';

export type LanguageId = 'csharp' | 'vb' | 'fsharp';

export const LANGUAGES: { id: LanguageId; label: string; example: ExampleId; compiler: string }[] = [
  { id: 'csharp', label: 'C#', example: 'method', compiler: 'Roslyn C# compiler (csc)' },
  { id: 'vb', label: 'Visual Basic', example: 'lang-vb', compiler: 'Roslyn Visual Basic compiler (vbc)' },
  { id: 'fsharp', label: 'F#', example: 'lang-fsharp', compiler: 'F# compiler (fsc)' },
];

export interface LanguageSummary {
  id: LanguageId;
  label: string;
  compiler: string;
  example: CapturedExample;
  entry: MethodRef;
  add: MethodRef;
  /** The IL opcodes of the add method body. */
  addOpcodes: string[];
  /** True when the entry point calls the add method in its IL. */
  entryCallsAdd: boolean;
  /** Assemblies the compiled program references (from the manifest). */
  references: string[];
  output: string;
  jitted: string[];
}

export function summarize(id: LanguageId): LanguageSummary {
  const lang = LANGUAGES.find((l) => l.id === id)!;
  const ex = examples[lang.example];
  const methods = ownMethods(ex);
  const entry = methods.find((m) => m.method.name.toLowerCase() === 'main')!;
  const add = methods.find((m) => m.method.name.toLowerCase() === 'add')!;
  const entryCallsAdd = (entry.method.il ?? []).some((i) => i.opcode === 'call' && /::(add|Add)\(/.test(i.operand ?? ''));
  return {
    id,
    label: lang.label,
    compiler: lang.compiler,
    example: ex,
    entry,
    add,
    addOpcodes: (add.method.il ?? []).map((i) => i.opcode),
    entryCallsAdd,
    references: ex.assemblies[0].references.map((r) => r.name),
    output: ex.output,
    jitted: ex.jit.ownMethods.map((j) => j.method),
  };
}

/** What differs between the languages, derived from the captures (not written by hand). */
export function differences(): string[] {
  const [cs, vb, fs] = LANGUAGES.map((l) => summarize(l.id));
  const out: string[] = [];
  if (new Set([cs.output, vb.output, fs.output]).size === 1) out.push(`All three programs printed the same output: "${cs.output.trim()}".`);
  if (cs.addOpcodes.includes('add') && vb.addOpcodes.includes('add.ovf'))
    out.push(
      'C# compiled a + b to add; Visual Basic compiled it to add.ovf, which checks for integer overflow, because Visual Basic checks integer arithmetic by default.',
    );
  if (!fs.entryCallsAdd && fs.addOpcodes.length > 0)
    out.push(
      `The F# compiler kept a compiled add method but inlined the call: main loads the constant 42 and add is never called, so the JIT compiled only main (${fs.jitted.length} of your methods).`,
    );
  const extra = (s: LanguageSummary) => s.references.filter((r) => !cs.references.includes(r));
  if (extra(vb).length) out.push(`Visual Basic programs also reference ${extra(vb).join(', ')} (the Visual Basic runtime library).`);
  if (extra(fs).length) out.push(`F# programs also reference ${extra(fs).join(', ')} (the F# core library).`);
  return out;
}
