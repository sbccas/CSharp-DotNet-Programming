// Captures screenshots of the Batch 2 features (Units 3 and 4, labs L08 and L09, practicals, mini projects,
// question banks, quizzes, My Learning) from the LOCAL REVIEW build for review documents.
// Prerequisite: npm run build:review. Set PW_CHROME_PATH to use an installed Chrome.
//   node scripts/capture-batch2-screenshots.mjs [--only=<name prefix>] [--out=<folder>]
// Default output: docs/screenshots/batch-2/*.webp (lossless). The review banner stays visible.
// No shot may show a practice answer or explanation: quiz shots are taken before anything is answered.
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { REPO_ROOT, WEBSITE_DIR } from './lib/content-sources.mjs';

const arg = (n) => process.argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3);
const only = arg('only') ?? '';
const OUT = arg('out') ? path.resolve(arg('out')) : path.join(REPO_ROOT, 'docs', 'screenshots', 'batch-2');
const PORT = 4333;
const URL_BASE = `http://127.0.0.1:${PORT}/CSharp-DotNet-Programming/`;

/** An unanswered question (one with code if the quiz has any): no answer, feedback or explanation is on the page. */
const quizQuestionWithCode = async (page) => {
  await page.locator('[data-mode-option="complete"]').check();
  await page.locator('[data-quiz-start]').click();
  const next = page.locator('[data-quiz-next]');
  while ((await page.locator('[data-question-code]').count()) === 0 && (await next.isEnabled()))
    await page.locator('[data-quiz-next]').click();
  if ((await page.locator('[data-feedback], [data-review]').count()) > 0) throw new Error('An answer is visible');
};

/** [name, path, prepare, widths, fullPage] */
const SHOTS = [
  ['unit3-overview', 'unit-3/', null, [360, 1280], false],
  ['unit4-overview', 'unit-4/', null, [360, 1280], false],
  ['lesson-3-14-listview', 'unit-3/3-14-listview/', null, [360, 1280], false],
  ['lesson-4-6-menustrip', 'unit-4/4-6-menustrip/', null, [1280], false],
  ['l08-overview', 'labs/l08/', null, [1280], false],
  ['l08-button', 'labs/l08/button/', null, [360, 1280], true],
  ['l09-overview', 'labs/l09/', null, [1280], false],
  ['l09-dock', 'labs/l09/dock/', null, [360, 1280], true],
  ['practicals-list', 'practicals/', null, [360, 1280], false],
  ['practical-unit3', 'practicals/p3-26-login-check-with-errorprovider/', null, [360, 1280], false],
  ['practical-unit4', 'practicals/p4-12-status-bar-with-line-and-column/', null, [1280], false],
  ['mini-mp01', 'practicals/mp-01-student-information-and-grade-calculator/', null, [1280], false],
  ['mini-mp02', 'practicals/mp-02-notepad-style-text-editor/', null, [360, 1280], false],
  ['mini-mp03', 'practicals/mp-03-file-and-image-viewer/', null, [1280], false],
  ['question-bank-unit3', 'question-bank/unit-3/', null, [1280], false],
  ['quiz-unit3-setup', 'quiz/unit-3/', null, [360, 1280], true],
  ['quiz-unit4-question', 'quiz/unit-4/', quizQuestionWithCode, [360, 1280], false],
  ['my-learning', 'my-learning/', null, [360, 1280], true],
  ['projector-unit3', 'unit-3/3-1-form/', null, [1920], false],
];

const shots = SHOTS.filter(([name]) => name.startsWith(only));
mkdirSync(OUT, { recursive: true });
const server = spawn(process.execPath, [path.join(WEBSITE_DIR, 'scripts', 'serve-dist.mjs'), '--review', String(PORT)], {
  stdio: 'ignore',
});
await new Promise((r) => setTimeout(r, 800));
const browser = await chromium.launch({ executablePath: process.env.PW_CHROME_PATH || undefined });
const errors = [];
let count = 0;
try {
  for (const theme of ['light', 'dark'])
    for (const [name, url, prepare, widths, fullPage] of shots)
      for (const width of widths) {
        const mobile = width < 768;
        const ctx = await browser.newContext({
          viewport: { width, height: mobile ? 780 : 900 },
          colorScheme: theme,
          reducedMotion: 'reduce',
          ...(mobile ? { hasTouch: true, isMobile: true } : {}),
        });
        const page = await ctx.newPage();
        page.on('pageerror', (e) => errors.push(`${url}: ${e}`));
        page.on('console', (m) => m.type() === 'error' && errors.push(`${url}: ${m.text()}`));
        const res = await page.goto(URL_BASE + url, { waitUntil: 'networkidle' });
        if (res?.status() !== 200) errors.push(`${url}: HTTP ${res?.status()}`);
        await page.evaluate(() => document.fonts.ready);
        if (prepare) await prepare(page);
        const buf = await page.screenshot({ fullPage });
        await sharp(buf)
          .webp({ lossless: true, effort: 6 })
          .toFile(path.join(OUT, `${name}-${width}-${theme}.webp`));
        count++;
        await ctx.close();
      }
} finally {
  await browser.close();
  server.kill();
}
console.log(`${count} screenshots written to ${OUT}`);
if (errors.length) {
  console.error(`Page errors:\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
