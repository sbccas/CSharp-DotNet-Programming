import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { L09_TEXT } from '../../src/labs/l09/meta';
import { L08_TEXT } from '../../src/labs/l08/meta';

/** Labs L08 and L09 in the LOCAL REVIEW build: pages, shared state of the panels, completion rules and accessibility. */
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
const log = (page: Page) => page.locator('[data-event-log] li');
const labProgress = (page: Page) => page.evaluate((k) => JSON.stringify(JSON.parse(localStorage.getItem(k) ?? 'null')), KEY);

test('L08 overview lists one demonstration for each Unit 3 topic', async ({ page }) => {
  await open(page, 'labs/l08/');
  await expect(page.locator('[data-scenario-card]')).toHaveCount(19);
  await expect(page.locator('[data-lab-honesty]')).toContainText('not native Windows Forms');
  await noOverflow(page);
});

test('every L08 demonstration renders its panels without errors', async ({ page }) => {
  test.slow();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  for (const t of L08_TEXT) {
    await open(page, `labs/l08/${t.slug}/`);
    await expect(page.locator('[data-winforms-lab]')).toHaveAttribute('data-ready', 'true');
    for (const part of ['[data-preview-window]', '[data-inspector="properties"]', '[data-inspector="events"]', '[data-code]'])
      await expect(page.locator(part), `${t.slug} ${part}`).toBeVisible();
    await noOverflow(page);
  }
  expect(errors).toEqual([]);
});

test('opening a demonstration records nothing; an event and a correct prediction complete it', async ({ page }) => {
  await open(page, 'labs/l08/button/');
  expect(await labProgress(page)).not.toContain('button:event');
  await page.locator('[data-preview-button]').click();
  await expect(log(page)).toHaveCount(1);
  await expect(page.locator('[data-preview-result]')).toHaveText('Clicked: Save');
  await page.locator('[data-predict-option="0"]').check();
  await page.locator('[data-predict-check]').click();
  await expect(page.locator('[data-predict-feedback]')).toHaveAttribute('data-predict-feedback', 'wrong');
  expect(await labProgress(page)).not.toContain('button:predict');
  await page.locator('[data-predict-option="1"]').check();
  await page.locator('[data-predict-check]').click();
  expect(await labProgress(page)).toContain('button:predict');
  expect(await labProgress(page)).toContain('button:event');
});

test('the preview, inspector, event log and generated code share one state', async ({ page }) => {
  await open(page, 'labs/l08/button/');
  await page.locator('[data-prop="Text"] input').fill('He said "go"');
  await expect(page.locator('[data-preview-button]')).toHaveText('He said "go"');
  await expect(page.locator('[data-code]')).toContainText('btnSave.Text = "He said \\"go\\"";');
  await expect(page.locator('[data-event="TextChanged"]')).toContainText('1');
  await page.locator('[data-prop="Enabled"] input').uncheck();
  await expect(page.locator('[data-preview-button]')).toBeDisabled();
  await page.locator('[data-prop="Name"] input').fill('2 bad');
  await expect(page.locator('[data-code]')).toContainText('private Button btnSave');
  await page.locator('[data-prop="Name"] input').fill('btnSubmit');
  await expect(page.locator('[data-code]')).toContainText('btnSubmit.Click += btnSubmit_Click;');
  await page.locator('[data-reset]').click();
  await expect(log(page)).toHaveCount(0);
});

test('the simulated message box is labelled and reports the chosen result by keyboard', async ({ page }) => {
  await open(page, 'labs/l08/messagebox-inputbox/');
  await page.locator('[data-preview-button]').focus();
  await page.keyboard.press('Enter');
  const dialog = page.locator('[data-sim-dialog]');
  await expect(dialog).toContainText('not a Windows dialog');
  await expect(dialog.locator('[data-dialog-button="Yes"]')).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(dialog).toHaveCount(0);
  await expect(page.locator('[data-preview-result]')).toHaveText('DialogResult: No');
});

for (const theme of ['light', 'dark'] as const) {
  for (const path of ['labs/l08/', 'labs/l08/textbox/', 'labs/l08/listview/', 'labs/l08/treeview/', 'labs/l08/timer/']) {
    test(`axe: /${path} (${theme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      await open(page, path);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
    });
  }
}

test('L09 overview and every scenario render without errors or overflow', async ({ page }) => {
  test.slow();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page, 'labs/l09/');
  await expect(page.locator('[data-scenario-card]')).toHaveCount(L09_TEXT.length);
  await noOverflow(page);
  for (const t of L09_TEXT) {
    await open(page, `labs/l09/${t.slug}/`);
    await expect(page.locator('[data-winforms-lab]')).toHaveAttribute('data-ready', 'true');
    for (const part of ['[data-preview-window]', '[data-inspector="properties"]', '[data-inspector="events"]', '[data-code]'])
      await expect(page.locator(part), `${t.slug} ${part}`).toBeVisible();
    await noOverflow(page);
  }
  expect(errors).toEqual([]);
});

test('the simulated file dialog loads a sample and Cancel changes nothing', async ({ page }) => {
  await open(page, 'labs/l09/file-dialogs/');
  const content = page.locator('[data-preview-input]');
  await page.locator('[data-preview-open="open"]').click();
  await expect(page.locator('[data-sim-dialog]')).toContainText('not a Windows dialog');
  await page.locator('[data-dialog-button="marks.txt"]').click();
  await expect(content).toHaveValue('Asha 78, Ravi 64');
  await page.locator('[data-preview-open="open"]').click();
  await page.locator('[data-dialog-button="Cancel"]').click();
  await expect(content).toHaveValue('Asha 78, Ravi 64');
  await expect(page.locator('[data-preview-result]')).toHaveText('Open cancelled');
});

test('the text editor walkthrough must be finished to meet its criterion', async ({ page }) => {
  await open(page, 'labs/l09/text-editor/');
  const walk = page.locator('[data-walkthrough]');
  await expect(walk).toBeVisible();
  expect(await labProgress(page)).not.toContain('text-editor:walkthrough');
  await walk.getByRole('button', { name: /next/i }).focus();
  for (let i = 0; i < 12; i++) await page.keyboard.press('ArrowRight');
  await expect(page.locator('[data-preview-file]')).toContainText('notes.txt');
  await expect.poll(() => labProgress(page)).toContain('text-editor:walkthrough');
});

for (const theme of ['light', 'dark'] as const) {
  for (const t of ['', ...L09_TEXT.map((x) => `${x.slug}/`)]) {
    test(`axe: /labs/l09/${t} (${theme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      await open(page, `labs/l09/${t}`);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
    });
  }
}
