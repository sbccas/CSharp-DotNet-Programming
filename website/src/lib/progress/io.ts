/** Export and import of progress as a versioned JSON file (manual portability between browsers). */
import { migrate } from './migrate';
import { LIMITS, validateState, type ProgressState, type ValidationContext } from './schema';

export function exportJson(s: ProgressState): string {
  return `${JSON.stringify(s, null, 2)}\n`;
}

export const exportFileName = (s: ProgressState, now: Date): string =>
  `csharp-learning-lab-progress-${s.mode}-${now.toISOString().slice(0, 10)}.json`;

export type ImportResult = { ok: true; state: ProgressState } | { ok: false; errors: string[] };

/**
 * Parse and strictly validate an imported file. Nothing is applied here: the caller asks the
 * student to confirm before replacing the current progress.
 */
export function parseImport(text: string, ctx: ValidationContext): ImportResult {
  if (text.length > LIMITS.bytes) return { ok: false, errors: [`The file is too large (limit ${LIMITS.bytes / 1024} KB).`] };
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, errors: ['The file is not valid JSON.'] };
  }
  const m = migrate(raw);
  if (!m.ok)
    return {
      ok: false,
      errors: [
        m.reason === 'newer'
          ? `The file was saved by a newer version of the site (progress version ${m.version}).`
          : m.reason === 'unsupported'
            ? `Progress version ${m.version} can no longer be imported.`
            : 'The file is not a C# .NET Learning Lab progress file.',
      ],
    };
  const errors = validateState(m.value, ctx);
  if (errors.length) return { ok: false, errors: errors.slice(0, 8) };
  return { ok: true, state: m.value as unknown as ProgressState };
}
