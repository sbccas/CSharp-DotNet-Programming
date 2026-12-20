import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { released } from './release-state';

test.skip(!released, 'applies once a faculty approval is recorded');

const site = 'https://sbccas.github.io/CSharp-DotNet-Programming/';

test('every published address answers and carries no draft notice', async ({ request }) => {
  const xml = readFileSync(new URL('../../dist/sitemap-0.xml', import.meta.url), 'utf8');
  const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]!.slice(site.length));
  expect(paths.length).toBeGreaterThan(10);
  for (const p of paths) {
    const res = await request.get(p || './');
    expect(res.status(), p).toBe(200);
    expect((await res.text()).replace(/<style[\s\S]*?<\/style>/g, ''), p).not.toMatch(/data-draft-notice|data-review-build/);
  }
});

test('the home, syllabus and labs pages run without errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  for (const path of ['./', 'syllabus/', 'labs/']) {
    const res = await page.goto(path);
    expect(res?.status(), path).toBe(200);
    await expect(page.locator('astro-island[ssr], fieldset[data-ready="false"]')).toHaveCount(0);
  }
  expect(errors).toEqual([]);
});
