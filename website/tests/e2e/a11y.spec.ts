import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const ISLANDS = 'astro-island[ssr], fieldset[data-ready="false"]';

const PAGES = ['', 'syllabus/', 'unit-1/', 'unit-3/', 'unit-5/', 'labs/', 'practicals/', 'about/', 'licences/', 'missing-page/'];

for (const theme of ['light', 'dark'] as const) {
  for (const path of PAGES) {
    test(`axe: /${path} (${theme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      const summary = results.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length} node(s) - ${v.nodes[0]?.target.join(' ')}`);
      expect(summary).toEqual([]);
    });
  }
}

test('search dialog has no accessibility violations when open', async ({ page }) => {
  await page.goto('');
  await expect(page.locator(ISLANDS)).toHaveCount(0);
  await page.locator('[data-search-open]').click();
  await page.getByRole('searchbox', { name: 'Search query' }).fill('control');
  await expect(page.locator('[data-search-results] a').first()).toBeVisible();
  const results = await new AxeBuilder({ page }).include('dialog').withTags(['wcag2a', 'wcag2aa']).analyze();
  expect(results.violations.map((v) => v.id)).toEqual([]);
});
