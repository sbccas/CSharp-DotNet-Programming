import AxeBuilder from '@axe-core/playwright';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { load } from 'js-yaml';
import { loadManifest, REPO_ROOT } from '../../scripts/lib/content-sources.mjs';
import { released } from '../e2e/release-state';

/** Batch 1, Phase 2e: the Unit 2 practice quiz in the LOCAL REVIEW build. */
const KEY = 'c403.learning.review';
const entry = loadManifest().assessments!.find((a) => a.id === 'U2-PRACTICE')!;
const bank = (
  load(readFileSync(path.join(REPO_ROOT, entry.questions), 'utf8')) as { questions: { id: string; code?: string; topic: string }[] }
).questions;
const ANSWERS = existsSync(path.join(REPO_ROOT, entry.answers));
const key = new Map(
  ANSWERS
    ? (
        load(readFileSync(path.join(REPO_ROOT, entry.answers), 'utf8')) as { answers: { id: string; answer: number | number[] }[] }
      ).answers.map((a) => [a.id, ([] as number[]).concat(a.answer)] as const)
    : [],
);
const open = async (page: Page, url: string) => {
  expect((await page.goto(url))?.status()).toBe(200);
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
  await expect(page.locator('fieldset[data-ready="false"]')).toHaveCount(0);
};
const stored = (page: Page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), KEY);
const submit = async (page: Page) => {
  await page.locator('[data-quiz-submit]').click();
  await page.locator('[data-confirm-dialog][open]').getByRole('button', { name: 'Submit', exact: true }).click();
};
const noOverflow = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
/** Answer every question of the running attempt from the practice key. */
const answerAll = async (page: Page, n: number) => {
  for (let i = 0; i < n; i++) {
    const id = (await page.locator('[data-question]').getAttribute('data-question'))!;
    for (const o of key.get(id)!) await page.locator(`[data-question] [data-option="${o}"]`).click();
    if (i < n - 1) await page.locator('[data-quiz-next]').click();
  }
};

test('without the practice answers the Unit 2 quiz says it cannot score', async ({ page }) => {
  test.skip(ANSWERS, 'practice answers are present on this machine');
  await open(page, 'quiz/unit-2/');
  await expect(page.locator('[data-no-answers]')).toBeVisible();
  await expect(page.locator('[data-quiz-start]')).toBeDisabled();
});

test.describe('Unit 2 quiz', () => {
  test.skip(!ANSWERS, 'practice answers file not present on this machine (git-ignored until P-18)');

  test('setup: draft notice, four modes with the sizes of this bank, eight topics', async ({ page }) => {
    await open(page, 'quiz/unit-2/');
    await expect(page.locator('h1')).toHaveText('Unit 2 practice quiz');
    await expect(page.locator('[data-quiz-classification]')).toContainText(
      released ? 'Self-assessment practice.' : 'Self-assessment practice, draft',
    );
    for (const [mode, label, n] of [
      ['quick', 'Quick Test', 10],
      ['standard', 'Standard Test', 20],
      ['complete', 'Complete Unit Test', bank.length],
      ['topic', 'Topic Practice', 11],
    ] as const) {
      await page.locator(`[data-mode-option="${mode}"]`).check();
      await expect(page.locator('[data-quiz-start]')).toHaveText(`Start ${label} (${n} questions)`);
    }
    await expect(page.locator('[data-topic-select] option')).toHaveCount(8);
    await noOverflow(page);
  });

  test('Quick Test answered from the key scores 10 of 10; topic results, history and My Learning agree', async ({ page }) => {
    await open(page, 'quiz/unit-2/');
    await page.locator('[data-quiz-start]').click();
    await answerAll(page, 10);
    await submit(page);
    await expect(page.locator('[data-quiz-results]')).toHaveAttribute('data-score', '10/10');
    await expect(page.locator('[data-topic-row]')).toHaveCount(8);
    const s = await stored(page);
    expect(s.quizAttempts[0]).toMatchObject({ quiz: 'unit-2', mode: 'quick', total: 10, correct: 10, percent: 100 });
    expect(s.schema).toBe(1);
    await page.locator('[data-quiz-new]').click();
    await expect(page.locator('[data-history-topic]')).toHaveCount(8);
    await open(page, 'my-learning/');
    await expect(page.locator('[data-quiz-summary]')).toHaveCount(5);
    await expect(page.locator('[data-quiz-summary="unit-2"] [data-quiz-mode-row="quick"]')).toContainText('100%');
    await expect(page.locator('[data-quiz-summary="unit-1"] [data-quiz-mode-row="quick"]')).toContainText('0');
    await expect(page.locator('[data-achievement="first-perfect-score"]')).toHaveAttribute('data-earned', 'true');
    await noOverflow(page);
  });

  test('Complete Unit Test contains every question once, shows all code unchanged and scores 100 percent', async ({ page }) => {
    test.setTimeout(120_000);
    await open(page, 'quiz/unit-2/');
    await page.locator('[data-mode-option="complete"]').check();
    await page.locator('[data-quiz-start]').click();
    // The grid of 88 numbers starts folded, so that the question stays in reach on a phone.
    await expect(page.locator('[data-quiz-palette]')).toBeHidden();
    await page.locator('[data-quiz-overview] summary').click();
    await page.locator('[data-quiz-palette] button').nth(5).click();
    await expect(page.locator('[data-quiz-position]')).toContainText(`question 6 of ${bank.length}`);
    await page.locator('[data-quiz-palette] button').first().click();
    await page.locator('[data-quiz-overview] summary').click();
    const seen: string[] = [];
    for (let i = 0; i < bank.length; i++) {
      const id = (await page.locator('[data-question]').getAttribute('data-question'))!;
      seen.push(id);
      const code = bank.find((q) => q.id === id)!.code;
      if (code) {
        expect(await page.locator('[data-question-code] code').textContent()).toBe(code.trimEnd());
        await noOverflow(page);
      } else await expect(page.locator('[data-question-code]')).toHaveCount(0);
      for (const o of key.get(id)!) await page.locator(`[data-question] [data-option="${o}"]`).click();
      if (i < bank.length - 1) await page.locator('[data-quiz-next]').click();
    }
    expect([...seen].sort()).toEqual(bank.map((q) => q.id).sort());
    await noOverflow(page);
    await submit(page);
    await expect(page.locator('[data-quiz-results]')).toHaveAttribute('data-score', `${bank.length}/${bank.length}`);
    await expect(page.locator('[data-review-code]')).toHaveCount(bank.filter((q) => q.code).length);
    await noOverflow(page);
  });

  test('a weak topic can be practised from the history, with feedback and a lesson link', async ({ page }) => {
    await open(page, 'quiz/unit-2/');
    await page.locator('[data-quiz-start]').click();
    await submit(page);
    await page.locator('[data-quiz-new]').click();
    await page.locator('[data-practise-topic="c403-u2-t05"]').click();
    await expect(page.locator('[data-quiz-position]')).toContainText('Topic Practice: question 1 of 11');
    await page.locator('[data-question] label').first().click();
    await page.locator('[data-quiz-check]').click();
    await expect(page.locator('[data-feedback] a')).toHaveAttribute('href', /unit-2\/2-5-control-array/);
    await submit(page);
    expect((await stored(page)).quizAttempts.map((a: { topic: string | null }) => a.topic)).toEqual([null, 'c403-u2-t05']);
  });

  for (const theme of ['light', 'dark'] as const)
    test(`axe: running with code and results (${theme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      await open(page, 'quiz/unit-2/');
      await page.locator('[data-mode-option="topic"]').check();
      await page.locator('[data-topic-select]').selectOption('c403-u2-t08');
      await page.locator('[data-quiz-start]').click();
      while ((await page.locator('[data-question-code]').count()) === 0) await page.locator('[data-quiz-next]').click();
      const axe = async () => {
        // From the top: axe measures a control that is half under the sticky header as too small (target-size).
        await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
        const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
        expect(r.violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
      };
      await axe();
      await submit(page);
      await axe();
      await page.locator('[data-quiz-new]').click();
      await axe();
    });
});

test('completing the eight Unit 2 lessons earns the Unit 2 achievement', async ({ page }) => {
  await open(page, 'unit-2/');
  const hrefs = await page.locator('[data-unit-lesson] a').evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
  expect(hrefs).toHaveLength(8);
  for (const h of hrefs) {
    await open(page, h);
    await page.locator('[data-lesson-complete-toggle]').click();
    await expect(page.locator('[data-lesson-progress="complete"]')).toBeVisible();
  }
  await expect(page.locator('[data-achievement-notice]')).toContainText('Unit 2 Learning Completed');
  await open(page, 'my-learning/');
  await expect(page.locator('[data-achievement="unit-2-complete"]')).toHaveAttribute('data-earned', 'true');
  await expect(page.locator('[data-achievement="unit-1-complete"]')).toHaveAttribute('data-earned', 'false');
  await expect(page.locator('[data-stat="overall"]')).toContainText('8 of 64 available lessons complete');
});
