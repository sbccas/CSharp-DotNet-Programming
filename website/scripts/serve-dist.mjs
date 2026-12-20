// Minimal static server that mimics GitHub Pages for local verification:
// serves dist/ under the project base path, resolves directory URLs to
// index.html, redirects /path to /path/, and answers unknown paths with
// dist/404.html and status 404. Usage: node scripts/serve-dist.mjs [port] [--review]
//
// The server binds to the loopback interface (127.0.0.1) only, so draft review pages are not
// reachable from other computers on the network. LAB_PREVIEW_HOST can override this on purpose.
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';
import { BASE, DIST } from './lib/dist.mjs';

const HOST = process.env.LAB_PREVIEW_HOST || '127.0.0.1';
const PORT = Number(process.argv.slice(2).find((a) => /^\d+$/.test(a)) ?? process.env.PORT ?? 4321);
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.json': 'application/json',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.wasm': 'application/wasm',
};

function send(res, file, status = 200) {
  res.writeHead(status, { 'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(res);
}

createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://127.0.0.1');
  const notFound = () => send(res, path.join(DIST, '404.html'), 404);
  if (url.pathname === BASE.slice(0, -1)) {
    res.writeHead(301, { Location: BASE });
    return res.end();
  }
  if (!url.pathname.startsWith(BASE)) return notFound();
  const rel = decodeURIComponent(url.pathname.slice(BASE.length));
  const target = path.normalize(path.join(DIST, rel));
  if (!target.startsWith(DIST)) return notFound();
  if (existsSync(target) && statSync(target).isFile()) return send(res, target);
  if (existsSync(path.join(target, 'index.html'))) {
    if (!url.pathname.endsWith('/')) {
      res.writeHead(301, { Location: `${url.pathname}/${url.search}` });
      return res.end();
    }
    return send(res, path.join(target, 'index.html'));
  }
  return notFound();
}).listen(PORT, HOST, () => console.log(`Serving ${path.basename(DIST)}/ at http://${HOST}:${PORT}${BASE}`));
