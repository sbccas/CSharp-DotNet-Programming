// Captures genuine screenshots of Lab L01 (all modules and key states) from the LOCAL REVIEW build.
// Prerequisite: npm run build:review. Usage: npm run screenshots:lab
// Set PW_CHROME_PATH to use an installed Chrome. Output: docs/screenshots/phase-1c/*.webp (lossless).
// Every image shows the review-build banner and the lab's simulation notice as they appear on the page.
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { REPO_ROOT, WEBSITE_DIR } from './lib/content-sources.mjs';

const PORT = 4331;
const OUT = path.join(REPO_ROOT, 'docs', 'screenshots', 'phase-1c');
const URL_BASE = `http://127.0.0.1:${PORT}/CSharp-DotNet-Programming/`;
const LAB = 'labs/l01/';
const save = (buf, name) =>
  sharp(buf)
    .webp({ lossless: true, effort: 6 })
    .toFile(path.join(OUT, `${name}.webp`));

const next = async (page, n) => {
  for (let i = 0; i < n; i++) await page.getByRole('button', { name: 'Next step' }).click();
};
const step = (page, i) => page.locator('[data-step-select]').selectOption(String(i));

/** [name, path, width, theme, action] */
const SHOTS = [
  ['overview', LAB, 1280, 'light'],
  ['overview', LAB, 1280, 'dark'],
  ['overview', LAB, 360, 'light'],
  ['a-compilation-start', `${LAB}compilation/`, 1280, 'light'],
  ['a-compilation-compile', `${LAB}compilation/`, 1280, 'dark', (p) => next(p, 1)],
  ['a-compilation-jit', `${LAB}compilation/`, 1280, 'light', (p) => step(p, 6)],
  [
    'a-compilation-native-method',
    `${LAB}compilation/`,
    1280,
    'light',
    async (p) => {
      await p.locator('[data-example-picker] label', { hasText: 'Method invocation' }).click();
      const options = await p.locator('[data-step-select] option').allTextContents();
      await step(
        p,
        options.findIndex((t) => /Native machine code/.test(t)),
      );
    },
  ],
  [
    'a-compilation-classlib-execution',
    `${LAB}compilation/`,
    1280,
    'dark',
    async (p) => {
      await p.locator('[data-example-picker] label', { hasText: 'Class library invocation' }).click();
      await step(p, 11);
      await p.getByLabel('Show advanced detail').check();
    },
  ],
  ['a-compilation-output', `${LAB}compilation/`, 1280, 'light', (p) => step(p, 9)],
  ['a-compilation', `${LAB}compilation/`, 360, 'light', (p) => step(p, 6)],
  ['b-clr-host', `${LAB}clr/`, 1280, 'light'],
  [
    'b-clr-gc-advanced',
    `${LAB}clr/`,
    1280,
    'dark',
    async (p) => {
      await p.locator('[data-component="gc"]').click();
      await p.getByLabel('Show advanced detail').check();
    },
  ],
  ['b-clr', `${LAB}clr/`, 360, 'light', (p) => p.locator('[data-component="jit"]').click()],
  ['c-cts-cls', `${LAB}cts-cls/`, 1280, 'light'],
  [
    'c-cts-cls-not-cls-uint',
    `${LAB}cts-cls/`,
    1280,
    'dark',
    async (p) => {
      await p.getByRole('button', { name: 'Not CLS-compliant' }).click();
      await p.locator('[data-cts-row="uint"] button').click();
      await p.locator('[data-cls-warnings] button', { hasText: 'CS3001' }).click();
    },
  ],
  ['c-cts-cls', `${LAB}cts-cls/`, 360, 'light'],
  ['d-languages-csharp', `${LAB}languages/`, 1280, 'light'],
  ['d-languages-vb', `${LAB}languages/`, 1280, 'dark', (p) => p.getByRole('tab', { name: 'Visual Basic' }).click()],
  ['d-languages-fsharp', `${LAB}languages/`, 1280, 'light', (p) => p.getByRole('tab', { name: 'F#' }).click()],
  ['d-languages', `${LAB}languages/`, 360, 'light'],
  ['e-assembly-source-to-il', `${LAB}assembly-il/`, 1280, 'light', (p) => p.locator('[data-code-view] [data-line="13"] button').click()],
  [
    'e-assembly-il-to-source',
    `${LAB}assembly-il/`,
    1280,
    'dark',
    (p) => p.locator('[data-il-view] [data-offset="IL_001a"] button').click(),
  ],
  [
    'e-assembly-classlib-manifest',
    `${LAB}assembly-il/`,
    1280,
    'light',
    async (p) => {
      await p.locator('[data-assembly-example]').selectOption('classlib');
      await p.getByRole('tab', { name: 'Manifest' }).click();
      await p.getByLabel('Show advanced detail').check();
    },
  ],
  ['e-assembly-metadata', `${LAB}assembly-il/`, 1280, 'light', (p) => p.getByRole('tab', { name: 'Metadata tables' }).click()],
  ['e-assembly', `${LAB}assembly-il/`, 360, 'light'],
  ['lesson-1-6-lab-links', 'unit-1/1-6-microsoft-intermediate-language/', 1280, 'light'],
  ['labs-page-review', 'labs/', 1280, 'light'],
];

mkdirSync(OUT, { recursive: true });
const server = spawn(process.execPath, [path.join(WEBSITE_DIR, 'scripts', 'serve-dist.mjs'), '--review', String(PORT)], {
  stdio: 'ignore',
});
await new Promise((r) => setTimeout(r, 800));
const browser = await chromium.launch({ executablePath: process.env.PW_CHROME_PATH || undefined });
let count = 0;
try {
  for (const [name, p, w, theme, action] of SHOTS) {
    const ctx = await browser.newContext({
      viewport: { width: w, height: w < 768 ? 780 : 900 },
      colorScheme: theme,
      reducedMotion: 'reduce',
      ...(w < 768 ? { isMobile: true, hasTouch: true } : {}),
    });
    const page = await ctx.newPage();
    await page.goto(URL_BASE + p, { waitUntil: 'networkidle' });
    await page
      .locator('astro-island[ssr]')
      .first()
      .waitFor({ state: 'detached', timeout: 10000 })
      .catch(() => {});
    await page.evaluate(() => document.fonts.ready);
    if (action) await action(page);
    await page.waitForTimeout(200);
    await page.evaluate(() => window.scrollTo(0, 0));
    await save(await page.screenshot({ fullPage: true }), `${name}-${w}-${theme}`);
    count++;
    await ctx.close();
  }
} finally {
  await browser.close();
  server.kill();
}
console.log(`Captured ${count} screenshots in ${path.relative(REPO_ROOT, OUT)}`);
