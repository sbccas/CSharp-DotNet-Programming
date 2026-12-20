import { expect, test } from '@playwright/test';

/** Production build: nothing added in Batch 3 is published while it is unapproved. */
const ROUTES = [
  'unit-5/5-1-ado-net-architecture/',
  'unit-5/5-4-command-object/',
  'practicals/p5-01-create-a-database-connection/',
  'labs/l10/',
  'labs/l10/insert/',
  'projects/student-management-system/',
  'question-bank/unit-5/',
  'quiz/',
  'quiz/unit-5/',
  'resources/',
  'resources/glossary/',
  'resources/roadmap/',
  'resources/cheat-sheets/',
  'resources/exam-preparation/',
  'resources/faculty/',
  'resources/ebook/',
];

for (const route of ROUTES) {
  test(`/${route} is not in the production build`, async ({ page }) => {
    expect((await page.goto(route))?.status()).toBe(404);
  });
}

test('the home page links to no unapproved Study section', async ({ page }) => {
  expect((await page.goto(''))?.status()).toBe(200);
  await expect(page.locator('a[href*="/resources/"], a[href$="/quiz/"]')).toHaveCount(0);
});
