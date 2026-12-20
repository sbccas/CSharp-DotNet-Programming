// Builds the local review site into dist-review/ (draft lessons included, all pages noindex).
// Cross-platform replacement for `LAB_BUILD_MODE=review astro build`.
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { WEBSITE_DIR } from './lib/content-sources.mjs';

const env = { ...process.env, LAB_BUILD_MODE: 'review' };
const run = (args) => {
  const r = spawnSync(process.execPath, args, { cwd: WEBSITE_DIR, env, stdio: 'inherit' });
  if (r.status !== 0) process.exit(r.status ?? 1);
};
run([path.join('scripts', 'validate-syllabus.mjs')]);
run([path.join('scripts', 'check-content-sources.mjs')]);
run([path.join('scripts', 'validate-notes.mjs')]);
run([path.join('scripts', 'third-party-notices.mjs')]);
// --force: rendered lessons are cached by note text only, but also depend on inlined diagrams and the build mode.
run([path.join('node_modules', 'astro', 'bin', 'astro.mjs'), 'build', '--force']);
run([path.join('scripts', 'check-dist.mjs'), '--review']);
console.log('\nReview build ready: npm run preview:review, then open http://127.0.0.1:4321/CSharp-DotNet-Programming/');
