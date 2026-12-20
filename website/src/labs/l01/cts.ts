/**
 * Lab L01 CTS and CLS explorer logic. The type table comes from captured/cts.json
 * (reflection on the real .NET 10 runtime); the warnings come from the captured build
 * of the lecture-note 1.05 program (captured/cls.json).
 */
import type { CtsRow } from './data';

export type CtsFilter = 'all' | 'value' | 'reference' | 'not-cls';

export const CTS_FILTERS: { id: CtsFilter; label: string }[] = [
  { id: 'all', label: 'All built-in types' },
  { id: 'value', label: 'Value types' },
  { id: 'reference', label: 'Reference types' },
  { id: 'not-cls', label: 'Not CLS-compliant' },
];

export function filterCts(rows: CtsRow[], f: CtsFilter): CtsRow[] {
  switch (f) {
    case 'value':
      return rows.filter((r) => r.category === 'value type');
    case 'reference':
      return rows.filter((r) => r.category === 'reference type');
    case 'not-cls':
      return rows.filter((r) => !r.clsCompliant);
    default:
      return rows;
  }
}

/** Size as a learner should read it ("4 bytes", "platform-dependent", "not fixed"). */
export function sizeText(r: CtsRow): string {
  if (r.managedSizeBytes !== null) return `${r.managedSizeBytes} byte${r.managedSizeBytes === 1 ? '' : 's'}`;
  if (r.category === 'value type') return 'platform-dependent (4 bytes on 32-bit, 8 on 64-bit)';
  return 'reference (object size varies)';
}

/** CLS-compliant alternatives as listed in Microsoft Learn, "Language independence and language-independent components". */
const CLS_ALTERNATIVE: Record<string, string> = {
  'System.SByte': 'short (System.Int16)',
  'System.UInt16': 'int (System.Int32)',
  'System.UInt32': 'long (System.Int64)',
  'System.UInt64': 'long (System.Int64, may overflow), System.Numerics.BigInteger or double (System.Double)',
  'System.UIntPtr': 'nint (System.IntPtr)',
};
export const clsAlternative = (type: string): string | undefined => CLS_ALTERNATIVE[type];

export interface CompilerWarning {
  file: string;
  line: number;
  column: number;
  code: string;
  message: string;
}

/** Parse "Program.cs(11,16): warning CS3005: message" lines from a captured build. */
export function parseWarnings(lines: string[]): CompilerWarning[] {
  return lines.flatMap((l) => {
    const m = l.match(/^(.+?)\((\d+),(\d+)\): warning (\w+): (.*)$/);
    return m ? [{ file: m[1], line: Number(m[2]), column: Number(m[3]), code: m[4], message: m[5] }] : [];
  });
}
