// Shared by the licence scripts: the inventory, and the check that the built output carries the notices.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { WEBSITE_DIR } from './content-sources.mjs';

export const loadInventory = () => JSON.parse(readFileSync(path.join(WEBSITE_DIR, 'licences', 'third-party.json'), 'utf8')).components;

export const licenceTextFile = (c) => path.join(WEBSITE_DIR, 'licences', 'texts', `${c.package.replace(/^@/, '').replace('/', '-')}.txt`);

const unescapeHtml = (s) =>
  s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;|&#34;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');

/**
 * @param {string} dist output folder
 * @param {string[]} files output files, relative, with forward slashes
 * @param {string[]} bundled npm packages found in the browser scripts (recorded during the build)
 */
export function checkNotices(dist, files, bundled) {
  const errors = [];
  const inventory = loadInventory();
  const listed = new Set(inventory.map((c) => c.package));
  // "@astrojs/react-renderer" is the virtual module of the React integration.
  for (const name of bundled)
    if (!listed.has(name.replace(/^@astrojs\/react-renderer$/, '@astrojs/react')))
      errors.push(`Bundled package has no licence entry in licences/third-party.json: ${name}`);
  for (const f of files) {
    const font = /(?:^|\/)([a-z-]+?)-(?:cyrillic|greek|latin|vietnamese)[a-z-]*\.[\w-]+\.woff2$/.exec(f);
    if (f.endsWith('.woff2') && !(font && listed.has(`@fontsource-variable/${font[1]}`))) errors.push(`Font without a licence entry: ${f}`);
    if (/^pagefind\/.*(-ui|highlight)\.(js|css)$/.test(f))
      errors.push(`Unused Pagefind interface file (carries further third-party code): ${f}`);
  }
  const page = path.join(dist, 'licences', 'index.html');
  if (!existsSync(page)) return [...errors, 'Third-party notices page (licences/) is missing from the output.'];
  const html = unescapeHtml(readFileSync(page, 'utf8').replace(/\r\n/g, '\n'));
  for (const c of inventory) {
    const text = readFileSync(licenceTextFile(c), 'utf8').replace(/\r\n/g, '\n').trim();
    if (!html.includes(text)) errors.push(`Notices page does not carry the full licence text of ${c.package}.`);
    if (!html.includes(c.version)) errors.push(`Notices page does not name version ${c.version} of ${c.package}.`);
  }
  return errors;
}
