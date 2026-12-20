/**
 * C# number behaviour for the simulations. JavaScript has only 64-bit floating-point numbers and
 * BigInt, so every C# type that behaves differently is computed explicitly here: wrapping int,
 * exact long and decimal (BigInt), float (rounded to 32 bits) and the text C# prints for each.
 * Checked against real runs in tests/unit/lab-memory-verification.test.ts.
 */

export const INT_MIN = -2147483648;
export const INT_MAX = 2147483647;
export const LONG_MAX = 9223372036854775807n;

/** int arithmetic without overflow checking: keep the low 32 bits (two's complement). */
export const wrapInt = (v: bigint): number => Number(BigInt.asIntN(32, v));
export const fitsInt = (v: bigint): boolean => v >= BigInt(INT_MIN) && v <= BigInt(INT_MAX);
/** Unchecked (byte) cast of a whole number: keep the low 8 bits. */
export const toByte = (v: number): number => Number(BigInt.asUintN(8, BigInt(v)));

/** Integer division and remainder: the quotient is truncated towards zero. */
export const intDiv = (a: number, b: number): number => Math.trunc(a / b) + 0;
export const intRem = (a: number, b: number): number => (a % b) + 0;

/** Fixed-width binary text of a whole number (two's complement), in groups of eight. */
export function bitsOf(v: number | bigint, width: number): string {
  const s = BigInt.asUintN(width, BigInt(v)).toString(2).padStart(width, '0');
  return s.replace(/(.{8})(?=.)/g, '$1 ');
}

/**
 * Text of a double as Console.WriteLine prints it: the shortest decimal digits that read back as the
 * same value. JavaScript uses the same rule; the formats differ only for very large or very small
 * magnitudes (exponents), which these labs do not use, so such values are refused.
 */
export function doubleText(v: number): string {
  if (v !== 0 && (Math.abs(v) >= 1e15 || Math.abs(v) < 1e-4)) throw new Error(`double ${v} is outside the range of this formatter`);
  return Object.is(v, -0) ? '-0' : String(v);
}

/** Text of a float: the shortest decimal digits that round back to the same 32-bit value. */
export function floatText(v: number): string {
  const f = Math.fround(v);
  for (let digits = 1; digits <= 9; digits++) {
    const t = Number(f.toPrecision(digits));
    if (Math.fround(t) === f) return doubleText(t);
  }
  return doubleText(f);
}

/** Exact decimal value: an integer number of 10^-scale units, like System.Decimal. */
export interface Dec {
  units: bigint;
  scale: number;
}
export function dec(text: string): Dec {
  const m = /^(-?)(\d+)(?:\.(\d+))?$/.exec(text);
  if (!m) throw new Error(`Not a decimal literal: ${text}`);
  const units = BigInt(m[2] + (m[3] ?? ''));
  return { units: m[1] ? -units : units, scale: (m[3] ?? '').length };
}
const rescale = (a: Dec, scale: number): bigint => a.units * 10n ** BigInt(scale - a.scale);
export function decAdd(a: Dec, b: Dec): Dec {
  const scale = Math.max(a.scale, b.scale);
  return { units: rescale(a, scale) + rescale(b, scale), scale };
}
export function decEquals(a: Dec, b: Dec): boolean {
  const scale = Math.max(a.scale, b.scale);
  return rescale(a, scale) === rescale(b, scale);
}
/** Like decimal.ToString(): trailing zeros of the scale are kept (1.50 stays 1.50). */
export function decText(a: Dec): string {
  const neg = a.units < 0n;
  const s = (neg ? -a.units : a.units).toString().padStart(a.scale + 1, '0');
  const text = a.scale ? `${s.slice(0, -a.scale)}.${s.slice(-a.scale)}` : s;
  return neg ? `-${text}` : text;
}
