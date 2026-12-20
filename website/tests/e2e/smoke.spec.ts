import { expect, test } from '@playwright/test';
import { released } from './release-state';

const ISLANDS = 'astro-island[ssr], fieldset[data-ready="false"]';

const PAGES = [
  ['', /C# \.NET Learning Lab/],
  ['syllabus/', /Syllabus overview/],
  ['unit-1/', /C#\.NET and the \.NET Core/],
  ['unit-2/', /Programming in C#\.Net Core/],
  ['unit-3/', /WinForms Standard Controls/],
  ['unit-4/', /Built-In Dialog Boxes/],
  ['unit-5/', /Database Programming with ADO\.NET/],
  ['labs/', /Interactive labs/],
  ['practicals/', /Practical programs/],
  ['about/', /About this project/],
] as const;

for (const [path, heading] of PAGES) {
  test(`renders /${path} under the base path`, async ({ page }) => {
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveText(heading);
    await expect(page).toHaveTitle(/C# \.NET Learning Lab/);
    const canonical = await page.locator('link[rel=canonical]').getAttribute('href');
    expect(canonical).toBe(`https://sbccas.github.io/CSharp-DotNet-Programming/${path}`);
  });
}

test('home page shows five unit cards with official topic counts and no invented statistics', async ({ page }) => {
  await page.goto('');
  const cards = page.locator('#units article');
  await expect(cards).toHaveCount(5);
  const text = (await cards.allInnerTexts()).join(' ');
  for (const n of [11, 8, 19, 13, 13]) expect(text).toContain(`${n} official topics`);
  const body = await page.locator('body').innerText();
  expect(body).toContain('Learn. Visualize. Code. Master.');
  expect(body).not.toMatch(/\b\d[\d,]*\+?\s+(students|learners|visitors|users)\b/i);
  expect(body).not.toMatch(/testimonial/i);
});

test('syllabus lists all 64 official topics; Units 1 and 2 show draft status without links to unapproved lessons', async ({ page }) => {
  test.skip(released, 'asserts the unpublished state');
  await page.goto('syllabus/');
  const rows = page.locator('li[id^="c403-u"]');
  await expect(rows).toHaveCount(64);
  await expect(page.locator('li[id^="c403-u1-"]', { hasText: 'Draft' })).toHaveCount(11);
  await expect(page.locator('li[id^="c403-u2-"]', { hasText: 'Draft' })).toHaveCount(8);
  await expect(page.locator('[data-lesson-link]')).toHaveCount(0);
  await expect(page.locator('li[id^="c403-u"]', { hasText: 'Published' })).toHaveCount(0);
  await expect(page.locator('#supplementary')).toContainText('not part of the official topic count');
});

test('deep link with a topic anchor works on a fresh load and on reload', async ({ page }) => {
  await page.goto('unit-5/#c403-u5-t06');
  await expect(page.locator('#c403-u5-t06')).toContainText('DataAdepter');
  await expect(page.locator('#c403-u5-t06')).toBeInViewport();
  await page.reload();
  await expect(page.locator('h1')).toHaveText(/ADO\.NET/);
});

test('unknown paths show the custom 404 page', async ({ page }) => {
  const res = await page.goto('unit-9/');
  expect(res?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('Page not found');
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
});

test('draft lessons, the review index and the development sample are not in the production build', async ({ page }) => {
  test.skip(released, 'asserts the unpublished state');
  for (const p of [
    'unit-1/1-3-common-language-runtime/',
    'unit-1/1-11-appsettings-json/',
    'unit-2/2-1-data-type/',
    'unit-2/2-8-control-flow-statements/',
    'review/',
    'dev/lesson-framework-sample/',
  ]) {
    const res = await page.goto(p);
    expect(res?.status(), p).toBe(404);
  }
  await page.goto('unit-1/');
  await expect(page.locator('[data-lesson-link]')).toHaveCount(0);
  await expect(page.locator('[data-review-build]')).toHaveCount(0);
  const robots = await (await page.request.get('robots.txt')).text();
  expect(robots).not.toMatch(/Disallow: \/\s*$/m);
});

test('theme toggle switches theme and persists across pages', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('');
  await expect(page.locator(ISLANDS)).toHaveCount(0);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.locator('[data-theme-toggle]').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.goto('syllabus/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('system dark preference is respected before any choice', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('skip link moves focus to main content', async ({ page }) => {
  await page.goto('');
  await page.keyboard.press('Tab');
  const skip = page.locator('.skip-link');
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
});

test('related learning projects use the approved names and exact URLs', async ({ page }) => {
  await page.goto('');
  const section = page.locator('#related');
  await expect(section.locator('h2')).toHaveText('Related Learning Projects');
  const links = await section.locator('a').evaluateAll((as) => as.map((a) => [a.textContent?.trim(), a.getAttribute('href')]));
  expect(links).toEqual([
    ['Git & GitHub Fundamentals', 'https://sbccas.github.io/git-github-fundamentals/'],
    ['C Programming Array Lab', 'https://c-programming-array-lab.vercel.app/'],
    ['C Programming Pattern Lab', 'https://c-programming-pattern-lab.vercel.app/'],
  ]);
});

test('controls stay disabled until their island can respond', async ({ page }) => {
  let release = () => {};
  const gate = new Promise<void>((resolve) => (release = resolve));
  await page.route('**/*.js', async (route) => {
    await gate;
    await route.continue();
  });
  await page.goto('', { waitUntil: 'commit' });
  const theme = page.locator('[data-theme-toggle]');
  await expect(theme).toBeDisabled();
  release();
  await expect(theme).toBeEnabled();
});

test('the home page carries complete social metadata in its static HTML', async ({ request }) => {
  const html = await (await request.get('')).text();
  const meta = (key: string) => new RegExp(`<meta (?:name|property)="${key}" content="([^"]*)"`).exec(html)?.[1];
  const site = 'https://sbccas.github.io/CSharp-DotNet-Programming/';
  expect(html).toContain('<title>C# .NET Learning Lab | SBCCAS</title>');
  expect(html).toContain(`<link rel="canonical" href="${site}"`);
  expect(meta('og:url')).toBe(site);
  for (const key of ['og:image', 'og:image:secure_url', 'twitter:image']) expect(meta(key)).toBe(`${site}og-image.png`);
  expect(meta('og:image:width')).toBe('1200');
  expect(meta('og:image:height')).toBe('630');
  for (const key of ['description', 'og:title', 'og:description', 'og:type', 'og:site_name', 'og:image:alt', 'theme-color'])
    expect(html).toMatch(new RegExp(`<meta (?:name|property)="${key}"`));
  expect(meta('twitter:title')).toBe(meta('og:title'));
  expect(meta('twitter:description')).toBe(meta('og:description'));
  expect(html).not.toContain('localhost');
  const image = await (await request.get('og-image.png')).body();
  // The PNG header holds the pixel size: width and height at bytes 16 and 20.
  expect([image.readUInt32BE(16), image.readUInt32BE(20)]).toEqual([1200, 630]);
});
