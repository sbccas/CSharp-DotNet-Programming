/**
 * Plain-language meaning of the CIL instructions that appear in the Lab L01 examples.
 * Source: ECMA-335 Partition III (CIL instruction set) and the System.Reflection.Emit.OpCodes
 * documentation on Microsoft Learn. A unit test checks that every opcode in the captured IL
 * has an entry here.
 */
const exact: Record<string, string> = {
  nop: 'Does nothing. Compilers sometimes emit it as a placeholder (for example for debugging).',
  ret: 'Returns from the current method, taking the return value (if any) from the top of the stack.',
  add: 'Pops two numbers, adds them and pushes the result. Overflow is not checked.',
  'add.ovf': 'Pops two integers, adds them and pushes the result; throws OverflowException if the result does not fit.',
  sub: 'Pops two numbers, subtracts the second from the first and pushes the result.',
  mul: 'Pops two numbers, multiplies them and pushes the result.',
  div: 'Pops two numbers, divides the first by the second and pushes the result (integer division for integers).',
  dup: 'Copies the value on top of the stack, so it is there twice.',
  ldnull: 'Pushes a null reference.',
  ldstr: 'Pushes a reference to a string literal stored in the assembly (user string heap).',
  ldtoken: 'Pushes a runtime handle for a type, method or field identified by a metadata token.',
  'ldc.i4': 'Pushes a 32-bit integer constant (given in the instruction) onto the stack.',
  'ldc.i4.s': 'Pushes a small integer constant (-128 to 127) onto the stack, in a shorter encoding.',
  'ldc.r8': 'Pushes a 64-bit floating-point (double) constant onto the stack.',
  'ldarg.s': 'Pushes the value of the argument with the given number onto the stack.',
  'ldarga.s': 'Pushes the address of an argument, so a method such as ToString can be called on it.',
  'ldloca.s': 'Pushes the address of a local variable, so a method such as ToString can be called on it.',
  ldfld: 'Pops an object reference and pushes the value of one of its fields.',
  stfld: 'Pops a value and an object reference and stores the value in a field of that object.',
  newobj: 'Allocates a new object on the managed heap, calls its constructor and pushes the reference.',
  newarr: 'Pops a length, allocates a new array of that length on the managed heap and pushes the reference.',
  ldlen: 'Pops an array reference and pushes the array length.',
  'ldelem.i4': 'Pops an array reference and an index and pushes the 32-bit integer stored at that index.',
  'conv.i4': 'Converts the value on top of the stack to a 32-bit integer.',
  'conv.r8': 'Converts the value on top of the stack to a 64-bit floating-point number (double).',
  call: 'Calls the method named in the instruction (resolved through a metadata token). Arguments are taken from the stack.',
  callvirt: 'Calls an instance method through an object reference, checking for null first; used for most instance calls in C#.',
  'br.s': 'Jumps unconditionally to the target instruction (short form).',
  'blt.s': 'Pops two values and jumps to the target if the first is less than the second (short form).',
  'blt.un.s': 'Like blt.s, but compares unsigned integers or unordered floating-point values.',
};

const families: [RegExp, (m: RegExpMatchArray) => string][] = [
  [
    /^ldarg\.(\d)$/,
    (m) => `Pushes argument ${m[1]} onto the evaluation stack${m[1] === '0' ? ' (in an instance method, argument 0 is "this")' : ''}.`,
  ],
  [/^ldloc\.(\d)$/, (m) => `Pushes local variable ${m[1]} onto the evaluation stack.`],
  [/^stloc\.(\d)$/, (m) => `Pops the top of the evaluation stack into local variable ${m[1]}.`],
  [/^ldc\.i4\.(\d|m1)$/, (m) => `Pushes the integer constant ${m[1] === 'm1' ? -1 : m[1]} onto the stack (one-byte encoding).`],
];

export function explainOpcode(op: string): string | undefined {
  if (exact[op]) return exact[op];
  for (const [re, f] of families) {
    const m = op.match(re);
    if (m) return f(m);
  }
  return undefined;
}
