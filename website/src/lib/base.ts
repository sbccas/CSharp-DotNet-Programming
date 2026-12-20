/**
 * Base-path helpers. The site is served from a project path
 * (/CSharp-DotNet-Programming/), so every internal link must go through
 * withBase(). joinBase() is pure so it can be unit tested without Astro.
 */
export function joinBase(base: string, path = ''): string {
  const b = base.endsWith('/') ? base : `${base}/`;
  const p = path.replace(/^\/+/, '');
  return `${b}${p}`;
}

export function withBase(path = ''): string {
  return joinBase(import.meta.env.BASE_URL, path);
}

/** Strip the base path from a pathname (used for active-nav detection). */
export function stripBase(base: string, pathname: string): string {
  const b = base.endsWith('/') ? base : `${base}/`;
  if (pathname.startsWith(b)) return `/${pathname.slice(b.length)}`;
  if (`${pathname}/` === b) return '/';
  return pathname;
}
