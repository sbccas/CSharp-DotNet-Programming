import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { loadManifest } from '../../scripts/lib/content-sources.mjs';
import { slugify } from '../../src/lib/slug';
import { released } from '../e2e/release-state';

/** Batch 1, Phase 2d: supplementary OOP module in the LOCAL REVIEW build. */
const KEY = 'c403.learning.review';
const MODULES = loadManifest()
  .entries.filter((e) => e.collection === 'supplementary')
  .map((e) => {
    const [code, ...rest] = e.path.split('/').pop()!.replace('.md', '').split('_');
    return { code, title: rest.join(' '), path: `oop/${code.toLowerCase()}-${slugify(rest.join(' '))}/` };
  });
const noOverflow = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
const ready = (page: Page) =>
  Promise.all(['astro-island[ssr]', 'fieldset[data-ready="false"]'].map((s) => expect(page.locator(s)).toHaveCount(0)));

test('the overview lists nine modules and says that they are not official topics', async ({ page }) => {
  await page.goto('oop/');
  await expect(page.locator('[data-oop-list] li')).toHaveCount(9);
  await expect(page.locator('[data-supplementary-notice]')).toContainText('Not an official syllabus topic');
  await noOverflow(page);
});

for (const m of MODULES)
  test(`module ${m.code} renders with notice, diagram, sidebar and navigation`, async ({ page, isMobile }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (c) => c.type() === 'error' && errors.push(c.text()));
    expect((await page.goto(m.path))?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveText(new RegExp(`^${m.title}$`, 'i'));
    await expect(page.locator('[data-supplementary-notice]')).toContainText('does not count in the syllabus coverage');
    if (released) await expect(page.locator('[data-draft-notice]')).toHaveCount(0);
    else await expect(page.locator('[data-draft-notice]')).toBeVisible();
    await expect(page.locator('figure.lesson-diagram svg[role="img"]').first()).toBeVisible();
    const nav = page.locator(isMobile ? '[data-mobile-lessons]' : '.lesson-grid__nav');
    if (isMobile) await nav.locator('summary').click();
    await expect(nav.locator('a[aria-current="page"]')).toContainText(m.code);
    await expect(page.locator('[data-lesson-progress]')).toHaveCount(0); // never an official lesson
    const hrefs = await page.locator('[data-lesson-body] a[href]').evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
    expect(hrefs.filter((h) => h.endsWith('.md'))).toEqual([]);
    for (const h of new Set(hrefs.filter((x) => x.startsWith('/')))) expect((await page.request.get(h)).status(), h).toBe(200);
    await noOverflow(page);
    expect(errors).toEqual([]);
  });

test('progress is explicit and kept apart from the official lesson figures', async ({ page }) => {
  await page.goto(MODULES[0].path);
  await ready(page);
  expect(await page.evaluate((k) => localStorage.getItem(k), KEY)).toBeNull();
  await page.locator('[data-activity-toggle]').click();
  await expect(page.locator('[data-activity-progress="done"]')).toBeVisible();
  await page.goto('my-learning/');
  await ready(page);
  await expect(page.locator('[data-activities="supplementary"]')).toContainText('not official syllabus topics');
  await expect(page.locator('[data-activities="supplementary"] [data-activities-count]')).toHaveText('1 of 9 marked as done.');
  await expect(page.locator('[data-stat="overall"]')).toContainText('0 of 64 available lessons complete');
  await expect(page.locator('[data-stat="coverage"]')).toContainText('64 of 64');
});

test('the syllabus and Unit 2 pages link to the module', async ({ page }) => {
  await page.goto('syllabus/');
  await expect(page.locator('[data-syllabus-oop-link] a')).toHaveAttribute('href', /\/oop\/$/);
  await page.goto('unit-2/');
  await expect(page.locator('[data-unit-oop-link]')).toContainText('not an official syllabus topic');
  await page.goto('unit-3/');
  await expect(page.locator('[data-unit-oop-link]')).toHaveCount(0);
});

for (const theme of ['light', 'dark'] as const)
  for (const url of ['oop/', MODULES[1].path, MODULES[8].path])
    test(`axe: ${url} (${theme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      await page.goto(url);
      if (url !== 'oop/') await ready(page);
      const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      expect(r.violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
    });
