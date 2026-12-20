// The site uses only the Pagefind search API. Its ready-made interface files are never loaded, and they bundle
// further third-party code, so they are removed from the output.
import { readdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { DIST } from './lib/dist.mjs';

const dir = path.join(DIST, 'pagefind');
for (const f of readdirSync(dir)) if (/(-ui|highlight)\.(js|css)$/.test(f)) rmSync(path.join(dir, f));
