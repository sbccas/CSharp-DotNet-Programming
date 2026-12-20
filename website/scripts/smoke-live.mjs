// Post-deployment smoke test of a served production site. Read only: it sends GET requests and changes nothing.
//
//   node scripts/smoke-live.mjs https://<owner>.github.io/CSharp-DotNet-Programming/
//   node scripts/smoke-live.mjs http://127.0.0.1:4321/CSharp-DotNet-Programming/   (local rehearsal)
//
// It checks that
//   - every address in the sitemap answers 200, is indexable and has a title, a description and a heading;
//   - the sitemap holds only addresses of this site, and no draft, review or development address;
//   - every script, style sheet, font and image of those pages loads;
//   - an unknown address answers 404 with the site's own page;
//   - gated addresses (lesson, lab, quiz, question bank, eBook) answer 404 unless they are in the sitemap.
import { fileURLToPath } from 'node:url';

export const GATED = [
  'unit-1/1-01-overview-of-net-core/',
  'labs/l01/',
  'quiz/',
  'question-bank/unit-1/',
  'resources/ebook/',
  'review/',
  'dev/',
];
const FORBIDDEN_IN_SITEMAP = /\/(review|dev|_private|practice)(\/|$)|answer/i;

/** Returns the list of problems (empty when the site passes) and the number of pages and assets checked. */
export async function smoke(base, fetchImpl = fetch) {
  const root = new URL(base.endsWith('/') ? base : `${base}/`);
  const problems = [];
  const get = async (url) => {
    try {
      const res = await fetchImpl(url, { redirect: 'follow' });
      return { status: res.status, text: await res.text() };
    } catch (e) {
      return { status: 0, text: String(e) };
    }
  };

  const index = await get(new URL('sitemap-index.xml', root));
  if (index.status !== 200) return { problems: [`sitemap-index.xml answered ${index.status}`], pages: 0, assets: 0 };
  const locs = (xml) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]));
  const pages = [];
  for (const map of locs(index.text)) {
    // The sitemap names the public address; a local rehearsal reads the same path from the local server.
    const child = await get(new URL(map.pathname, root));
    if (child.status !== 200) problems.push(`${map.pathname} answered ${child.status}`);
    pages.push(...locs(child.text));
  }
  if (pages.length === 0) problems.push('the sitemap lists no page');

  const assets = new Set();
  const listed = new Set();
  for (const loc of pages) {
    if (!loc.pathname.startsWith(root.pathname)) {
      problems.push(`sitemap address outside the site: ${loc.href}`);
      continue;
    }
    const rest = loc.pathname.slice(root.pathname.length);
    listed.add(rest);
    if (FORBIDDEN_IN_SITEMAP.test(loc.pathname)) problems.push(`forbidden sitemap address: ${loc.pathname}`);
    const url = new URL(loc.pathname, root);
    const { status, text } = await get(url);
    if (status !== 200) {
      problems.push(`${loc.pathname} answered ${status}`);
      continue;
    }
    if (/<meta[^>]+name="robots"[^>]+noindex/i.test(text)) problems.push(`${loc.pathname} is marked noindex`);
    if (!/<title>[^<]+<\/title>/.test(text)) problems.push(`${loc.pathname} has no title`);
    if (!/<meta[^>]+name="description"[^>]+content="[^"]+"/.test(text)) problems.push(`${loc.pathname} has no description`);
    if (!/<h1[\s>]/.test(text)) problems.push(`${loc.pathname} has no heading`);
    for (const m of text.matchAll(/<(?:script|img)[^>]+src="([^"]+)"|<link[^>]+href="([^"]+\.(?:css|woff2|svg|png|ico|webmanifest))"/g)) {
      const ref = new URL(m[1] ?? m[2], url);
      if (ref.origin === url.origin) assets.add(ref.href);
    }
  }
  for (const asset of assets) {
    const { status } = await get(asset);
    if (status !== 200) problems.push(`asset ${new URL(asset).pathname} answered ${status}`);
  }

  const missing = await get(new URL('no-such-page-for-smoke-test/', root));
  if (missing.status !== 404) problems.push(`an unknown address answered ${missing.status}, not 404`);
  else if (!missing.text.includes(root.pathname)) problems.push('the 404 page is not the site page');

  for (const gated of GATED) {
    if (listed.has(gated)) continue;
    const { status } = await get(new URL(gated, root));
    if (status !== 404) problems.push(`gated address /${gated} answered ${status}, expected 404`);
  }
  return { problems, pages: pages.length, assets: assets.size };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const base = process.argv[2];
  if (!base) {
    console.error('Usage: node scripts/smoke-live.mjs <site address ending in the base path>');
    process.exit(2);
  }
  const { problems, pages, assets } = await smoke(base);
  for (const p of problems) console.log(`FAIL ${p}`);
  console.log(`Smoke test: ${pages} sitemap pages, ${assets} assets, ${problems.length} problem(s)`);
  process.exit(problems.length ? 1 : 0);
}
