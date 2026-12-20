import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import syllabus from '../../../1_Syllabus/syllabus.json' with { type: 'json' };
import { lessonSlug } from '../../src/lib/slug';
import { released } from '../e2e/release-state';

const UNIT1 = syllabus.units.find((u) => u.number === 1)!.topics;
const LESSONS = UNIT1.map((t) => ({ ...t, path: `unit-1/${lessonSlug(t.code, t.officialTitle)}/` }));
const REPRESENTATIVE = [LESSONS[2], LESSONS[5], LESSONS[10]]; // 1.3 CLR, 1.6 MSIL, 1.11 appsettings.json

test('review index lists every Unit 1 lesson with its status and is not indexable', async ({ page }) => {
  await page.goto('review/');
  await expect(page.locator('[data-review-build]')).toBeVisible();
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
  for (const l of LESSONS) await expect(page.locator(`a[href$="/${l.path}"]`).first()).toBeVisible();
});

for (const l of LESSONS) {
  test(`lesson ${l.code} renders as a draft review page`, async ({ page, isMobile }) => {
    const res = await page.goto(l.path);
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveText(l.officialTitle);
    await expect(page).toHaveTitle(new RegExp(`^${l.code.replace('.', '\\.')} `));
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
    await expect(page.locator('link[rel=canonical]')).toHaveCount(0);
    await expect(page.locator('[data-review-build]')).toBeVisible();
    if (released) await expect(page.locator('[data-draft-notice]')).toHaveCount(0);
    else await expect(page.locator('[data-draft-notice]')).toContainText(/Draft|In review/);
    await expect(page.locator('[data-code-verification]')).toBeVisible();
    // Only one h1: the note's own "# 1.x Title" heading and metadata line are not repeated in the body.
    await expect(page.locator('[data-lesson-body] h1')).toHaveCount(0);
    await expect(page.locator('[data-lesson-body]')).not.toContainText('Course 403: C#.NET · Unit 1');
    // Diagram: inline, accessible SVG with a caption.
    const fig = page.locator('figure.lesson-diagram').first();
    await expect(fig.locator('svg[role="img"]')).toHaveCount(1);
    await expect(fig.locator('figcaption')).toContainText(/^Figure 1\.\d+:/);
    // Callouts are styled.
    expect(await page.locator('.lesson-callout').count()).toBeGreaterThan(1);
    // Sidebar: all 11 topics, current one marked.
    const sidebar = page.locator(isMobile ? '[data-mobile-lessons]' : '.lesson-grid__nav');
    if (isMobile) await sidebar.locator('summary').click();
    await expect(sidebar.locator('a[aria-current="page"]')).toHaveText(new RegExp(l.officialTitle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    expect(await sidebar.locator('a[href*="/unit-1/1-"]').count()).toBe(11);
    // Previous / next.
    const nav = page.locator('nav[aria-label="Lesson navigation"]');
    await expect(nav).toBeVisible();
    // No horizontal page overflow (wide diagrams and code scroll inside their own box).
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test('previous and next links follow the official topic order', async ({ page }) => {
  await page.goto(LESSONS[0].path);
  for (let i = 1; i < LESSONS.length; i++) {
    await page.locator(`a[href$="/${LESSONS[i].path}"]`).last().click();
    await expect(page.locator('h1')).toHaveText(LESSONS[i].officialTitle);
  }
});

test('code blocks have a title bar, line numbers, an output style and a working copy button', async ({
  page,
  context,
  browserName,
  isMobile,
}) => {
  test.skip(isMobile, 'clipboard permission is tested on desktop');
  if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto(LESSONS[2].path);
  const code = page.locator('figure.code-block').first();
  await expect(code.locator('.code-block__title')).toHaveText('Program.cs');
  await expect(code.locator('pre')).toHaveAttribute('data-line-numbers', '');
  await expect(page.locator('figure.code-block--output pre[data-output]').first()).toContainText('IndexOutOfRangeException');
  const btn = code.getByRole('button', { name: 'Copy Program.cs' });
  await btn.click();
  await expect(btn).toHaveText('Copied');
  await expect(code.getByRole('status')).toHaveText(/copied/);
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain('class Program');
  expect(copied).not.toMatch(/^\s*1\s/); // line numbers are not copied
});

test('table of contents links jump to sections and highlight the current one', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop table of contents');
  await page.goto(LESSONS[3].path);
  const toc = page.locator('.lesson-grid__toc [data-toc]');
  await expect(toc).toBeVisible();
  await toc.getByRole('link', { name: 'Quick revision' }).click();
  await expect(page).toHaveURL(/#quick-revision$/);
  await expect(toc.locator('a[aria-current="location"]')).toHaveCount(1);
});

test('mobile lesson menus open, navigate and close', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile only');
  await page.goto(LESSONS[0].path);
  await expect(page.locator('.lesson-grid__nav')).toBeHidden();
  const menu = page.locator('[data-mobile-lessons]');
  await menu.locator('summary').click();
  await menu.getByRole('link', { name: /Namespaces/ }).click();
  await expect(page.locator('h1')).toHaveText('Namespaces');
  const toc = page.locator('[data-mobile-toc]');
  await toc.locator('summary').click();
  await toc.getByRole('link', { name: 'References' }).click();
  await expect(page).toHaveURL(/#references$/);
  await expect(toc).not.toHaveAttribute('open', '');
});

test('unit page links every topic to its review lesson', async ({ page }) => {
  await page.goto('unit-1/');
  await expect(page.locator('[data-lesson-link]')).toHaveCount(11);
});

test('development sample is available in the review build only, labelled and not indexable', async ({ page }) => {
  await page.goto('dev/lesson-framework-sample/');
  await expect(page.locator('[data-dev-sample-banner]')).toContainText('Development sample only');
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
  await expect(page.locator('[data-pagefind-body]')).toHaveCount(0);
});

test('review build is not crawlable and has no search index or sitemap', async ({ page }) => {
  expect(await (await page.request.get('robots.txt')).text()).toMatch(/Disallow: \/\s*$/m);
  expect((await page.request.get('sitemap-index.xml')).status()).toBe(404);
  expect((await page.request.get('pagefind/pagefind.js')).status()).toBe(404);
});

for (const theme of ['light', 'dark'] as const) {
  for (const path of ['review/', 'dev/lesson-framework-sample/', ...REPRESENTATIVE.map((l) => l.path)]) {
    test(`axe: /${path} (${theme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      // Measure the settled page. Until its island hydrates, a progress button is disabled and half transparent;
      // if it is enabled while axe is reading the page, axe reports that faded colour as a contrast failure.
      await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
      await expect(page.locator('fieldset[data-ready="false"]')).toHaveCount(0);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      const summary = results.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length} node(s) - ${v.nodes[0]?.target.join(' ')}`);
      expect(summary).toEqual([]);
    });
  }
}
