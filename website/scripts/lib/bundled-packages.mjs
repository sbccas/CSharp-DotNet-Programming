// Vite plugin: records which npm packages end up in the browser JavaScript, so the licence check can compare the
// list with licences/third-party.json instead of relying on package.json.
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

export function packageOfModule(id) {
  const parts = id.replace(/\\/g, '/').split('/node_modules/');
  if (parts.length < 2) return null;
  const [a, b] = parts[parts.length - 1].split('/');
  return a.startsWith('@') ? `${a}/${b}` : a;
}

/** @param {string} file */
export function recordBundledPackages(file) {
  const found = new Set();
  return {
    name: 'c403-record-bundled-packages',
    generateBundle(_options, bundle) {
      if (this.environment?.name !== 'client') return;
      for (const chunk of Object.values(bundle))
        if (chunk.type === 'chunk') {
          for (const id of chunk.moduleIds ?? Object.keys(chunk.modules ?? {})) {
            // Virtual helper modules of the bundler have no node_modules path.
            if (id.includes('rolldown/runtime') || id.includes('rolldown-runtime')) found.add('rolldown');
            if (id.includes('vite/preload-helper') || id.includes('vite/modulepreload-polyfill')) found.add('vite');
            const name = packageOfModule(id);
            if (name) found.add(name);
          }
          if (chunk.name === 'rolldown-runtime') found.add('rolldown');
        }
      mkdirSync(path.dirname(file), { recursive: true });
      writeFileSync(file, JSON.stringify([...found].sort(), null, 2) + '\n');
    },
  };
}
