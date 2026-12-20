/**
 * Schema migrations. Version 1 is the first schema, so there are no migrations yet. A future
 * version N adds MIGRATIONS[N-1] (a pure function from version N-1 to N); stored data is then
 * upgraded step by step when it is read or imported. Data from a NEWER schema than this code
 * knows is never rewritten: it is reported as incompatible and left untouched.
 */
import { SCHEMA_VERSION } from './schema';

export type Migration = (old: Record<string, unknown>) => Record<string, unknown>;
export const MIGRATIONS: Record<number, Migration> = {};

export type MigrateResult =
  | { ok: true; value: Record<string, unknown>; from: number }
  | { ok: false; reason: 'not-progress' | 'newer' | 'unsupported'; version?: number };

export function migrate(raw: unknown, target = SCHEMA_VERSION, migrations: Record<number, Migration> = MIGRATIONS): MigrateResult {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return { ok: false, reason: 'not-progress' };
  const v = (raw as Record<string, unknown>).schema;
  if (!Number.isInteger(v) || (v as number) < 1) return { ok: false, reason: 'not-progress' };
  const from = v as number;
  if (from > target) return { ok: false, reason: 'newer', version: from };
  let value = raw as Record<string, unknown>;
  for (let n = from; n < target; n++) {
    const step = migrations[n];
    if (!step) return { ok: false, reason: 'unsupported', version: from };
    value = { ...step(value), schema: n + 1 };
  }
  return { ok: true, value, from };
}
