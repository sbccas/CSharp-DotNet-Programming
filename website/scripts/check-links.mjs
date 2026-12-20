// Internal link checker for the built site. Resolves every href/src under the
// base path to a file in dist/ and verifies #fragment targets exist.
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { BASE, DIST, rel, walk } from './lib/dist.mjs';

const pages = walk(DIST).filter((f) => f.endsWith('.html'));
const idCache = new Map();
const ids = (file) => {
  if (!idCache.has(file)) idCache.set(file, new Set([...readFileSync(file, 'utf8').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  return idCache.get(file);
};

function resolve(urlPath) {
  const p = decodeURIComponent(urlPath.slice(BASE.length));
  const target = path.join(DIST, p);
  if (p === '' || p.endsWith('/')) return path.join(target, 'index.html');
  if (existsSync(target) && statSync(target).isFile()) return target;
  return null;
}

const errors = [];
let checked = 0;
for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  for (const m of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const raw = m[1];
    if (/^(https?:|mailto:|data:|javascript:)/.test(raw)) continue;
    checked++;
    const [urlPath, frag] = raw.split('#');
    let file;
    if (urlPath === '') file = page;
    else if (!urlPath.startsWith(BASE)) {
      errors.push(`${rel(page)}: link outside base path: ${raw}`);
      continue;
    } else file = resolve(urlPath);
    if (!file || !existsSync(file)) {
      errors.push(`${rel(page)}: broken link ${raw}`);
      continue;
    }
    if (frag && file.endsWith('.html') && !ids(file).has(frag)) errors.push(`${rel(page)}: missing anchor ${raw}`);
  }
}
console.log(`Checked ${checked} internal links across ${pages.length} pages.`);
if (errors.length) {
  console.error(`\nLink check FAILED (${errors.length}):\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log('Internal link check: PASS');
