import { expect, test } from '@playwright/test';

test('mobile navigation opens, links work and Escape closes it', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile only');
  await page.goto('');
  const toggle = page.locator('[data-mobile-nav-toggle]');
  const panel = page.locator('#mobile-nav');
  await expect(panel).toBeHidden();
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(panel).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(toggle).toBeFocused();
  await toggle.click();
  await panel.getByRole('link', { name: 'Unit 3' }).click();
  await expect(page).toHaveURL(/\/CSharp-DotNet-Programming\/unit-3\/$/);
});

test('desktop navigation marks the current page', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop only');
  await page.goto('labs/');
  await expect(page.getByRole('navigation', { name: 'Main', exact: true }).getByRole('link', { name: 'Labs' })).toHaveAttribute(
    'aria-current',
    'page',
  );
});

test('unit pages link to previous and next units', async ({ page }) => {
  await page.goto('unit-2/');
  await page
    .getByRole('navigation', { name: 'Unit navigation' })
    .getByRole('link', { name: /Next unit/ })
    .click();
  await expect(page).toHaveURL(/unit-3\/$/);
  await page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: 'Syllabus' }).click();
  await expect(page).toHaveURL(/syllabus\/$/);
});

test('no page has horizontal overflow', async ({ page }) => {
  for (const p of ['', 'syllabus/', 'unit-3/', 'labs/', 'practicals/']) {
    await page.goto(p);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, p).toBeLessThanOrEqual(0);
  }
});
