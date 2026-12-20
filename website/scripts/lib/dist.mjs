import { readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { WEBSITE_DIR } from './content-sources.mjs';

/** True when a script was called with --review (operate on dist-review/). */
export const REVIEW = process.argv.includes('--review');
// LAB_DIST_DIR points the checks at another folder (used by scripts/test-publication-safeguards.mjs).
export const DIST = process.env.LAB_DIST_DIR
  ? path.resolve(process.env.LAB_DIST_DIR)
  : path.join(WEBSITE_DIR, REVIEW ? 'dist-review' : 'dist');
export const BASE = '/CSharp-DotNet-Programming/';

export function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

export const rel = (p) => path.relative(DIST, p).split(path.sep).join('/');
