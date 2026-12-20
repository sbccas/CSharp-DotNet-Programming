import type { MethodDump, TypeDump, AssemblyDump, CapturedExample } from './data';

/** Numeric value of an "IL_002a" offset label. */
export const offsetValue = (label: string): number => parseInt(label.slice(3), 16);

/**
 * Source line for every IL instruction of a method, from the compiler's sequence
 * points (portable PDB). An instruction belongs to the nearest sequence point at
 * or before its offset; hidden sequence points map to null.
 */
export function ilToLine(m: MethodDump): Map<string, number | null> {
  const map = new Map<string, number | null>();
  const points = [...(m.sequencePoints ?? [])].sort((a, b) => offsetValue(a.offset) - offsetValue(b.offset));
  for (const ins of m.il ?? []) {
    const off = offsetValue(ins.offset);
    let line: number | null = null;
    for (const sp of points) if (offsetValue(sp.offset) <= off) line = sp.line;
    map.set(ins.offset, line);
  }
  return map;
}

/** IL offsets that belong to a source line (inverse of ilToLine). */
export function lineToIl(m: MethodDump, line: number): string[] {
  return [...ilToLine(m)].filter(([, l]) => l === line).map(([o]) => o);
}

/** Source line range of a method body (first and last sequence point lines). */
export function methodLines(m: MethodDump): number[] {
  const lines = (m.sequencePoints ?? []).flatMap((sp) => (sp.line && sp.endLine ? range(sp.line, sp.endLine) : []));
  if (lines.length === 0) return [];
  return range(Math.min(...lines), Math.max(...lines));
}

export const range = (a: number, b: number): number[] => Array.from({ length: b - a + 1 }, (_, i) => a + i);

export const fullTypeName = (t: TypeDump): string => (t.namespace ? `${t.namespace}.${t.name}` : t.name);

/** "Program:Add(int,int)" style key used by the JIT log. */
const JIT_NAMES: Record<string, string> = {
  int32: 'int',
  uint32: 'uint',
  int64: 'long',
  float64: 'double',
  float32: 'float',
  bool: 'bool',
  char: 'ushort',
  string: 'System.String',
  object: 'System.Object',
};

/** Type name as the JIT log writes it ("int", "System.String[]", "College.Library.Student"). */
export function jitTypeName(p: string): string {
  const arrays = p.match(/(\[\])+$/)?.[0] ?? '';
  const element = p
    .slice(0, p.length - arrays.length)
    .replace(/^(class|valuetype) /, '')
    .replace(/^\[[^\]]+\]/, '');
  return (JIT_NAMES[element] ?? element) + arrays;
}

/** "Program:Add(int,int)" style key used by the JIT log. */
export function jitKey(t: TypeDump, m: MethodDump): string {
  return `${fullTypeName(t)}:${m.name}(${m.parameters.map((p) => jitTypeName(p.type)).join(',')})`;
}

export interface MethodRef {
  assembly: AssemblyDump;
  type: TypeDump;
  method: MethodDump;
  key: string;
}

/** Every method with a body in the example's own assemblies. */
export function ownMethods(ex: CapturedExample): MethodRef[] {
  return ex.assemblies.flatMap((assembly) =>
    assembly.types.flatMap((type) =>
      type.methods.filter((m) => m.il).map((method) => ({ assembly, type, method, key: jitKey(type, method) })),
    ),
  );
}

/**
 * The own method an IL call operand refers to, if any. Operands look like
 * "int32 Program::Add(int32, int32)" or
 * "instance void [College.Library]College.Library.Student::.ctor(string, int32[])".
 */
export function calledOwnMethod(operand: string, methods: MethodRef[]): MethodRef | undefined {
  const m = operand.match(/(?:\[[^\]]+\])?([\w.<>`/]+)::([\w.<>`]+)\(([^)]*)\)/);
  if (!m) return undefined;
  const [, type, name, params] = m;
  const count = params.trim() ? params.split(',').length : 0;
  return methods.find((r) => fullTypeName(r.type) === type && r.method.name === name && r.method.parameters.length === count);
}

export const CALL_OPCODES = new Set(['call', 'callvirt', 'newobj']);

/** The source file a method's sequence points refer to. */
export function methodDocument(m: MethodDump): string | null {
  return m.sequencePoints?.find((s) => s.document)?.document ?? null;
}
