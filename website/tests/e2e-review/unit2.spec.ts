import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import syllabus from '../../../1_Syllabus/syllabus.json' with { type: 'json' };
import { lessonSlug } from '../../src/lib/slug';
import { released } from '../e2e/release-state';

/** Phase 2a: the eight Unit 2 lessons in the LOCAL REVIEW build. */
const UNIT2 = syllabus.units.find((u) => u.number === 2)!.topics;
const LESSONS = UNIT2.map((t) => ({ ...t, path: `unit-2/${lessonSlug(t.code, t.officialTitle)}/` }));
const BASE = '/CSharp-DotNet-Programming/';
const escapeRx = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const noOverflow = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);

for (const l of LESSONS) {
  test(`lesson ${l.code} renders as a draft with navigation, diagrams and valid lesson links`, async ({ page, isMobile }) => {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(e.message));
    const res = await page.goto(l.path);
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveText(l.officialTitle);
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
    if (released) await expect(page.locator('[data-draft-notice]')).toHaveCount(0);
    else await expect(page.locator('[data-draft-notice]')).toContainText('Draft');
    await expect(page.locator('[data-code-verification="verified-compat"]')).toContainText('.NET 8');
    const diagrams = page.locator('figure.lesson-diagram svg[role="img"]');
    expect(await diagrams.count()).toBeGreaterThan(0);
    for (const svg of await diagrams.all()) {
      const box = await svg.boundingBox();
      expect(box!.width).toBeGreaterThan(200);
      expect(box!.height).toBeGreaterThan(80);
    }
    const sidebar = page.locator(isMobile ? '[data-mobile-lessons]' : '.lesson-grid__nav');
    if (isMobile) await sidebar.locator('summary').click();
    await expect(sidebar.locator('a[aria-current="page"]')).toHaveText(new RegExp(escapeRx(l.officialTitle)));
    expect(await sidebar.locator('a[href*="/unit-2/2-"]').count()).toBe(8);
    await expect(page.locator('nav[aria-label="Lesson navigation"]')).toBeVisible();
    // Links between lecture notes were rewritten to lesson pages that exist.
    const hrefs = await page.locator('[data-lesson-body] a[href]').evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
    expect(hrefs.filter((h) => h.endsWith('.md'))).toEqual([]);
    const internal = [...new Set(hrefs.filter((h) => h.startsWith(BASE)))];
    expect(internal.length).toBeGreaterThan(0);
    for (const h of internal) expect((await page.request.get(h)).status(), h).toBe(200);
    await noOverflow(page);
    expect(errors).toEqual([]);
  });
}

test('previous and next links follow the official Unit 2 order', async ({ page }) => {
  await page.goto(LESSONS[0].path);
  for (let i = 1; i < LESSONS.length; i++) {
    await page.locator('nav[aria-label="Lesson navigation"] a[rel="next"]').click();
    await expect(page.locator('h1')).toHaveText(LESSONS[i].officialTitle);
  }
});

test('unit page and review index list all eight Unit 2 lessons', async ({ page }) => {
  await page.goto('unit-2/');
  await expect(page.locator('[data-lesson-link]')).toHaveCount(8);
  await page.goto('review/');
  for (const l of LESSONS) await expect(page.locator(`a[href$="/${l.path}"]`).first()).toBeVisible();
});

test('copying a Unit 2 program copies the code without line numbers', async ({ page, context, isMobile }) => {
  test.skip(isMobile, 'clipboard permission is tested on desktop');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto(LESSONS[3].path);
  const code = page.locator('figure.code-block', { hasText: 'class Program' }).first();
  await expect(code.locator('pre')).toHaveAttribute('data-line-numbers', '');
  const btn = code.getByRole('button', { name: 'Copy Program.cs' });
  await btn.click();
  await expect(btn).toHaveText('Copied');
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain('class Program');
  expect(copied).not.toMatch(/^\s*1\s/);
});

test('mobile menus move between Unit 2 lessons', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile only');
  await page.goto(LESSONS[0].path);
  const menu = page.locator('[data-mobile-lessons]');
  await menu.locator('summary').click();
  await menu.getByRole('link', { name: /Control Array/ }).click();
  await expect(page.locator('h1')).toHaveText('Control Array');
  const form = page.locator('[data-lesson-body] img[alt^="The demonstration form"]');
  await form.scrollIntoViewIfNeeded();
  await expect.poll(() => form.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
  await noOverflow(page);
});

test('Unit 2 completion uses the existing progress record, Continue Learning and My Learning', async ({ page }) => {
  const open = async (p: string) => {
    await page.goto(p);
    await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
    await expect(page.locator('fieldset[data-ready="false"]')).toHaveCount(0);
  };
  await open(LESSONS[0].path);
  await page.locator('[data-lesson-complete-toggle]').click();
  await expect(page.locator('[data-lesson-progress="complete"]')).toBeVisible();
  const state = await page.evaluate(() => JSON.parse(localStorage.getItem('c403.learning.review')!));
  expect(state.schema).toBe(1);
  expect(state.lessons['c403-u2-t01'].completedAt).toBeTruthy();
  await open(LESSONS[1].path);
  await open('');
  await expect(page.locator('[data-continue-link]')).toContainText('2.2 Variables');
  await open('unit-2/');
  await expect(page.locator('[data-unit-progress="1/8"]')).toBeVisible();
  await open('my-learning/');
  await expect(page.locator('[data-stat="overall"]')).toContainText('1 of 64 available lessons complete');
  // Unit 2 lessons do not count towards the Unit 1 achievement.
  await expect(page.locator('[data-achievement][data-earned="true"]')).toHaveCount(1);
});

for (const theme of ['light', 'dark'] as const) {
  for (const l of LESSONS) {
    test(`axe: ${l.code} (${theme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      await page.goto(l.path);
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.length} - ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
    });
  }
}
