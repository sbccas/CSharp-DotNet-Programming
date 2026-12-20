import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Labs L02 to L07 in the LOCAL REVIEW build: pages, synchronised panels, StepPlayer controls,
 * input validation, prediction prompts, progress and accessibility.
 */
const KEY = 'c403.learning.review';

/** Expected traces, generated from the simulation model and kept identical to it by tests/unit/lab-exec-model.test.ts. */
interface FStep {
  line: number;
  done: boolean;
  depth: number;
  node: string | null;
  output: string;
  objects: number;
  loops: number[];
  predict: { answer: number; options: number } | null;
}
interface FScenario {
  slug: string;
  title: string;
  steps: FStep[];
}
const here = path.dirname(fileURLToPath(import.meta.url));
const FIX = JSON.parse(readFileSync(path.join(here, '../fixtures/lab-exec/traces.json'), 'utf8'));
const list = (lab: string): FScenario[] =>
  Object.entries(FIX[lab]).map(([slug, v]) => ({ slug, ...(v as { title: string; steps: FStep[] }) }));
const L06_SCENARIOS = list('L06');
const L07_SCENARIOS = list('L07');
const RECURSION_6: FStep[] = FIX.extra['recursion?n=6'];
const hydrated = async (page: Page) => {
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
  // Astro removes `ssr` before React has finished hydrating, so also wait for the islands to say they are ready.
  await expect(page.locator('fieldset[data-ready="false"]')).toHaveCount(0);
};
const open = async (page: Page, path: string) => {
  const res = await page.goto(path);
  expect(res?.status(), path).toBe(200);
  await hydrated(page);
};
const counter = (page: Page) => page.locator('[data-step-counter]');
const stored = (page: Page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), KEY);
const noOverflow = async (page: Page) => {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
};
const next = (page: Page) => page.getByRole('button', { name: 'Next step' }).click();
const goTo = (page: Page, index: number) => page.locator('[data-step-select]').selectOption(String(index));
const steps = (s: FScenario) => s.steps;
const predictIndex = (s: FScenario) => s.steps.findIndex((x) => x.predict);

const LABS = [
  { id: 'L02', path: 'labs/l02/', title: 'Data Type Explorer', scenarios: list('L02'), lesson: 'unit-2/2-1-data-type/' },
  { id: 'L03', path: 'labs/l03/', title: 'Variable and Memory Visualizer', scenarios: list('L03'), lesson: 'unit-2/2-2-variables/' },
  { id: 'L04', path: 'labs/l04/', title: 'Array Explorer', scenarios: list('L04'), lesson: 'unit-2/2-4-arrays/' },
  { id: 'L05', path: 'labs/l05/', title: 'Collection Explorer', scenarios: list('L05'), lesson: 'unit-2/2-6-collections/' },
  { id: 'L06', path: 'labs/l06/', title: 'Function Execution Visualizer', scenarios: L06_SCENARIOS, lesson: 'unit-2/2-7-functions/' },
  {
    id: 'L07',
    path: 'labs/l07/',
    title: 'Control Flow Visualizer',
    scenarios: L07_SCENARIOS,
    lesson: 'unit-2/2-8-control-flow-statements/',
  },
];

for (const lab of LABS) {
  test.describe(`Lab ${lab.id}`, () => {
    test('overview: title, honesty notice, scenarios, evidence statement, noindex', async ({ page }) => {
      await open(page, lab.path);
      await expect(page.locator('h1')).toHaveText(lab.title);
      await expect(page.locator('[data-lab-honesty]')).toContainText('not live C# execution');
      await expect(page.locator('[data-review-build]')).toBeVisible();
      await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
      await expect(page.locator('[data-scenario-cards] > li')).toHaveCount(lab.scenarios.length);
      await expect(page.locator('[data-evidence-sdk]')).toContainText('.NET SDK 8.0.100');
      await expect(page.locator('[data-evidence-sdk]')).toContainText('compatibility run');
      await expect(page.locator('[data-evidence-sdk]')).toContainText('still outstanding');
      await expect(page.locator('[data-lab-progress]')).toBeVisible();
      await noOverflow(page);
    });

    test('labs page links to the lab; the lesson links to the lab and back', async ({ page }) => {
      await open(page, 'labs/');
      await page.locator(`[data-lab-link="${lab.id}"]`).click();
      await expect(page).toHaveURL(new RegExp(`/${lab.path.replace(/\//g, '\\/')}$`));
      await open(page, lab.lesson);
      const panel = page.locator(`[data-lab-links="${lab.id}"]`);
      await expect(panel).toBeVisible();
      await expect(panel.locator('li')).toHaveCount(lab.scenarios.length);
      await panel.getByRole('link', { name: lab.scenarios[0].title }).click();
      await expect(page).toHaveURL(new RegExp(`${lab.path}${lab.scenarios[0].slug}/$`));
      await hydrated(page);
      await page.locator('[data-related-lessons] a').first().click();
      await expect(page).toHaveURL(new RegExp(`${lab.lesson}$`));
    });

    for (const s of lab.scenarios) {
      test(`scenario ${s.slug}: panels follow one trace from first to last step`, async ({ page }) => {
        const trace = steps(s);
        await open(page, `${lab.path}${s.slug}/`);
        await expect(page.locator('h1')).toContainText(s.title);
        await expect(page.locator('[data-model-badge]')).toHaveText('Educational model');
        await expect(page.locator('[data-scenario-objectives] li').first()).toBeVisible();
        await expect(page.locator('[data-common-mistakes]')).toBeVisible();
        await expect(counter(page)).toHaveText(`Step 1 of ${trace.length}`);
        // Check every step: highlighted line, output and completion state come from the same step.
        for (const i of [0, 1, Math.floor(trace.length / 2), trace.length - 1]) {
          await goTo(page, i);
          const st = trace[i];
          await expect(page.locator('[data-exec-code]')).toHaveAttribute('data-current-line', String(st.line));
          await expect(page.locator(`[data-exec-code] [data-line="${st.line}"]`)).toHaveAttribute('aria-current', 'step');
          await expect(page.locator('[data-exec-code] [aria-current="step"]')).toHaveCount(1);
          await expect(page.locator('[data-exec-output]')).toContainText(st.output.split('\n').filter(Boolean).pop() ?? '');
          await expect(page.locator('[data-exec-lab]')).toHaveAttribute('data-done', st.done ? 'true' : 'false');
          if (lab.id === 'L06') await expect(page.locator('[data-call-stack]')).toHaveAttribute('data-depth', String(st.depth));
          if (st.objects) await expect(page.locator('[data-heap]')).toHaveAttribute('data-objects', String(st.objects));
          if (st.node) await expect(page.locator(`[data-flow] [data-node="${st.node}"]`)).toHaveAttribute('data-current', 'true');
        }
        await expect(page.locator('[data-exec-complete]')).toBeVisible();
        await noOverflow(page);
      });
    }
  });
}

test.describe('StepPlayer controls and keyboard', () => {
  const s = L07_SCENARIOS.find((x) => x.slug === 'for-loop')!;
  const total = steps(s).length;
  test.beforeEach(async ({ page }) => open(page, `labs/l07/${s.slug}/`));

  test('next, previous, step selection and restart', async ({ page }) => {
    await expect(counter(page)).toHaveText(`Step 1 of ${total}`);
    await expect(page.getByRole('button', { name: 'Previous step' })).toHaveAttribute('aria-disabled', 'true');
    await next(page);
    await expect(counter(page)).toHaveText(`Step 2 of ${total}`);
    await page.getByRole('button', { name: 'Previous step' }).click();
    await expect(counter(page)).toHaveText(`Step 1 of ${total}`);
    await goTo(page, 5);
    await expect(counter(page)).toHaveText(`Step 6 of ${total}`);
    await page.getByRole('button', { name: 'Restart' }).click();
    await expect(counter(page)).toHaveText(`Step 1 of ${total}`);
    await expect(page.locator('[data-exec-output]')).not.toContainText('Sum');
  });

  test('play runs to the end and pause stops it; speed can be changed', async ({ page }) => {
    // A short scenario (if-else) at the fastest speed keeps this test quick.
    const short = L07_SCENARIOS.find((x) => x.slug === 'if-else')!;
    const n = short.steps.length;
    test.setTimeout(60_000);
    await open(page, `labs/l07/${short.slug}/`);
    await page.getByLabel('Speed').selectOption('2');
    await page.locator('[data-play]').click();
    await expect(page.locator('[data-play]')).toHaveAttribute('aria-pressed', 'true');
    await page.locator('[data-play]').click();
    await expect(page.locator('[data-play]')).toHaveAttribute('aria-pressed', 'false');
    const paused = await counter(page).textContent();
    await page.waitForTimeout(1600);
    await expect(counter(page)).toHaveText(paused!);
    await page.locator('[data-play]').click();
    await expect(counter(page)).toHaveText(`Step ${n} of ${n}`, { timeout: 20_000 });
    await expect(page.locator('[data-play]')).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('[data-exec-complete]')).toBeVisible();
  });

  test('keyboard: arrows, End, Home and R', async ({ page }) => {
    await page.getByRole('button', { name: 'Next step' }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(counter(page)).toHaveText(`Step 2 of ${total}`);
    await page.keyboard.press('End');
    await expect(counter(page)).toHaveText(`Step ${total} of ${total}`);
    await page.keyboard.press('Home');
    await expect(counter(page)).toHaveText(`Step 1 of ${total}`);
    await page.keyboard.press('End');
    await page.keyboard.press('r');
    await expect(counter(page)).toHaveText(`Step 1 of ${total}`);
  });

  test('reduced motion is detected', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, `labs/l07/${s.slug}/`);
    await expect(page.locator('[data-exec-lab]')).toHaveAttribute('data-reduced-motion', 'true');
  });
});

test.describe('bounded inputs', () => {
  test('invalid values are rejected with a message and the program is unchanged', async ({ page }) => {
    await open(page, 'labs/l06/recursion/');
    const run = await page.locator('[data-exec-lab]').getAttribute('data-run');
    for (const bad of ['11', '-1', '2.5', '']) {
      await page.locator('[data-input="n"]').fill(bad);
      await page.locator('[data-run-inputs]').click();
      await expect(page.locator('[data-input-error="n"]')).toBeVisible();
      await expect(page.locator('[data-input="n"]')).toHaveAttribute('aria-invalid', 'true');
      await expect(page.locator('[data-exec-lab]')).toHaveAttribute('data-run', run!);
    }
  });

  test('a new value rebuilds the trace, code and output (recursion n = 6)', async ({ page }) => {
    await open(page, 'labs/l06/recursion/');
    await page.locator('[data-input="n"]').fill('6');
    await page.locator('[data-run-inputs]').click();
    await expect(page.locator('[data-exec-lab]')).toHaveAttribute('data-run', 'recursion?n=6');
    await expect(page.locator('[data-exec-code]')).toContainText('int n = 6;');
    await expect(counter(page)).toHaveText(/^Step 1 of /);
    await page.keyboard.press('End');
    await page.locator('[data-step-select]').focus();
    await page.keyboard.press('End');
    await expect(page.locator('[data-exec-output]')).toContainText('6! = 720');
    // Deepest point of the recursion: Main + 6 Factorial frames.
    const deepest = RECURSION_6.findIndex((x) => x.depth === 7);
    await goTo(page, deepest);
    await expect(page.locator('[data-call-stack]')).toHaveAttribute('data-depth', '7');
    await page.locator('[data-reset-inputs]').click();
    await expect(page.locator('[data-exec-lab]')).toHaveAttribute('data-run', 'recursion?n=4');
  });

  test('nested loops: outer and inner variables are shown separately and the pattern grows', async ({ page }) => {
    const s = L07_SCENARIOS.find((x) => x.slug === 'nested-loops')!;
    await open(page, `labs/l07/${s.slug}/`);
    const trace = steps(s);
    const i = trace.findIndex((x) => x.loops.length === 2 && x.loops[0] === 2);
    await goTo(page, i);
    await expect(page.locator('[data-var="i"] [data-value]')).toHaveText('2');
    await expect(page.locator('[data-var="j"]')).toBeVisible();
    await expect(page.locator('[data-trace-table] tbody tr').first()).toBeVisible();
    await page.locator('[data-step-select]').focus();
    await page.keyboard.press('End');
    await expect(page.locator('[data-exec-output]')).toContainText('* * *');
  });
});

test.describe('labs L02 to L05: object panel, choices and exceptions', () => {
  const at = (lab: string, slug: string) => list(lab).find((x) => x.slug === slug)!;
  const end = (page: Page, lab: string, slug: string) => goTo(page, at(lab, slug).steps.length - 1);

  test('L04 bounds: an unhandled exception is shown and the last print never happens', async ({ page }) => {
    await open(page, 'labs/l04/bounds/');
    await end(page, 'L04', 'bounds');
    await expect(page.locator('[data-unhandled]')).toContainText('System.IndexOutOfRangeException');
    await expect(page.locator('[data-exec-output]')).not.toContainText('All marks printed');
    await expect(page.locator('[data-exec-complete]')).toContainText('unhandled exception');
  });

  test('L04 traversal: the index variable points at the cell it selects', async ({ page }) => {
    await open(page, 'labs/l04/traversal/');
    await expect(page.locator('[data-object]')).toHaveCount(0);
    await goTo(page, 6);
    await expect(page.locator('[data-object="1"] [data-cell="0"]')).toHaveAttribute('data-mark', 'write');
    await expect(page.locator('[data-object="1"] [data-pointer="i"]')).toBeVisible();
    await expect(page.locator('[data-concept-note]')).toContainText('not memory addresses');
  });

  test('L03: two variables refer to one object, and an unreachable object is marked', async ({ page }) => {
    await open(page, 'labs/l03/reference-copy/');
    await goTo(page, 6);
    await expect(page.locator('[data-object="1"] [data-names]')).toHaveText('Referred to by first, second');
    await open(page, 'labs/l03/method-lifetime/');
    await end(page, 'L03', 'method-lifetime');
    await expect(page.locator('[data-object="1"]')).toHaveAttribute('data-reachable', 'false');
    await expect(page.locator('[data-call-stack]')).toBeVisible();
    await open(page, 'labs/l03/');
    await expect(page.locator('[data-concept-note]')).toContainText('Conceptual memory model');
  });

  test('L02 parse: the text is chosen from a list, not typed', async ({ page }) => {
    await open(page, 'labs/l02/parse/');
    await page.locator('select[data-input="choice"]').selectOption('3');
    await page.locator('[data-run-inputs]').click();
    await expect(page.locator('[data-exec-lab]')).toHaveAttribute('data-run', 'parse?choice=3');
    await page.locator('[data-step-select]').focus();
    await page.keyboard.press('End');
    await expect(page.locator('[data-exec-output]')).toContainText('outside the int range');
  });

  test('L02 overflow: bits are shown at the step that needs them', async ({ page }) => {
    await open(page, 'labs/l02/overflow/');
    await expect(page.locator('[data-bits]')).toHaveCount(0);
    await goTo(page, 3);
    await expect(page.locator('[data-bits]')).toContainText('10000000 00000000 00000000 00000000'.split(' ')[0]);
  });

  test('a long program can be shown in full and back', async ({ page }) => {
    await open(page, 'labs/l05/dictionary-keys/');
    const code = page.locator('[data-exec-code]');
    const scrolls = () => code.evaluate((e) => e.scrollHeight > e.clientHeight + 1);
    expect(await scrolls()).toBe(true);
    await page.locator('[data-code-expand]').click();
    await expect(page.locator('[data-code-expand]')).toHaveAttribute('aria-pressed', 'true');
    expect(await scrolls()).toBe(false);
    await page.locator('[data-code-expand]').click();
    expect(await scrolls()).toBe(true);
  });
});

test.describe('prediction prompts and progress', () => {
  test('opening pages completes nothing; finishing and predicting every scenario completes the lab', async ({ page }) => {
    test.setTimeout(120_000);
    await open(page, 'labs/l07/');
    for (const s of L07_SCENARIOS) await open(page, `labs/l07/${s.slug}/`);
    expect((await stored(page))?.labs?.L07).toBeUndefined();

    for (const s of L07_SCENARIOS) {
      await open(page, `labs/l07/${s.slug}/`);
      const trace = steps(s);
      const p = predictIndex(s);
      await goTo(page, p);
      const prompt = trace[p].predict!;
      const wrong = prompt.answer === 0 ? 1 : 0;
      await page.locator(`[data-predict-option="${wrong}"]`).check({ force: true });
      await page.locator('[data-predict-check]').click();
      await expect(page.locator('[data-predict-feedback]')).toHaveAttribute('data-predict-feedback', 'wrong');
      await expect(page.locator(`[data-criterion="${s.slug}:predict"]`)).toHaveAttribute('data-met', 'false');
      await page.locator(`[data-predict-option="${prompt.answer}"]`).check({ force: true });
      await page.locator('[data-predict-check]').click();
      await expect(page.locator('[data-predict-feedback]')).toHaveAttribute('data-predict-feedback', 'correct');
      await expect(page.locator(`[data-criterion="${s.slug}:predict"]`)).toHaveAttribute('data-met', 'true');
      await expect(page.locator(`[data-criterion="${s.slug}:finish"]`)).toHaveAttribute('data-met', 'false');
      await goTo(page, trace.length - 1);
      await expect(page.locator(`[data-criterion="${s.slug}:finish"]`)).toHaveAttribute('data-met', 'true');
    }
    const st = await stored(page);
    expect(st.mode).toBe('review');
    expect(st.labs.L07.completedAt).not.toBeNull();
    await open(page, 'labs/l07/');
    await expect(page.locator('[data-lab-progress="complete"]')).toBeVisible();
    await open(page, 'my-learning/');
    await expect(page.locator('[data-lab-summary="L07"]')).toContainText(
      `${L07_SCENARIOS.length} of ${L07_SCENARIOS.length} scenarios complete`,
    );
    await expect(page.locator('[data-lab-summary="L06"]')).toContainText(`0 of ${L06_SCENARIOS.length} scenarios complete`);
    await expect(page.locator('[data-lab-summary="L01"]')).toContainText('0 of 5 modules complete');
  });

  test('existing Unit 1 progress is kept when a scenario is completed', async ({ page }) => {
    await open(page, 'unit-1/1-1-overview-of-net-core/');
    await expect(page.locator('[data-lesson-progress]')).toBeVisible();
    const before = await stored(page);
    expect(Object.keys(before.lessons)).toContain('c403-u1-t01');
    const s = L06_SCENARIOS[0];
    await open(page, `labs/l06/${s.slug}/`);
    await goTo(page, steps(s).length - 1);
    await expect(page.locator(`[data-criterion="${s.slug}:finish"]`)).toHaveAttribute('data-met', 'true');
    const after = await stored(page);
    expect(after.lessons['c403-u1-t01']).toEqual(before.lessons['c403-u1-t01']);
    expect(after.labs.L06.criteria).toEqual([`${s.slug}:finish`]);
    expect(await page.evaluate(() => Object.keys(localStorage))).not.toContain('c403.learning.production');
  });
});

for (const [lab, slug] of [
  ['l02', 'overflow'],
  ['l03', 'mutate-reassign'],
  ['l04', 'jagged'],
  ['l04', 'matrix'],
  ['l05', 'stack'],
  ['l05', 'dictionary-keys'],
  ['l06', 'recursion'],
  ['l06', 'ref-out'],
  ['l07', 'nested-loops'],
  ['l07', 'if-else'],
] as const) {
  for (const theme of ['light', 'dark'] as const) {
    test(`axe: ${lab}/${slug} (${theme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      await open(page, `labs/${lab}/${slug}/`);
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      // Include a step with a prediction prompt and the completion banner.
      const scenarios = list(lab.toUpperCase());
      const s = scenarios.find((x) => x.slug === slug)!;
      await goTo(page, predictIndex(s));
      let results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      expect(results.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length} node(s) - ${v.nodes[0]?.target.join(' ')}`)).toEqual(
        [],
      );
      await goTo(page, steps(s).length - 1);
      results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      expect(results.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length} node(s) - ${v.nodes[0]?.target.join(' ')}`)).toEqual(
        [],
      );
    });
  }
}

test('axe: overview pages of labs L02 to L07', async ({ page }) => {
  for (const p of LABS.map((l) => l.path)) {
    await open(page, p);
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(results.violations.map((v) => `${p} ${v.id}: ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
  }
});
