import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { released } from './release-state';

/**
 * Production build (nothing published yet): My Learning exists and is honest about available
 * content; the Unit 1 quiz, Lab L01 and draft lessons are absent from pages, URLs, scripts and search.
 */
const hydrated = (page: Page) =>
  Promise.all(['astro-island[ssr]', 'fieldset[data-ready="false"]'].map((s) => expect(page.locator(s)).toHaveCount(0)));

test('My Learning shows only published content and no invented figures', async ({ page }) => {
  test.skip(released, 'asserts the unpublished state');
  await page.goto('my-learning/');
  await hydrated(page);
  await expect(page.locator('[data-my-learning="ready"]')).toHaveAttribute('data-mode', 'production');
  await expect(page.locator('[data-stat="overall"]')).toContainText('No lessons yet');
  await expect(page.locator('[data-stat="coverage"]')).toContainText('0 of 64');
  await expect(page.locator('[data-stat="labs"]')).toContainText('None yet');
  await expect(page.locator('[data-stat="quiz"]')).toContainText('None yet');
  await expect(page.locator('[data-unit-row]')).toHaveCount(5);
  await expect(page.locator('[data-continue-learning]')).toHaveCount(0);
  await expect(page.locator('[data-lab-summary], [data-quiz-table], [data-completed-lessons]')).toHaveCount(0);
  await expect(page.locator('[data-achievement]')).toHaveCount(21);
  await expect(page.locator('[data-achievement]').first()).toContainText('Becomes available when this content is published');
  await expect(page.locator('[data-privacy-note]')).toContainText('stored only in this browser');
  await expect(page.locator('[data-self-reported]')).toContainText('not certified academic results');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
});

test('main navigation links to My Learning', async ({ page, isMobile }) => {
  await page.goto('');
  if (isMobile) await page.locator('[data-mobile-nav-toggle]').click();
  await page.getByRole('link', { name: 'My Learning' }).filter({ visible: true }).first().click();
  await expect(page).toHaveURL(/\/my-learning\/$/);
});

test('the Unit 1 and Unit 2 quizzes are not in the production build', async ({ page }) => {
  test.skip(released, 'asserts the unpublished state');
  for (const p of ['quiz/unit-1/', 'quiz/unit-2/', 'quiz/']) expect((await page.goto(p))?.status(), p).toBe(404);
  for (const u of ['unit-1/', 'unit-2/']) {
    await page.goto(u);
    await expect(page.locator('[data-unit-quiz-link], [data-unit-progress]')).toHaveCount(0);
  }
});

test('production progress data never includes draft content; review data is not visible here', async ({ page }) => {
  test.skip(released, 'asserts the unpublished state');
  await page.goto('my-learning/');
  await hydrated(page);
  await page.evaluate(() =>
    localStorage.setItem(
      'c403.learning.review',
      JSON.stringify({ schema: 1, app: 'c403-learning-lab', mode: 'review', lessons: { 'c403-u1-t01': {} } }),
    ),
  );
  await page.reload();
  await hydrated(page);
  await expect(page.locator('[data-stat="overall"]')).toContainText('No lessons yet');
  await expect(page.locator('[data-achievement][data-earned="true"]')).toHaveCount(0);
  const prod = await page.evaluate(() => localStorage.getItem('c403.learning.production'));
  expect(prod).toBeNull(); // nothing to record: no lessons are published
});

test('scripts loaded in production contain no lab, quiz or answer data, and nothing is requested from other hosts', async ({ page }) => {
  const scripts: string[] = [];
  const external: string[] = [];
  page.on('response', async (r) => {
    if (!r.url().startsWith('http://127.0.0.1:')) external.push(r.url());
    else if (r.url().endsWith('.js')) scripts.push(await r.text());
  });
  for (const p of ['', 'my-learning/', 'unit-1/', 'labs/', 'syllabus/']) {
    await page.goto(p);
    await hydrated(page);
  }
  expect(external).toEqual([]);
  expect(scripts.length).toBeGreaterThan(0);
  for (const s of scripts) {
    expect(s).not.toContain('capturedWith');
    expect(s).not.toContain('data-quiz-app');
    expect(s).not.toContain('explanation');
  }
});

for (const theme of ['light', 'dark'] as const) {
  test(`axe: My Learning (${theme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
    await page.goto('my-learning/');
    await hydrated(page);
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(r.violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
  });
}
