// Captures genuine screenshots of Unit 1 lessons from the LOCAL REVIEW build for review documents.
// Prerequisite: npm run build:review. Usage: node scripts/capture-lesson-screenshots.mjs
// Set PW_CHROME_PATH to use an installed Chrome. Output: docs/screenshots/phase-1b/*.webp (lossless).
// The review build shows a "Local review build" banner on every page; it is kept in the images.
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { REPO_ROOT, WEBSITE_DIR } from './lib/content-sources.mjs';

const PORT = 4330;
const OUT = path.join(REPO_ROOT, 'docs', 'screenshots', 'phase-1b');
const URL_BASE = `http://127.0.0.1:${PORT}/CSharp-DotNet-Programming/`;
const save = async (buf, name) =>
  sharp(buf)
    .webp({ lossless: true, effort: 6 })
    .toFile(path.join(OUT, `${name}.webp`));

// [name, path, widths, fullPage]
const SHOTS = [
  ['lesson-1-3-clr', 'unit-1/1-3-common-language-runtime/', [360, 1280], true],
  ['lesson-1-6-msil', 'unit-1/1-6-microsoft-intermediate-language/', [360, 1440], false],
  ['lesson-1-11-appsettings', 'unit-1/1-11-appsettings-json/', [360, 1280], false],
  ['review-index', 'review/', [1280], false],
  ['unit-1-review', 'unit-1/', [1280], false],
];

mkdirSync(OUT, { recursive: true });
const server = spawn(process.execPath, [path.join(WEBSITE_DIR, 'scripts', 'serve-dist.mjs'), '--review', String(PORT)], {
  stdio: 'ignore',
});
await new Promise((r) => setTimeout(r, 800));
const browser = await chromium.launch({ executablePath: process.env.PW_CHROME_PATH || undefined });
let count = 0;
const open = async (w, theme, p, extra = {}) => {
  const ctx = await browser.newContext({
    viewport: { width: w, height: w < 768 ? 780 : 900 },
    colorScheme: theme,
    reducedMotion: 'reduce',
    ...extra,
  });
  const page = await ctx.newPage();
  await page.goto(URL_BASE + p, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  return { ctx, page };
};
try {
  for (const theme of ['light', 'dark']) {
    for (const [name, p, widths, full] of SHOTS) {
      for (const w of widths) {
        const { ctx, page } = await open(w, theme, p);
        await save(await page.screenshot({ fullPage: full }), `${name}-${w}-${theme}`);
        count++;
        await ctx.close();
      }
    }
    // Close-ups: first diagram and first code block with its output (desktop).
    const { ctx, page } = await open(1280, theme, 'unit-1/1-3-common-language-runtime/');
    // Clip from a full-page capture so the sticky site header never covers the element.
    const clip = async (sel) => {
      const box = await page
        .locator(sel)
        .first()
        .evaluate((el) => {
          const r = el.getBoundingClientRect();
          return { x: r.left + window.scrollX, y: r.top + window.scrollY, width: r.width, height: r.height };
        });
      return page.screenshot({ fullPage: true, clip: box });
    };
    await save(await clip('figure.lesson-diagram'), `diagram-1-3-${theme}`);
    await save(await clip('figure.code-block'), `code-block-1-3-${theme}`);
    count += 2;
    await ctx.close();
  }
  // Mobile lesson menu open (dark) and table of contents open (light).
  for (const [theme, sel, name] of [
    ['dark', '[data-mobile-lessons]', 'mobile-lesson-menu-360-dark'],
    ['light', '[data-mobile-toc]', 'mobile-toc-360-light'],
  ]) {
    const { ctx, page } = await open(360, theme, 'unit-1/1-4-common-type-system/', { hasTouch: true, isMobile: true });
    await page.locator(`${sel} summary`).click();
    await page.locator(sel).scrollIntoViewIfNeeded();
    await save(await page.screenshot(), name);
    count++;
    await ctx.close();
  }
} finally {
  await browser.close();
  server.kill();
}
console.log(`Captured ${count} screenshots in ${path.relative(REPO_ROOT, OUT)}`);
