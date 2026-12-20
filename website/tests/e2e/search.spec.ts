import { expect, test, type Page } from '@playwright/test';
import { released } from './release-state';

/** Wait until React islands have hydrated (Astro removes the ssr attribute). */
const hydrated = (page: Page) =>
  Promise.all(['astro-island[ssr]', 'fieldset[data-ready="false"]'].map((s) => expect(page.locator(s)).toHaveCount(0)));

test.describe('site search', () => {
  test('opens with the keyboard and finds syllabus topics', async ({ page, isMobile }) => {
    test.skip(isMobile, 'keyboard shortcut is a desktop interaction');
    await page.goto('');
    await hydrated(page);
    await page.keyboard.press('Control+k');
    const input = page.getByRole('searchbox', { name: 'Search query' });
    await expect(input).toBeFocused();
    await input.fill('DataAdepter');
    const results = page.locator('[data-search-results] a');
    await expect(results.first()).toBeVisible();
    const hrefs = await results.evaluateAll((as) => as.map((a) => a.getAttribute('href')));
    expect(hrefs.some((h) => h?.includes('/CSharp-DotNet-Programming/unit-5/'))).toBe(true);
    await page.keyboard.press('Tab');
    await page.keyboard.press('Escape');
    await expect(input).toBeHidden();
  });

  test('opens from the button on touch devices', async ({ page }) => {
    await page.goto('syllabus/');
    await hydrated(page);
    await page.locator('[data-search-open]').click();
    await page.getByRole('searchbox', { name: 'Search query' }).fill('Namespaces');
    await expect(page.locator('[data-search-results] a').first()).toBeVisible();
  });

  test('never returns the development sample, draft lessons or the 404 page', async ({ page }) => {
    test.skip(released, 'asserts the unpublished state');
    await page.goto('');
    await hydrated(page);
    await page.locator('[data-search-open]').click();
    const input = page.getByRole('searchbox', { name: 'Search query' });
    for (const q of [
      'placeholder',
      'framework sample',
      'Page not found',
      'garbage collector',
      'appsettings',
      'ldarg',
      'Developer Passport',
      'practice quiz',
    ]) {
      await input.fill(q);
      await page.waitForTimeout(400);
      const hrefs = await page.locator('[data-search-results] a').evaluateAll((as) => as.map((a) => a.getAttribute('href') ?? ''));
      expect(
        hrefs.filter(
          (h) =>
            h.includes('/dev/') ||
            h.includes('404') ||
            h.includes('/review/') ||
            h.includes('/quiz/') ||
            h.includes('/labs/l01') ||
            /\/unit-\d\/\d-\d/.test(h),
        ),
        q,
      ).toEqual([]);
    }
  });
});
