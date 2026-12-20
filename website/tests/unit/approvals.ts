import { readFileSync } from 'node:fs';
import path from 'node:path';
import { REPO_ROOT } from '../../scripts/lib/content-sources.mjs';

/** Items with a recorded faculty approval (docs/tools/apply-approval.mjs). A flag without a record fails the tests. */
const record = JSON.parse(readFileSync(path.join(REPO_ROOT, 'docs', 'release', 'approvals.json'), 'utf8')) as {
  approvals: { item: string }[];
};
const items = new Set(record.approvals.map((a) => a.item));

export const recorded = (item: string) => items.has(item);
export const statusFor = (item: string) => (items.has(item) ? 'approved' : 'draft');
