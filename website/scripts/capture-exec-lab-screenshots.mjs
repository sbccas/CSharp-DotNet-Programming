// Captures genuine screenshots of Labs L06 and L07 from the LOCAL REVIEW build for review documents.
// Prerequisite: npm run build:review. Usage: node scripts/capture-exec-lab-screenshots.mjs
// Set PW_CHROME_PATH to use an installed Chrome. Output: docs/screenshots/phase-2b1/*.webp (lossless).
// The review build shows a "Local review build" banner on every page; it is kept in the images.
// Each simulator shot is taken at a chosen step (selected with the step list, like a student would).
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { REPO_ROOT, WEBSITE_DIR } from './lib/content-sources.mjs';

const PORT = 4331;
const OUT = path.join(REPO_ROOT, 'docs', 'screenshots', 'phase-2b1');
const URL_BASE = `http://127.0.0.1:${PORT}/CSharp-DotNet-Programming/`;
const save = async (buf, name) =>
  sharp(buf)
    .webp({ lossless: true, effort: 6 })
    .toFile(path.join(OUT, `${name}.webp`));

// [name, path, step: index | 'predict' | 'deepest' | 'last' | null, widths, fullPage]
const SHOTS = [
  ['l06-overview', 'labs/l06/', null, [1280], false],
  ['l07-overview', 'labs/l07/', null, [360], false],
  ['l06-recursion-deepest', 'labs/l06/recursion/', 'deepest', [360, 1280], true],
  ['l06-ref-out', 'labs/l06/ref-out/', 9, [1280], true],
  ['l07-nested-loops', 'labs/l07/nested-loops/', 20, [360, 1280], true],
  ['l07-if-else-predict', 'labs/l07/if-else/', 'predict', [1280], true],
  ['l07-break-continue-end', 'labs/l07/break-continue/', 'last', [360], true],
];

mkdirSync(OUT, { recursive: true });
const server = spawn(process.execPath, [path.join(WEBSITE_DIR, 'scripts', 'serve-dist.mjs'), '--review', String(PORT)], {
  stdio: 'ignore',
});
await new Promise((r) => setTimeout(r, 800));
const browser = await chromium.launch({ executablePath: process.env.PW_CHROME_PATH || undefined });
let count = 0;
const errors = [];
const open = async (w, theme, p) => {
  const ctx = await browser.newContext({
    viewport: { width: w, height: w < 768 ? 780 : 900 },
    colorScheme: theme,
    reducedMotion: 'reduce',
    ...(w < 768 ? { hasTouch: true, isMobile: true } : {}),
  });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`${p}: ${e}`));
  page.on('console', (m) => m.type() === 'error' && errors.push(`${p}: ${m.text()}`));
  await page.goto(URL_BASE + p, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  return { ctx, page };
};
const selectStep = async (page, step) => {
  if (step === null) return;
  const select = page.locator('[data-step-select]');
  await select.waitFor();
  const count = await select.locator('option').count();
  let index = step;
  if (step === 'last') index = count - 1;
  if (step === 'predict' || step === 'deepest') {
    let best = 0;
    let bestDepth = -1;
    for (let i = 0; i < count; i++) {
      await select.selectOption(String(i));
      if (step === 'predict' && (await page.locator('[data-predict]').count())) {
        best = i;
        break;
      }
      if (step === 'deepest') {
        const d = Number(await page.locator('[data-call-stack]').getAttribute('data-depth'));
        if (d > bestDepth) [best, bestDepth] = [i, d];
      }
    }
    index = best;
  }
  await select.selectOption(String(index));
};
try {
  for (const theme of ['light', 'dark']) {
    for (const [name, p, step, widths, full] of SHOTS) {
      for (const w of widths) {
        const { ctx, page } = await open(w, theme, p);
        await selectStep(page, step);
        await page.evaluate(() => window.scrollTo(0, 0));
        await save(await page.screenshot({ fullPage: full }), `${name}-${w}-${theme}`);
        count++;
        await ctx.close();
      }
    }
  }
} finally {
  await browser.close();
  server.kill();
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
}
console.log(`Captured ${count} screenshots in ${path.relative(REPO_ROOT, OUT)}`);
