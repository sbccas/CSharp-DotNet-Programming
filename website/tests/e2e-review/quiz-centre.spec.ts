import AxeBuilder from '@axe-core/playwright';
import { existsSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

/** Quiz Centre in the LOCAL REVIEW build. Skipped, never passed, when the private practice answers are absent. */
const HAS_ANSWERS = [1, 2, 3, 4, 5].every((n) => existsSync(`../5_QuestionBank/Unit-${n}/practice/mcq-practice-answers.yaml`));
const open = async (page: Page) => {
  const res = await page.goto('quiz/');
  expect(res?.status()).toBe(200);
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
  await expect(page.locator('fieldset[data-ready="false"]')).toHaveCount(0);
};

test('lists all five units', async ({ page }) => {
  await open(page);
  await expect(page.locator('[data-centre-unit-link]')).toHaveCount(5);
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
});

test.describe('mixed practice', () => {
  test.skip(!HAS_ANSWERS, 'private practice answers are not present');

  test('a full-course test has 50 different questions from several units and is recorded', async ({ page }) => {
    await open(page);
    await page.locator('[data-centre-size]').selectOption('50');
    await page.locator('[data-centre-start]').click();
    await expect(page.locator('[data-quiz-position]')).toContainText('of 50');
    const ids = new Set<string>();
    for (let i = 0; i < 50; i++) {
      ids.add((await page.locator('[data-question]').getAttribute('data-question'))!);
      if (i < 49) await page.locator('[data-quiz-next]').click();
    }
    expect(ids.size).toBe(50);
    expect(new Set([...ids].map((id) => id.slice(0, 2))).size).toBe(5);
    await page.locator('[data-quiz-submit]').click();
    await page.getByRole('button', { name: 'Submit', exact: true }).click();
    await expect(page.locator('[data-quiz-score]')).toContainText('/ 50');
    await page.locator('[data-quiz-new]').click();
    await expect(page.locator('[data-centre-attempt]')).toHaveCount(1);
    // One question per topic is too few to call a topic weak.
    await expect(page.locator('[data-centre-history]')).toContainText('None at present');
    await expect(page.locator('[data-centre-weak]')).toBeDisabled();
  });

  test('a timed test counts down and submits itself', async ({ page }) => {
    await page.clock.install();
    await open(page);
    await page.locator('[data-centre-size]').selectOption('10');
    await page.locator('[data-centre-timed]').check();
    await page.locator('[data-centre-start]').click();
    await expect(page.locator('[data-quiz-time]')).toContainText('10:00');
    for (let i = 0; i < 601; i++) await page.clock.runFor(1000);
    await expect(page.locator('[data-quiz-score]')).toContainText('/ 10');
  });
});
