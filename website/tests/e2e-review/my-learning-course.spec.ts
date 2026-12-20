import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

/** My Learning across the whole course in the LOCAL REVIEW build. */
test('shows missions, a course summary and suggestions, and reflects a marked activity', async ({ page }) => {
  await page.goto('resources/exam-preparation/practical-examination-preparation/');
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
  await expect(page.locator('fieldset[data-ready="false"]')).toHaveCount(0);
  await page.locator('[data-activity-toggle]').click();
  await page.goto('my-learning/');
  await expect(page.locator('[data-my-learning="ready"]')).toBeVisible();
  await expect(page.locator('[data-mission]')).toHaveCount(7);
  await expect(page.locator('[data-achievement]')).toHaveCount(21);
  await expect(page.locator('[data-suggestion="lesson"]')).toContainText('1.1');
  await expect(page.locator('[data-course-summary]')).toContainText('0 of 64 lessons, 0 of 10 labs');
  await expect(page.locator('[data-history]')).toContainText('Practical examination preparation');
  for (const group of ['practicals', 'mini-projects', 'supplementary', 'capstone', 'exam'])
    await expect(page.locator(`[data-activities="${group}"]`)).toBeVisible();
  await expect(page.locator('[data-activities="exam"] [data-activities-count]')).toContainText('1 of 7');
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
});
