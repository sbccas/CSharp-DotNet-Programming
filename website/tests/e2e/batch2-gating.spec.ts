import { expect, test } from '@playwright/test';

/** Production build: nothing of Units 3 and 4, and no individual practical or OOP route, is published. */
const ROUTES = [
  'unit-3/3-1-form/',
  'unit-3/3-18-implementation-of-user-controls/',
  'unit-4/4-6-menustrip/',
  'unit-4/4-13-tablelayoutpanel/',
  'practicals/p2-01-hello-class/',
  'practicals/p3-01-greeting-form/',
  'practicals/p4-01-message-box-answers-explorer/',
  'practicals/mp-01-student-information-and-grade-calculator/',
  'practicals/mp-02-notepad-style-text-editor/',
  'practicals/mp-03-file-and-image-viewer/',
  'oop/s1-classes-and-objects/',
  'question-bank/unit-3/',
  'question-bank/unit-4/',
  'quiz/unit-3/',
  'quiz/unit-4/',
];

for (const route of ROUTES) {
  test(`/${route} is not in the production build`, async ({ page }) => {
    expect((await page.goto(route))?.status()).toBe(404);
  });
}

test('Unit 3 and Unit 4 pages link to no draft content', async ({ page }) => {
  for (const n of [3, 4]) {
    expect((await page.goto(`unit-${n}/`))?.status()).toBe(200);
    for (const part of ['quiz/', 'question-bank/', 'practicals/p', 'labs/l0'])
      await expect(page.locator(`main a[href*="/${part}"]`), `unit ${n}: ${part}`).toHaveCount(0);
  }
});
