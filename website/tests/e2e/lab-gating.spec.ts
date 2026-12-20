import { expect, test } from '@playwright/test';

/** Production build: Lab L01 is not approved (content-sources.json), so it must not be published or linked. */
test('Lab L01 pages are not in the production build', async ({ page }) => {
  for (const p of ['labs/l01/', 'labs/l01/compilation/', 'labs/l01/assembly-il/']) {
    const res = await page.goto(p);
    expect(res?.status(), p).toBe(404);
  }
});

test('labs page shows L01 as a draft without a link to the lab', async ({ page }) => {
  await page.goto('labs/');
  const card = page.locator('#l01');
  await expect(card).toContainText('.NET Architecture Explorer');
  await expect(card).toContainText('Draft');
  await expect(card.locator('[data-lab-link]')).toHaveCount(0);
  await expect(page.locator('a[href*="/labs/l01/"]')).toHaveCount(0);
});

/** Labs L02 to L10 are drafts (not approved): no pages, no links, no simulation code in production. */
for (const [id, title, pages] of [
  ['L02', 'Data Type Explorer', ['labs/l02/', 'labs/l02/overflow/', 'labs/l02/precision/']],
  ['L03', 'Variable and Memory Visualizer', ['labs/l03/', 'labs/l03/reference-copy/', 'labs/l03/null-reference/']],
  ['L04', 'Array Explorer', ['labs/l04/', 'labs/l04/bounds/', 'labs/l04/jagged/']],
  ['L05', 'Collection Explorer', ['labs/l05/', 'labs/l05/dictionary/', 'labs/l05/count-capacity/']],
  ['L06', 'Function Execution Visualizer', ['labs/l06/', 'labs/l06/recursion/', 'labs/l06/ref-out/']],
  ['L07', 'Control Flow Visualizer', ['labs/l07/', 'labs/l07/nested-loops/', 'labs/l07/if-else/']],
  ['L08', 'WinForms Control Explorer', ['labs/l08/', 'labs/l08/button/', 'labs/l08/treeview/']],
  ['L09', 'Interface Design Gallery', ['labs/l09/', 'labs/l09/dock/', 'labs/l09/text-editor/']],
  ['L10', 'ADO.NET Architecture', ['labs/l10/', 'labs/l10/select/', 'labs/l10/transaction/']],
] as const) {
  test(`Lab ${id} pages are not in the production build`, async ({ page }) => {
    for (const p of pages) {
      const res = await page.goto(p);
      expect(res?.status(), p).toBe(404);
    }
  });

  test(`labs page shows ${id} as a draft without a link`, async ({ page }) => {
    await page.goto('labs/');
    const card = page.locator(`#${id.toLowerCase()}`);
    await expect(card).toContainText(title);
    await expect(card).toContainText('Draft');
    await expect(card.locator('[data-lab-link]')).toHaveCount(0);
    await expect(page.locator(`a[href*="/labs/${id.toLowerCase()}/"]`)).toHaveCount(0);
  });
}
