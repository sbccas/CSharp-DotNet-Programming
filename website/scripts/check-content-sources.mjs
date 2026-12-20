// Validates website/content-sources.json (publication control layer 2).
import { existsSync } from 'node:fs';
import path from 'node:path';
import { approvedPaths, loadManifest, REPO_ROOT, validateManifest } from './lib/content-sources.mjs';

const m = loadManifest();
const errors = validateManifest(m);
for (const name of Object.keys(m.collections)) {
  const n = approvedPaths(m, name).length;
  console.log(`${name.padEnd(11)} root ${m.collections[name].root}/  approved entries: ${n}`);
}
for (const l of m.labs ?? []) console.log(`lab ${l.id}: ${l.approved === true ? 'approved for publication' : 'review build only'}`);
for (const a of m.assessments ?? [])
  console.log(
    `assessment ${a.id}: ${a.approved === true ? 'approved for publication' : 'review build only'}; practice answers ${existsSync(path.join(REPO_ROOT, a.answers)) ? 'present (git-ignored)' : 'not present on this machine'}`,
  );
console.log(`Total entries: ${m.entries.length}; approved: ${m.entries.filter((e) => e.approved === true).length}`);
if (errors.length) {
  console.error(`\ncontent-sources.json FAILED (${errors.length}):\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log('Content source manifest: PASS');
