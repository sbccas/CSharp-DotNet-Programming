// Captures genuine screenshots of the Batch 1 features (labs L02 to L05, practicals, OOP module,
// Unit 2 quiz) from the LOCAL REVIEW build for review documents.
// Prerequisite: npm run build:review. Set PW_CHROME_PATH to use an installed Chrome.
//   node scripts/capture-batch1-screenshots.mjs [--only=<name prefix>] [--out=<folder>]
// Default output: docs/screenshots/batch-1/*.webp (lossless). The review banner stays visible.
// No shot may show a practice answer or explanation: quiz shots are taken before anything is answered, and
// practicals and OOP modules are shown only from the top of the page (their explanations are unapproved drafts).
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { REPO_ROOT, WEBSITE_DIR } from './lib/content-sources.mjs';

const arg = (n) => process.argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3);
const only = arg('only') ?? '';
const OUT = arg('out') ? path.resolve(arg('out')) : path.join(REPO_ROOT, 'docs', 'screenshots', 'batch-1');
const PORT = 4332;
const URL_BASE = `http://127.0.0.1:${PORT}/CSharp-DotNet-Programming/`;

const step = (n) => async (page) => {
  const select = page.locator('[data-step-select]');
  const last = (await select.locator('option').count()) - 1;
  await select.selectOption(String(n === 'last' ? last : n));
};

/** An unanswered question with code: no answer, feedback or explanation is on the page. */
const quizQuestionWithCode = async (page) => {
  await page.locator('[data-mode-option="complete"]').check();
  await page.locator('[data-quiz-start]').click();
  while ((await page.locator('[data-question-code]').count()) === 0) await page.locator('[data-quiz-next]').click();
  if ((await page.locator('[data-feedback], [data-review]').count()) > 0) throw new Error('An answer is visible');
};

/** [name, path, prepare, widths, fullPage] */
const SHOTS = [
  ['l04-overview', 'labs/l04/', null, [1280], false],
  ['l05-overview', 'labs/l05/', null, [360], false],
  ['l04-traversal', 'labs/l04/traversal/', step(9), [360, 1280], true],
  ['l04-jagged', 'labs/l04/jagged/', step(22), [1280], true],
  ['l04-matrix', 'labs/l04/matrix/', step(14), [1280], true],
  ['l04-bounds-exception', 'labs/l04/bounds/', step('last'), [360, 1280], true],
  ['l05-dictionary', 'labs/l05/dictionary/', step(7), [360, 1280], true],
  ['l05-stack', 'labs/l05/stack/', step(13), [1280], true],
  ['l05-count-capacity', 'labs/l05/count-capacity/', step(18), [1280], true],
  ['l02-explicit-cast', 'labs/l02/explicit-cast/', step(5), [360, 1280], true],
  ['l02-built-in-types', 'labs/l02/built-in-types/', step(9), [1280], true],
  ['l02-precision', 'labs/l02/precision/', step('last'), [1280], true],
  ['l03-overview', 'labs/l03/', null, [1280], true],
  ['l03-reference-copy', 'labs/l03/reference-copy/', step(6), [360, 1280], true],
  ['oop-overview', 'oop/', null, [360, 1280], false],
  ['oop-s2', 'oop/s2-properties-and-encapsulation/', null, [360, 1280], false],
  ['oop-s7', 'oop/s7-abstract-classes-and-interfaces/', null, [1280], false],
  ['practicals-list', 'practicals/', null, [360, 1280], false],
  ['practical-console', 'practicals/p2-26-binary-search/', null, [360, 1280], false],
  ['practical-winforms', 'practicals/p2-33-seat-booking-with-a-grid-of-buttons/', null, [1280], false],
  ['quiz-unit2-setup', 'quiz/unit-2/', null, [360, 1280], true],
  ['quiz-unit2-question', 'quiz/unit-2/', quizQuestionWithCode, [360, 1280], false],
  ['my-learning', 'my-learning/', null, [360, 1280], true],
  ['l03-mutate-reassign', 'labs/l03/mutate-reassign/', step(9), [1280], true],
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
