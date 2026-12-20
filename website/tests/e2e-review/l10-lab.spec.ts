import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { SCENARIOS } from '../../src/labs/l10/model';

/** Lab L10 in the LOCAL REVIEW build: pages, shared state of the panels, completion rules and accessibility. */
const KEY = 'c403.learning.review';
const open = async (page: Page, path: string) => {
  const res = await page.goto(path);
  expect(res?.status(), path).toBe(200);
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
  await expect(page.locator('fieldset[data-ready="false"]')).toHaveCount(0);
};
const noOverflow = async (page: Page) => {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
};
const progress = (page: Page) => page.evaluate((k) => localStorage.getItem(k) ?? '', KEY);
const last = async (page: Page) => {
  const select = page.locator('[data-step-select]');
  const count = await select.locator('option').count();
  await select.selectOption(String(count - 1));
};

test('overview and every scenario render, reach their last step and show a result', async ({ page }) => {
  test.slow();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page, 'labs/l10/');
  await expect(page.locator('[data-scenario-card]')).toHaveCount(SCENARIOS.length);
  await noOverflow(page);
  for (const s of SCENARIOS) {
    await open(page, `labs/l10/${s.slug}/`);
    await expect(page.locator('[data-l10-lab]')).toHaveAttribute('data-ready', 'true');
    for (const panel of ['application', 'objects', 'sql', 'parameters', 'database', 'memory', 'code', 'result', 'log', 'explanation'])
      await expect(page.locator(`[data-panel="${panel}"]`), `${s.slug} ${panel}`).toBeVisible();
    await last(page);
    const end = s.trace({ choice: s.choices[0]!.id, value: s.number?.def ?? 0 }).at(-1)!.state;
    await expect(page.locator('[data-result]')).toHaveText(end.result.join('\n'));
    await noOverflow(page);
  }
  expect(errors).toEqual([]);
});

test('opening records nothing; reaching the end and a correct prediction complete a scenario', async ({ page }) => {
  await open(page, 'labs/l10/transaction/');
  expect(await progress(page)).not.toContain('transaction:');
  await page.locator('[data-choice="fail"]').check();
  await last(page);
  await expect(page.locator('[data-result]')).toHaveText('Rolled back');
  await expect(page.locator('[data-panel="database"] tbody tr').first()).toContainText('500.00');
  expect(await progress(page)).toContain('transaction:trace');
  await page.locator('[data-predict-option="0"]').check();
  await page.locator('[data-predict-check]').click();
  expect(await progress(page)).not.toContain('transaction:predict');
  await page.locator('[data-predict-option="1"]').check();
  await page.locator('[data-predict-check]').click();
  expect(await progress(page)).toContain('transaction:predict');
});

test('keyboard stepping moves one authoritative state through all panels', async ({ page }) => {
  await open(page, 'labs/l10/connection/');
  await page.getByRole('button', { name: 'Next step' }).focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('[data-connection]')).toHaveText('Open');
  await expect(page.locator('[data-panel="code"] [data-current]')).toContainText('connection.Open();');
  await page.getByRole('button', { name: 'Restart' }).click();
  await expect(page.locator('[data-connection]')).toHaveText('Closed');
});

for (const theme of ['light', 'dark'] as const) {
  for (const path of ['labs/l10/', 'labs/l10/adapter-dataset/', 'labs/l10/sql-injection/']) {
    test(`axe: /${path} (${theme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      await open(page, path);
      if (path !== 'labs/l10/') await last(page);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
    });
  }
}
