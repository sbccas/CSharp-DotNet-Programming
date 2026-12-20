import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { MODULES } from '../../src/labs/l01/modules';

/** Lab L01 in the LOCAL REVIEW build: navigation, StepPlayer behaviour, module interactions, accessibility. */
const LAB = 'labs/l01/';
const hydrated = async (page: Page) => {
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
  // Astro removes `ssr` before React has finished hydrating, so also wait for the islands to say they are ready.
  await expect(page.locator('fieldset[data-ready="false"]')).toHaveCount(0);
};
const open = async (page: Page, path: string) => {
  const res = await page.goto(path);
  expect(res?.status()).toBe(200);
  await hydrated(page);
};
const counter = (page: Page) => page.locator('[data-step-counter]');
const noOverflow = async (page: Page) => {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
};

test('lab overview: honesty notice, first-time guide, five modules, related lessons, noindex', async ({ page }) => {
  await open(page, LAB);
  await expect(page.locator('h1')).toHaveText('.NET Architecture Explorer');
  await expect(page.locator('[data-lab-honesty]')).toContainText('does not compile or run C# in your browser');
  await expect(page.locator('[data-review-build]')).toBeVisible();
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
  await expect(page.locator('[data-first-time]')).toBeVisible();
  await expect(page.locator('[data-module-cards] > li')).toHaveCount(MODULES.length);
  await expect(page.locator('[data-modern]')).toContainText('Native AOT');
  await expect(page.locator('[data-related-lessons] a')).toHaveCount(7);
  await noOverflow(page);
});

test('labs page links to L01 in the review build', async ({ page }) => {
  await open(page, 'labs/');
  await page.locator('[data-lab-link="L01"]').click();
  await expect(page).toHaveURL(/\/labs\/l01\/$/);
});

for (const m of MODULES) {
  test(`module ${m.slug}: renders, has the notice and no page overflow`, async ({ page }) => {
    await open(page, `${LAB}${m.slug}/`);
    await expect(page.locator('h1')).toContainText(m.title);
    await expect(page.locator('[data-lab-honesty]')).toBeVisible();
    await expect(page.locator(`[data-lab-module="${m.slug}"]`)).toBeVisible();
    await expect(page.locator('[data-lab-nav] a[aria-current="page"]')).toContainText(m.short);
    await noOverflow(page);
  });
  for (const theme of ['light', 'dark'] as const) {
    test(`axe: module ${m.slug} (${theme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      await open(page, `${LAB}${m.slug}/`);
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      expect(results.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length} node(s) - ${v.nodes[0]?.target.join(' ')}`)).toEqual(
        [],
      );
    });
  }
}

test.describe('compilation journey (StepPlayer)', () => {
  test.beforeEach(async ({ page }) => open(page, `${LAB}compilation/`));

  test('next, previous, restart and step selection move through the trace', async ({ page }) => {
    await expect(counter(page)).toHaveText('Step 1 of 10');
    await expect(page.locator('[data-stage="source"]')).toHaveAttribute('aria-current', 'step');
    await page.getByRole('button', { name: 'Next step' }).click();
    await expect(counter(page)).toHaveText('Step 2 of 10');
    await expect(page.locator('[data-stage="compile"]')).toHaveAttribute('aria-current', 'step');
    await page.getByRole('button', { name: 'Previous step' }).click();
    await expect(counter(page)).toHaveText('Step 1 of 10');
    await expect(page.getByRole('button', { name: 'Previous step' })).toHaveAttribute('aria-disabled', 'true');
    await page.locator('[data-step-select]').selectOption('6');
    await expect(counter(page)).toHaveText('Step 7 of 10');
    await expect(page.locator('[data-stage="jit"]')).toHaveAttribute('aria-current', 'step');
    await expect(page.locator('[data-jitted]')).toContainText('Program.Main');
    await page.getByRole('button', { name: 'Restart' }).click();
    await expect(counter(page)).toHaveText('Step 1 of 10');
    await expect(page.locator('[data-jitted]')).toContainText('None yet');
  });

  test('the last step shows the captured output', async ({ page }) => {
    await page.locator('[data-step-select]').selectOption('9');
    await expect(page.locator('[data-output-console]')).toHaveText('Hello, .NET!');
    await expect(page.getByRole('button', { name: 'Next step' })).toHaveAttribute('aria-disabled', 'true');
  });

  test('controls stay disabled until the script can respond', async ({ page }) => {
    let release = () => {};
    const gate = new Promise<void>((resolve) => (release = resolve));
    await page.route('**/*.js', async (route) => {
      await gate;
      await route.continue();
    });
    await page.goto(`${LAB}compilation/`, { waitUntil: 'commit' });
    const select = page.locator('[data-step-select]');
    await expect(select).toBeDisabled();
    await expect(page.locator('[data-play]')).toBeDisabled();
    release();
    await expect(select).toBeEnabled();
    await select.selectOption('9');
    await expect(counter(page)).toHaveText('Step 10 of 10');
  });

  test('announces each step in a polite live region', async ({ page }) => {
    const live = page.locator('[data-step-announce]');
    await expect(live).toHaveAttribute('aria-live', 'polite');
    await page.getByRole('button', { name: 'Next step' }).click();
    await expect(live).toContainText('Step 2 of 10');
  });

  test('keyboard shortcuts: arrows, End, Home, R', async ({ page }) => {
    await page.getByRole('button', { name: 'Next step' }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(counter(page)).toHaveText('Step 2 of 10');
    await page.keyboard.press('End');
    await expect(counter(page)).toHaveText('Step 10 of 10');
    await page.keyboard.press('Home');
    await expect(counter(page)).toHaveText('Step 1 of 10');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('r');
    await expect(counter(page)).toHaveText('Step 1 of 10');
  });

  test('play advances automatically and pause stops it', async ({ page }) => {
    await page.locator('select').filter({ hasText: '2×' }).selectOption('2');
    const play = page.locator('[data-play]');
    await play.click();
    await expect(play).toHaveAttribute('aria-pressed', 'true');
    await expect(counter(page)).toHaveText('Step 2 of 10', { timeout: 5000 });
    await play.click();
    await expect(play).toHaveAttribute('aria-pressed', 'false');
    const at = await counter(page).textContent();
    await page.waitForTimeout(1800);
    await expect(counter(page)).toHaveText(at!);
  });

  test('switching the example resets the player and loads the new trace', async ({ page }) => {
    await page.getByRole('button', { name: 'Next step' }).click();
    await page.locator('[data-example-picker] label', { hasText: 'Class library invocation' }).click();
    await expect(counter(page)).toHaveText(/^Step 1 of (\d+)$/);
    expect(Number((await counter(page).textContent())!.match(/of (\d+)/)![1])).toBeGreaterThan(20);
    await page.keyboard.press('End');
    await page.locator('[data-step-select]').selectOption({ index: (await page.locator('[data-step-select] option').count()) - 1 });
    await expect(page.locator('[data-output-console]')).toContainText('Grade');
  });

  test('advanced detail is hidden for beginners and can be shown', async ({ page }) => {
    await expect(page.locator('[data-advanced]')).toHaveCount(0);
    await page.getByLabel('Show advanced detail').check();
    await expect(page.locator('[data-advanced]')).toBeVisible();
  });
});

test('reduced motion is detected by the StepPlayer', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, `${LAB}compilation/`);
  await expect(page.locator('[data-lab-module="compilation"]')).toHaveAttribute('data-reduced-motion', 'true');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(page.locator('[data-lab-module="compilation"]')).toHaveAttribute('data-reduced-motion', 'false');
});

test('CLR explorer: selecting a component moves the tour, and the tour selects components', async ({ page }) => {
  await open(page, `${LAB}clr/`);
  await expect(page.locator('[data-component="host"]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-component="gc"]').click();
  await expect(page.locator('#clr-title')).toHaveText('Garbage collection');
  await expect(counter(page)).toHaveText('Step 7 of 8');
  await page.getByRole('button', { name: 'Next step' }).click();
  await expect(page.locator('[data-component="exceptions"]')).toHaveAttribute('aria-pressed', 'true');
});

test('CTS and CLS: filters, type detail and real compiler warnings mapped to lines', async ({ page }) => {
  await open(page, `${LAB}cts-cls/`);
  await page.getByRole('button', { name: 'Not CLS-compliant' }).click();
  const rows = page.locator('[data-cts-row]');
  await expect(rows).toHaveCount(5);
  await page.locator('[data-cts-row="uint"] button').click();
  await expect(page.locator('[data-cts-detail]')).toContainText('System.UInt32');
  await expect(page.locator('[data-cts-detail]')).toContainText('long (System.Int64)');
  await page.locator('[data-cls-warnings] button', { hasText: 'CS3001' }).click();
  await expect(page.locator('[data-cls-message]')).toContainText('CS3001');
  await expect(page.locator('[data-code-view] [data-line="17"]')).toHaveAttribute('data-hl', 'true');
});

test('languages: tabs with arrow keys and captured differences', async ({ page }) => {
  await open(page, `${LAB}languages/`);
  await page.getByRole('tab', { name: 'C#' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Visual Basic' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('[data-language="vb"]')).toContainText('add.ovf');
  await expect(page.locator('[data-language-differences]')).toContainText('inlined');
});

test('assembly and IL: source line selects IL, IL selects source line, manifest tab', async ({ page }) => {
  await open(page, `${LAB}assembly-il/`);
  await page.locator('[data-code-view] [data-line="13"] button').click();
  await expect(page.locator('[data-il-view] [data-offset="IL_0003"]')).toHaveAttribute('data-hl', 'true');
  await expect(page.locator('[data-il-explain]')).toContainText('Line 13: 4 CIL instruction(s)');
  await page.locator('[data-il-view] [data-offset="IL_001a"] button').click();
  await expect(page.locator('[data-code-view] [data-line="14"]')).toHaveAttribute('data-hl', 'true');
  await expect(page.locator('[data-il-explain]')).toContainText('Comes from line 14');
  await page.locator('[data-assembly-example]').selectOption('classlib');
  await expect(page.locator('[data-assembly-picker]')).toBeVisible();
  await page.getByRole('tab', { name: 'Manifest' }).click();
  await expect(page.locator('[data-assembly-references]')).toContainText('College.Library');
});

test('lesson to lab and lab to lesson links work', async ({ page }) => {
  await open(page, 'unit-1/1-6-microsoft-intermediate-language/');
  const panel = page.locator('[data-lab-links]');
  await expect(panel).toBeVisible();
  await panel.getByRole('link', { name: 'Assembly and IL explorer' }).click();
  await expect(page).toHaveURL(/\/labs\/l01\/assembly-il\/$/);
  await hydrated(page);
  await page.locator('[data-related-lessons]').getByRole('link', { name: /1\.6/ }).click();
  await expect(page).toHaveURL(/\/unit-1\/1-6-microsoft-intermediate-language\/$/);
});

test('lessons without lab topics have no lab panel', async ({ page }) => {
  await open(page, 'unit-1/1-11-appsettings-json/');
  await expect(page.locator('[data-lab-links]')).toHaveCount(0);
});
