import AxeBuilder from '@axe-core/playwright';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { load } from 'js-yaml';
import { loadManifest, REPO_ROOT } from '../../scripts/lib/content-sources.mjs';
import { released } from '../e2e/release-state';

/** Batch 2: Unit 3 and 4 practicals, mini projects, question banks, quizzes and progress (LOCAL REVIEW build). */
const KEY = 'c403.learning.review';
const manifest = loadManifest();
const assessment = (n: number) => manifest.assessments!.find((a) => a.id === `U${n}-PRACTICE`)!;
const yaml = <T>(f: string) => load(readFileSync(path.join(REPO_ROOT, f), 'utf8')) as T;

const open = async (page: Page, url: string) => {
  expect((await page.goto(url))?.status(), url).toBe(200);
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
  await expect(page.locator('fieldset[data-ready="false"]')).toHaveCount(0);
};
const noOverflow = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
const axe = async (page: Page) => {
  for (const theme of ['light', 'dark']) {
    await page.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(
      r.violations.map((v) => `${theme}: ${v.id} ${v.nodes[0]?.target}`),
      page.url(),
    ).toEqual([]);
  }
};

const PAGES = [
  'unit-3/',
  'unit-4/',
  'unit-3/3-14-listview/',
  'unit-4/4-6-menustrip/',
  'practicals/',
  'practicals/p3-26-login-check-with-errorprovider/',
  'practicals/mp-02-notepad-style-text-editor/',
  'question-bank/unit-3/',
  'question-bank/unit-4/',
  'quiz/unit-3/',
  'quiz/unit-4/',
  'my-learning/',
];
for (const url of PAGES) {
  test(`${url} has no accessibility violations in light and dark and does not overflow`, async ({ page }) => {
    await open(page, url);
    await noOverflow(page);
    await axe(page);
  });
}

test('unit pages link to their quiz, question bank and practicals', async ({ page }) => {
  for (const [n, count] of [
    [3, 31],
    [4, 25],
  ]) {
    await open(page, `unit-${n}/`);
    await expect(page.locator('[data-unit-quiz-link] a')).toHaveAttribute('href', new RegExp(`/quiz/unit-${n}/$`));
    await expect(page.locator('[data-unit-bank-link] a')).toHaveAttribute('href', new RegExp(`/question-bank/unit-${n}/$`));
    await expect(page.locator('[data-unit-practicals-link]')).toContainText(`${count} solved practice programs`);
  }
});

test('a Windows Forms practical shows requirements, controls, setup, code and a genuine screenshot', async ({ page }) => {
  await open(page, 'practicals/p3-26-login-check-with-errorprovider/');
  for (const id of ['problem', 'objectives', 'requirements', 'approach', 'controls', 'setup', 'program', 'output', 'mistakes'])
    await expect(page.locator(`#${id}`)).toBeVisible();
  expect(await page.locator('[data-controls-table] tbody tr').count()).toBeGreaterThan(3);
  await expect(page.locator('img[data-screenshot="genuine"]')).toHaveAttribute('alt', /captured by the automated check/);
  if (released) await expect(page.locator('[data-draft-notice]')).toHaveCount(0);
  else await expect(page.locator('[data-draft-notice]')).toContainText('faculty review');
});

test('a mini project can be marked done; opening it does not mark it', async ({ page }) => {
  await open(page, 'practicals/mp-01-student-information-and-grade-calculator/');
  const stored = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), KEY);
  expect((await stored())?.activities?.['mp-01']).toBeUndefined();
  await page.locator('[data-activity-progress] button').first().click();
  await expect.poll(async () => (await stored())?.activities?.['mp-01']).toBeTruthy();
  await open(page, 'my-learning/');
  await expect(page.locator('[data-activities="mini-projects"]')).toContainText('MP.01');
  await expect(page.locator('[data-achievement="unit-3-complete"]')).toHaveAttribute('data-earned', 'false');
  await expect(page.locator('[data-achievement="unit-4-complete"]')).toBeVisible();
});

test('the question bank shows questions only', async ({ page }) => {
  await open(page, 'question-bank/unit-3/');
  const bank = page.locator('[data-question-bank="3"]');
  await expect(bank).toContainText('Short-answer questions');
  await expect(bank).toContainText('Questions only');
  await expect(bank.locator('h3')).toHaveCount(25);
  await expect(bank).not.toContainText('Corrected:');
});

for (const unit of [3, 4]) {
  const entry = assessment(unit);
  const answersFile = path.join(REPO_ROOT, entry.answers);
  test(`Unit ${unit} Quick Test answered from the practice key scores 10 of 10`, async ({ page }) => {
    test.skip(!existsSync(answersFile), 'practice answers file not present on this machine (git-ignored until P-18)');
    const key = new Map(
      yaml<{ answers: { id: string; answer: number | number[] }[] }>(entry.answers).answers.map((a) => [a.id, [a.answer].flat()]),
    );
    await open(page, `quiz/unit-${unit}/`);
    await expect(page.locator('[data-quiz-classification]')).toContainText(
      released ? 'Self-assessment practice.' : 'Self-assessment practice, draft',
    );
    await page.locator('[data-quiz-start]').click();
    for (let i = 0; i < 10; i++) {
      const id = (await page.locator('[data-question]').getAttribute('data-question'))!;
      for (const o of key.get(id)!) await page.locator(`[data-question] [data-option="${o}"]`).click();
      if (i < 9) await page.locator('[data-quiz-next]').click();
    }
    await page.locator('[data-quiz-submit]').click();
    await page.locator('[data-confirm-dialog][open]').getByRole('button', { name: 'Submit', exact: true }).click();
    await expect(page.locator('[data-quiz-results]')).toHaveAttribute('data-score', '10/10');
  });
  test(`without the practice answers the Unit ${unit} quiz says it cannot score`, async ({ page }) => {
    test.skip(existsSync(answersFile), 'practice answers are present on this machine');
    await open(page, `quiz/unit-${unit}/`);
    await expect(page.locator('[data-no-answers]')).toBeVisible();
    await expect(page.locator('[data-quiz-start]')).toBeDisabled();
  });
}
