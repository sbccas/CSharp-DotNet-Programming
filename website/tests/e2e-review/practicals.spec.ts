import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { load } from 'js-yaml';
import { loadManifest, REPO_ROOT } from '../../scripts/lib/content-sources.mjs';
import { slugify } from '../../src/lib/slug';
import { released } from '../e2e/release-state';

/** Batch 1, Phase 2c: solved practical programs in the LOCAL REVIEW build. */
const KEY = 'c403.learning.review';
const PRACTICALS = loadManifest()
  .entries.filter((e) => e.collection === 'practicals')
  .map((e) => {
    const m = load(readFileSync(path.join(REPO_ROOT, e.path), 'utf8')) as {
      id: string;
      number: string;
      title: string;
      topics: string[];
      projectType: string;
      sourceFiles: string[];
      runs: { expectedOutputFile: string }[];
    };
    return { ...m, dir: path.dirname(path.join(REPO_ROOT, e.path)), path: `practicals/${m.id}-${slugify(m.title)}/` };
  });
const text = (f: string) => readFileSync(f, 'utf8').replace(/\r\n/g, '\n').trimEnd();
const noOverflow = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
const ready = (page: Page) =>
  Promise.all(['astro-island[ssr]', 'fieldset[data-ready="false"]'].map((s) => expect(page.locator(s)).toHaveCount(0)));

test('the practicals page lists every program with an honest notice', async ({ page }) => {
  await page.goto('practicals/');
  await expect(page.locator('[data-practicals-notice]')).toContainText('not an official or university-approved practical list');
  await expect(page.locator('[data-practicals-list] li')).toHaveCount(PRACTICALS.length);
  // One section per first (main) topic of Units 2 to 4; mini projects are listed separately.
  const mainTopics = new Set(PRACTICALS.filter((p) => !p.id.startsWith('mp-')).map((p) => p.topics[0]));
  await expect(page.locator('[data-practicals-list] section')).toHaveCount(mainTopics.size);
  await noOverflow(page);
});

for (const p of PRACTICALS)
  test(`${p.number} shows the exact source and the stored output`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    const res = await page.goto(p.path);
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveText(p.title);
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
    await expect(page.locator(released ? '[data-practice-notice]' : '[data-draft-notice]')).toContainText(
      'not part of an official or university-approved practical list',
    );
    for (const id of ['problem', 'objectives', 'approach', 'program', 'output', 'explanation', 'mistakes', 'variations', 'lessons'])
      await expect(page.locator(`h2#${id}`)).toBeVisible();
    // The database setup scripts are folded in their own block and are not program sources.
    const shown = await page
      .locator('pre.astro-code')
      .evaluateAll((els) => els.filter((e) => !e.closest('details')).map((e) => e.textContent));
    expect(shown).toEqual(p.sourceFiles.map((f) => text(path.join(p.dir, f))));
    const outputs = await page.locator('.expected-output code').evaluateAll((els) => els.map((e) => e.textContent));
    expect(outputs).toEqual(p.runs.map((r) => text(path.join(p.dir, r.expectedOutputFile))));
    await noOverflow(page);
    expect(errors).toEqual([]);
  });

test('opening a practical records nothing; the mark is explicit, stored and shown in My Learning', async ({ page }) => {
  await page.goto(PRACTICALS[0].path);
  await ready(page);
  await expect(page.locator('[data-activity-progress="open"]')).toBeVisible();
  expect(await page.evaluate((k) => localStorage.getItem(k), KEY)).toBeNull();
  await page.locator('[data-activity-toggle]').click();
  await expect(page.locator('[data-activity-progress="done"]')).toBeVisible();
  const stored = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), KEY);
  expect(stored).toMatchObject({ schema: 1, mode: 'review' });
  expect(Object.keys(stored.activities)).toEqual(['p2-01']);
  await page.goto('my-learning/');
  await ready(page);
  await expect(page.locator('[data-activities="practicals"] [data-activities-count]')).toHaveText(
    `1 of ${PRACTICALS.filter((p) => !p.id.startsWith('mp-')).length} marked as done.`,
  );
  await expect(page.locator('[data-stat="overall"]')).toContainText('0 of 64 available lessons complete');
  await noOverflow(page);
});

test('lessons and the unit page link to the programs of their topic', async ({ page }) => {
  await page.goto('unit-2/2-5-control-array/');
  await expect(page.locator('[data-lesson-practicals] li')).toHaveCount(3);
  await page.locator('[data-lesson-practicals] a').first().click();
  await expect(page.locator('h1')).toHaveText('Calculator keypad with a button array');
  await expect(page.locator('figure img')).toBeVisible();
  await page.goto('unit-2/');
  await expect(page.locator('[data-unit-practicals-link]')).toContainText(
    `${PRACTICALS.filter((p) => p.id.startsWith('p2-')).length} solved practice programs`,
  );
});

for (const theme of ['light', 'dark'] as const)
  for (const url of ['practicals/', PRACTICALS[13].path, PRACTICALS[31].path])
    test(`axe: ${url} (${theme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      await page.goto(url);
      if (url !== 'practicals/') await ready(page);
      const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      expect(r.violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
    });
