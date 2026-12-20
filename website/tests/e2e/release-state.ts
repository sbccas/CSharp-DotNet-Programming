import { readFileSync } from 'node:fs';

/**
 * True once a faculty approval is recorded. Tests that assert "nothing is published yet" then stop applying: the
 * build check and the safeguard regression still reject anything unapproved, and release.spec.ts takes over.
 */
export const released =
  (JSON.parse(readFileSync(new URL('../../../docs/release/approvals.json', import.meta.url), 'utf8')) as { approvals: unknown[] }).approvals
    .length > 0;
