// Captures genuine screenshots of the built site for review documents.
// Prerequisite: npm run build. Usage: node scripts/capture-screenshots.mjs
// Set PW_CHROME_PATH to use an installed Chrome. Output: docs/screenshots/phase-1a/*.webp
// (lossless WebP keeps the repository small without altering what was rendered).
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { REPO_ROOT, WEBSITE_DIR } from './lib/content-sources.mjs';

const PORT = 4329;
const OUT = path.join(REPO_ROOT, 'docs', 'screenshots', 'phase-1a');
const URL_BASE = `http://127.0.0.1:${PORT}/CSharp-DotNet-Programming/`;
const WIDTHS = [360, 768, 1280, 1920];
const THEMES = ['light', 'dark'];
// [slug, path, widths]
/** Save a Playwright screenshot buffer as lossless WebP. */
const save = async (buf, name) =>
  sharp(buf)
    .webp({ lossless: true, effort: 6 })
    .toFile(path.join(OUT, `${name}.webp`));

const SHOTS = [
  ['home', '', WIDTHS],
  ['syllabus', 'syllabus/', [360, 1280]],
  ['unit-3', 'unit-3/', [360, 1280]],
  ['lesson-framework-sample', 'dev/lesson-framework-sample/', [360, 1280]],
  ['404', 'does-not-exist/', [1280]],
];

mkdirSync(OUT, { recursive: true });
const server = spawn(process.execPath, [path.join(WEBSITE_DIR, 'scripts', 'serve-dist.mjs'), String(PORT)], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
const browser = await chromium.launch({ executablePath: process.env.PW_CHROME_PATH || undefined });
let count = 0;
try {
  for (const theme of THEMES) {
    for (const [slug, p, widths] of SHOTS) {
      for (const w of widths) {
        const ctx = await browser.newContext({
          viewport: { width: w, height: w < 768 ? 780 : 900 },
          colorScheme: theme,
          reducedMotion: 'reduce',
        });
        const page = await ctx.newPage();
        await page.goto(URL_BASE + p, { waitUntil: 'networkidle' });
        await page.evaluate(() => document.fonts.ready);
        await save(await page.screenshot({ fullPage: true }), `${slug}-${w}-${theme}`);
        count++;
        await ctx.close();
      }
    }
  }
  // Interactive states (desktop light and mobile dark).
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: 'light' });
  const page = await ctx.newPage();
  await page.goto(URL_BASE, { waitUntil: 'networkidle' });
  await page.locator('[data-search-open]').click();
  await page.getByRole('searchbox', { name: 'Search query' }).fill('DataAdepter');
  await page.locator('[data-search-results] a').first().waitFor();
  await save(await page.screenshot(), 'search-1280-light');
  count++;
  await ctx.close();
  const m = await browser.newContext({ viewport: { width: 360, height: 780 }, colorScheme: 'dark', hasTouch: true, isMobile: true });
  const mp = await m.newPage();
  await mp.goto(URL_BASE, { waitUntil: 'networkidle' });
  await mp.locator('[data-mobile-nav-toggle]').click();
  await save(await mp.screenshot(), 'mobile-nav-360-dark');
  count++;
  await m.close();
} finally {
  await browser.close();
  server.kill();
}
console.log(`Captured ${count} screenshots in ${path.relative(REPO_ROOT, OUT)}`);
