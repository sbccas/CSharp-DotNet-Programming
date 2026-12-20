import type { APIRoute } from 'astro';
import { REVIEW_MODE } from '../config/build-mode.mjs';

/*
 * Note: crawlers only read robots.txt at a host root. On a GitHub Pages project
 * site this file sits under the project path and is advisory. Exclusion of
 * development pages is enforced by <meta name="robots" content="noindex"> and
 * by leaving them out of the sitemap and the search index.
 */
export const GET: APIRoute = ({ site }) => {
  const base = import.meta.env.BASE_URL;
  if (REVIEW_MODE) return new Response('User-agent: *\nDisallow: /\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  const sitemap = new URL(`${base}sitemap-index.xml`, site).href;
  return new Response(`User-agent: *\nDisallow: ${base}dev/\nAllow: ${base}\n\nSitemap: ${sitemap}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
