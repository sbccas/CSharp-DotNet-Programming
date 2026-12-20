import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { released } from '../e2e/release-state';

/** Study resources, glossary, roadmap and Faculty Corner in the LOCAL REVIEW build. */
const open = async (page: Page, path: string) => {
  const res = await page.goto(path);
  expect(res?.status()).toBe(200);
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
  await expect(page.locator('fieldset[data-ready="false"]')).toHaveCount(0);
};
const clean = async (page: Page) => {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
};

for (const path of [
  'resources/',
  'resources/cheat-sheets/',
  'resources/exam-preparation/',
  'resources/faculty/',
  'resources/glossary/',
  'resources/roadmap/',
])
  test(`${path} is accessible, fits the screen and stays a draft`, async ({ page }) => {
    await open(page, path);
    await clean(page);
  });

test('there are fifteen cheat sheets and a sample one is printable', async ({ page }) => {
  await open(page, 'resources/cheat-sheets/');
  await expect(page.locator('[data-resource-list] li')).toHaveCount(15);
  await page.locator('[data-resource-list] a').first().click();
  await expect(page.locator('[data-print]')).toBeVisible();
  if (released) await expect(page.locator('[data-draft-notice]')).toHaveCount(0);
  else await expect(page.locator('[data-draft-notice]')).toBeVisible();
  await clean(page);
});

test('the glossary filters by text and unit and links to lessons', async ({ page }) => {
  await open(page, 'resources/glossary/');
  await page.locator('[data-glossary-search]').fill('sql injection');
  await expect(page.locator('[data-term]')).toHaveCount(1);
  await expect(page.locator('[data-term] a')).toHaveAttribute('href', /unit-5\//);
  await page.locator('[data-glossary-search]').fill('');
  await page.locator('[data-glossary-unit]').selectOption('4');
  await expect(page.locator('[data-glossary-count]')).toContainText(/^\d+ of \d+ terms$/);
});

test('revision and faculty tables cover all 64 topics', async ({ page }) => {
  await open(page, 'resources/exam-preparation/');
  await expect(page.locator('[data-coverage-topic]')).toHaveCount(64);
  await open(page, 'resources/faculty/');
  await expect(page.locator('[data-matrix-topic]')).toHaveCount(64);
  await expect(page.locator('[data-matrix-unit]')).toHaveCount(5);
});

test('a preparation activity is recorded only when marked, and counts on the roadmap', async ({ page }) => {
  await open(page, 'resources/exam-preparation/suggested-revision-sequence/');
  await expect(page.locator('[data-activity-progress="open"]')).toBeVisible();
  await page.locator('[data-activity-toggle]').click();
  await expect(page.locator('[data-activity-progress="done"]')).toBeVisible();
  await open(page, 'resources/roadmap/');
  await expect(page.locator('[data-stage="9"] [data-stage-progress]')).toContainText('1 of 7 activities');
});

test('the course book holds all 64 lessons, supplementary notes, glossary and bibliography as a draft', async ({ page }) => {
  await open(page, 'resources/ebook/');
  await expect(page.locator('[data-ebook-lesson]')).toHaveCount(64);
  await expect(page.locator('[data-ebook-oop]').first()).toBeVisible();
  expect(await page.locator('[data-ebook-practical]').count()).toBeGreaterThan(100);
  expect(await page.locator('[data-ebook-source]').count()).toBeGreaterThan(10);
  if (released) await expect(page.locator('[data-draft-notice]')).toHaveCount(0);
  else await expect(page.locator('[data-draft-notice]')).toContainText('Not approved course material');
  // Questions may be shown; answer files are never part of the book.
  await expect(page.locator('.ebook')).not.toContainText('mcq-answer-key');
});

test('every study document has one heading and fits a phone screen', async ({ page }) => {
  for (const group of ['cheat-sheets', 'exam-preparation', 'faculty']) {
    await open(page, `resources/${group}/`);
    const links = await page.locator('[data-resource-list] a').evaluateAll((a) => a.map((x) => x.getAttribute('href')!));
    expect(links.length).toBeGreaterThan(0);
    for (const href of links) {
      await open(page, href);
      await expect(page.locator('h1'), href).toHaveCount(1);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, href).toBeLessThanOrEqual(0);
    }
  }
});
