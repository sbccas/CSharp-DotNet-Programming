// Captures genuine screenshots of Phase 1d features (progress tracking, My Learning, Unit 1 quiz,
// Developer Passport, progress management) from the LOCAL REVIEW build, plus the production
// My Learning page. Prerequisite: npm run build && npm run build:review.
// Usage: npm run screenshots:progress  (set PW_CHROME_PATH to use an installed Chrome).
// Output: docs/screenshots/phase-1d/*.webp (lossless).
//
// All progress shown is produced by scripted clicks in the real pages (no data is injected):
// lessons are opened and marked complete, Lab L01 criteria are met by using the lab, and quiz
// options are chosen by position (always the first displayed option), so scores are whatever
// that produces. Nothing here is a visual approval by the project owner.
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { REPO_ROOT, WEBSITE_DIR } from './lib/content-sources.mjs';

const OUT = path.join(REPO_ROOT, 'docs', 'screenshots', 'phase-1d');
const REVIEW_PORT = 4341;
const PROD_PORT = 4342;
const base = (port) => `http://127.0.0.1:${port}/CSharp-DotNet-Programming/`;
const R = base(REVIEW_PORT);
let count = 0;

mkdirSync(OUT, { recursive: true });
const servers = [
  spawn(process.execPath, [path.join(WEBSITE_DIR, 'scripts', 'serve-dist.mjs'), '--review', String(REVIEW_PORT)], { stdio: 'ignore' }),
  spawn(process.execPath, [path.join(WEBSITE_DIR, 'scripts', 'serve-dist.mjs'), String(PROD_PORT)], { stdio: 'ignore' }),
];
await new Promise((r) => setTimeout(r, 900));
const browser = await chromium.launch({ executablePath: process.env.PW_CHROME_PATH || undefined });

async function ready(page) {
  await page
    .locator('astro-island[ssr]')
    .first()
    .waitFor({ state: 'detached', timeout: 10000 })
    .catch(() => {});
  await page.evaluate(() => document.fonts.ready);
}
async function go(page, url) {
  await page.goto(url, { waitUntil: 'networkidle' });
  await ready(page);
}
async function shot(page, name, { theme, full = true, locator } = {}) {
  if (theme) {
    await page.emulateMedia({ colorScheme: theme });
    await page.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
  }
  if (!locator) await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(250);
  const vw = page.viewportSize().width;
  const t = await page.evaluate(() => document.documentElement.dataset.theme);
  const buf = locator ? await page.locator(locator).screenshot() : await page.screenshot({ fullPage: full });
  await sharp(buf)
    .webp({ lossless: true, effort: 6 })
    .toFile(path.join(OUT, `${name}-${vw}-${t}.webp`));
  count++;
}

try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: 'light', reducedMotion: 'reduce' });
  const page = await ctx.newPage();

  // 1. Initial state.
  await go(page, `${R}my-learning/`);
  await shot(page, '01-my-learning-initial');

  // 2. Lessons: open 1.1-1.4, mark 1.1-1.3 complete.
  await go(page, `${R}unit-1/`);
  const lessonLinks = await page.locator('main a').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
  const lessons = [...new Set(lessonLinks.filter((h) => /\/unit-1\/1-\d+/.test(h)))];
  for (const [i, href] of lessons.slice(0, 4).entries()) {
    await go(page, new URL(href, R).href);
    if (i < 3) await page.locator('[data-lesson-complete-toggle]').click();
    if (i === 0) await shot(page, '02-lesson-marked-complete', { locator: '[data-lesson-progress]' });
  }
  await shot(page, '03-lesson-not-complete', { locator: '[data-lesson-progress]' });
  await go(page, `${R}`);
  await shot(page, '04-home-continue-learning', { full: false });
  await go(page, `${R}unit-1/`);
  await shot(page, '05-unit-1-progress', { full: false });

  // 3. Lab L01: meet every criterion through the lab itself.
  await go(page, `${R}labs/l01/compilation/`);
  await page.locator('[data-step-select]').selectOption(String((await page.locator('[data-step-select] option').count()) - 1));
  await go(page, `${R}labs/l01/clr/`);
  for (const id of await page.locator('[data-component]').evaluateAll((els) => els.map((e) => e.getAttribute('data-component'))))
    await page.locator(`[data-component="${id}"]`).click();
  await shot(page, '06-lab-module-criteria', { full: false });
  await go(page, `${R}labs/l01/cts-cls/`);
  for (const b of await page.locator('[data-cls-warnings] button').all()) await b.click();
  await go(page, `${R}labs/l01/languages/`);
  for (const name of ['Visual Basic', 'F#', 'C#']) await page.getByRole('tab', { name }).click();
  await go(page, `${R}labs/l01/assembly-il/`);
  await page.locator('[data-code-view] [data-line="13"] button').click();
  await page.locator('[data-il-view] [data-offset="IL_001a"] button').click();
  await go(page, `${R}labs/l01/`);
  await shot(page, '07-lab-overview-complete', { full: false });

  // 4. Quiz.
  await go(page, `${R}quiz/unit-1/`);
  await shot(page, '08-quiz-setup');
  await page.locator('[data-mode-option="topic"]').check();
  await page.locator('[data-topic-select]').selectOption('c403-u1-t03');
  await page.locator('[data-quiz-start]').click();
  await page.locator('[data-question] label').first().click();
  await page.locator('[data-quiz-check]').click();
  await shot(page, '09-quiz-topic-practice-feedback');
  await page.locator('[data-quiz-submit]').click();
  await shot(page, '10-quiz-submit-confirmation', { full: false });
  await page.getByRole('button', { name: 'Submit', exact: true }).click();
  await page.locator('[data-quiz-new]').click();
  await page.locator('[data-mode-option="quick"]').check();
  await page.locator('[data-quiz-start]').click();
  await shot(page, '11-quiz-quick-running');
  for (let i = 0; i < 10; i++) {
    await page.locator('[data-question] label').first().click();
    if (i < 9) await page.locator('[data-quiz-next]').click();
  }
  await page.locator('[data-quiz-submit]').click();
  await page.getByRole('button', { name: 'Submit', exact: true }).click();
  await shot(page, '12-quiz-quick-results');
  await page.locator('[data-quiz-new]').click();
  await page.locator('[data-mode-option="standard"]').check();
  await page.locator('[data-quiz-start]').click();
  await shot(page, '13-quiz-standard-running', { full: false });
  await page.locator('[data-quiz-submit]').click();
  await page.getByRole('button', { name: 'Submit', exact: true }).click();
  await page.locator('[data-quiz-new]').click();
  await page.locator('[data-mode-option="complete"]').check();
  await shot(page, '14-quiz-complete-mode-setup');
  await page.locator('[data-quiz-start]').click();
  await page.locator('[data-quiz-palette] button').nth(43).click();
  await shot(page, '15-quiz-complete-running', { theme: 'dark', full: false });
  await page.emulateMedia({ colorScheme: 'light' });
  await page.evaluate(() => (document.documentElement.dataset.theme = 'light'));

  // 5. Remaining Unit 1 lessons complete -> Unit 1 achievement.
  for (const href of lessons.slice(3)) {
    await go(page, new URL(href, R).href);
    await page.locator('[data-lesson-complete-toggle]').click();
  }
  await shot(page, '16-achievement-notice', { locator: '[data-lesson-progress]' });

  // 6. Dashboard.
  await go(page, `${R}my-learning/`);
  await shot(page, '17-my-learning-dashboard');
  await shot(page, '17-my-learning-dashboard', { theme: 'dark' });
  await page.emulateMedia({ colorScheme: 'light' });
  await page.evaluate(() => (document.documentElement.dataset.theme = 'light'));
  await page.locator('[data-passport-title], #passport-title').scrollIntoViewIfNeeded();
  await shot(page, '18-developer-passport', { locator: 'section[aria-labelledby="passport-title"]' });

  // 7. Progress management.
  await page.locator('[data-reset]').click();
  await shot(page, '19-reset-confirmation', { full: false });
  await page.getByRole('button', { name: 'Cancel' }).click();
  await page
    .locator('[data-import]')
    .setInputFiles({ name: 'not-progress.json', mimeType: 'application/json', buffer: Buffer.from('{"hello":"world"}') });
  await page.locator('[data-import-errors]').waitFor();
  await shot(page, '20-import-error', { locator: 'section[aria-labelledby="manage-title"]' });

  // 8. Mobile (same browser-local data, copied from the session above).
  const state = await ctx.storageState();
  const m = await browser.newContext({
    viewport: { width: 360, height: 780 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
    storageState: state,
  });
  const mp = await m.newPage();
  await go(mp, `${R}my-learning/`);
  await shot(mp, '21-my-learning-mobile', { theme: 'light' });
  await go(mp, `${R}quiz/unit-1/`);
  await mp.locator('[data-quiz-start]').click();
  await shot(mp, '22-quiz-mobile', { theme: 'dark' });
  await m.close();
  await ctx.close();

  // 9. Production build: My Learning with no published content.
  const p = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: 'light', reducedMotion: 'reduce' });
  const pp = await p.newPage();
  await go(pp, `${base(PROD_PORT)}my-learning/`);
  await shot(pp, '23-production-my-learning');
  await p.close();
} finally {
  await browser.close();
  servers.forEach((s) => s.kill());
}
console.log(`Captured ${count} screenshots in ${path.relative(REPO_ROOT, OUT)}`);
