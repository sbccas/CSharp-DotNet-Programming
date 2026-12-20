// Copies the licence text of every shipped component from the installed package into licences/texts/.
//   node scripts/third-party-notices.mjs          check that the committed texts match the installed packages
//   node scripts/third-party-notices.mjs --write  refresh the committed texts
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { WEBSITE_DIR } from './lib/content-sources.mjs';
import { licenceTextFile, loadInventory } from './lib/licences.mjs';

const write = process.argv.includes('--write');
const errors = [];
for (const c of loadInventory()) {
  const dir = path.join(WEBSITE_DIR, 'node_modules', c.package);
  const installed = JSON.parse(readFileSync(path.join(dir, 'package.json'), 'utf8')).version;
  if (installed !== c.version) errors.push(`${c.package}: inventory lists ${c.version}, installed is ${installed}`);
  const sources = c.files.map((f) => path.join(dir, f));
  if (c.vendored) sources.push(path.join(WEBSITE_DIR, c.vendored));
  const text = sources.map((f) => readFileSync(f, 'utf8').replace(/\r\n/g, '\n').trim()).join('\n\n---\n\n') + '\n';
  const target = licenceTextFile(c);
  if (write) {
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, text);
  } else if (!existsSync(target) || readFileSync(target, 'utf8').replace(/\r\n/g, '\n') !== text)
    errors.push(`${c.package}: ${path.relative(WEBSITE_DIR, target)} is missing or differs from the installed package`);
}
if (errors.length) {
  console.error(`Third-party licence check FAILED:\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log(`Third-party licence texts: ${write ? 'written' : 'PASS'} (${loadInventory().length} components)`);
