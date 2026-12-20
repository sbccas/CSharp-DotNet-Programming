import AxeBuilder from '@axe-core/playwright';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { loadManifest, REPO_ROOT } from '../../scripts/lib/content-sources.mjs';
import { released } from '../e2e/release-state';

/** Phase 1d in the LOCAL REVIEW build: progress tracking, My Learning, Unit 1 quiz, Passport, data management. */
const KEY = 'c403.learning.review';
// The practice answers are git-ignored until P-18; a fresh clone has none and cannot score the quiz.
// Quiz tests that need answers are then SKIPPED with this reason (reported, never counted as passed).
const PRACTICE_ANSWERS = existsSync(path.join(REPO_ROOT, loadManifest().assessments![0].answers));
const NO_ANSWERS = 'practice answers file not present on this machine (git-ignored until P-18)';
const L1 = 'unit-1/1-1-overview-of-net-core/';
const L3 = 'unit-1/1-3-common-language-runtime/';

const open = async (page: Page, path: string) => {
  const res = await page.goto(path);
  expect(res?.status()).toBe(200);
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
  await expect(page.locator('fieldset[data-ready="false"]')).toHaveCount(0);
};
const stored = (page: Page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), KEY);
const noOverflow = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
const axe = async (page: Page) => {
  // From the top: axe measures a control that is half under the sticky header as too small (target-size).
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  expect(r.violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
};
/** Answer the current question with its first displayed option. */
const pickFirst = (page: Page) => page.locator('[data-question] label').first().click();
const submitQuiz = async (page: Page) => {
  await page.locator('[data-quiz-submit]').click();
  await page.locator('[data-confirm-dialog][open]').getByRole('button', { name: 'Submit', exact: true }).click();
};

test.describe('progress tracking', () => {
  test('initial state: dashboard shows real zeros and the 64 available lessons of Units 1 to 5', async ({ page }) => {
    await open(page, 'my-learning/');
    await expect(page.locator('[data-my-learning="ready"]')).toHaveAttribute('data-mode', 'review');
    await expect(page.locator('[data-stat="overall"]')).toContainText('0%');
    await expect(page.locator('[data-stat="overall"]')).toContainText('0 of 64 available lessons complete');
    await expect(page.locator('[data-stat="coverage"]')).toContainText('64 of 64');
    await expect(page.locator('[data-unit-row="2"]')).not.toContainText('Not available yet');
    await expect(page.locator('[data-unit-row="5"]')).not.toContainText('Not available yet');
    await expect(page.locator('[data-continue-learning="start"]')).toBeVisible();
    await expect(page.locator('[data-achievement][data-earned="true"]')).toHaveCount(0);
    await expect(page.locator('[data-last-activity]')).toContainText('No learning activity');
    await noOverflow(page);
  });

  test('opening a lesson records a visit but does not complete it; Mark as complete / incomplete', async ({ page }) => {
    await open(page, L1);
    await expect(page.locator('[data-lesson-progress="incomplete"]')).toBeVisible();
    let s = await stored(page);
    expect(s.lessons['c403-u1-t01']).toMatchObject({ visits: 1, completedAt: null });
    await page.locator('[data-lesson-complete-toggle]').click();
    await expect(page.locator('[data-lesson-progress="complete"]')).toBeVisible();
    await expect(page.locator('[data-achievement-notice]')).toContainText('First Lesson Completed');
    await page.reload();
    await expect(page.locator('[data-lesson-progress="complete"]')).toBeVisible();
    s = await stored(page);
    expect(s.lessons['c403-u1-t01'].completedAt).not.toBeNull();
    expect(s.lessons['c403-u1-t01'].visits).toBe(2);
    await page.locator('[data-lesson-complete-toggle]').click();
    await expect(page.locator('[data-lesson-progress="incomplete"]')).toBeVisible();
    expect((await stored(page)).achievements['first-lesson']).toBeTruthy();
  });

  test('unit and overall progress, Continue Learning, recent lessons', async ({ page }) => {
    await open(page, L1);
    await page.locator('[data-lesson-complete-toggle]').click();
    await open(page, L3);
    await open(page, 'unit-1/');
    await expect(page.locator('[data-unit-progress="1/11"]')).toBeVisible();
    await expect(page.locator('[data-unit-lesson="c403-u1-t01"]')).toHaveAttribute('data-done', 'true');
    await open(page, '');
    await expect(page.locator('[data-continue-learning="resume"] [data-continue-link]')).toContainText('1.3 Common Language Runtime');
    await open(page, 'my-learning/');
    await expect(page.locator('[data-stat="overall"]')).toContainText('2%');
    await expect(page.locator('[data-completed-lessons] li')).toHaveCount(1);
    await expect(page.locator('[data-remaining-lessons] li')).toHaveCount(63);
    await expect(page.locator('[data-recent-lessons] li').first()).toContainText('1.3');
    await page.locator('[data-continue-link]').click();
    await expect(page).toHaveURL(new RegExp(`${L3}$`));
  });

  test('corrupted storage is set aside with a notice; the page keeps working', async ({ page }) => {
    await page.addInitScript((k) => {
      if (!sessionStorage.getItem('seeded')) {
        localStorage.setItem(k, '{"schema":1,"lessons":"<img src=x onerror=alert(1)>"');
        sessionStorage.setItem('seeded', '1');
      }
    }, KEY);
    await open(page, 'my-learning/');
    await expect(page.locator('[data-storage-status="recovered"]')).toBeVisible();
    expect(await page.evaluate((k) => localStorage.getItem(`${k}.unreadable`), KEY)).toContain('<img');
    await open(page, L1);
    await page.locator('[data-lesson-complete-toggle]').click();
    expect((await stored(page)).lessons['c403-u1-t01'].completedAt).toBeTruthy();
  });

  test('unavailable storage: progress works for the page and the student is told it will not be kept', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new DOMException('blocked', 'SecurityError');
        },
      });
    });
    await open(page, L1);
    await expect(page.locator('[data-storage-status="unavailable"]')).toBeVisible();
    await page.locator('[data-lesson-complete-toggle]').click();
    await expect(page.locator('[data-lesson-progress="complete"]')).toBeVisible();
  });

  test('review and production keys are separate', async ({ page }) => {
    await open(page, L1);
    // The island saves the visit after it hydrates, so wait for the key instead of reading once.
    await expect.poll(() => page.evaluate(() => Object.keys(localStorage))).toContain(KEY);
    const keys = await page.evaluate(() => Object.keys(localStorage));
    expect(keys).not.toContain('c403.learning.production');
    // The stored record belongs to the review build, and a reload still writes nothing under the production key.
    expect(await page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? '{}').mode, KEY)).toBe('review');
    await page.reload();
    await expect(page.locator('[data-lesson-progress]')).toBeVisible();
    expect(await page.evaluate(() => Object.keys(localStorage))).not.toContain('c403.learning.production');
  });
});

test.describe('Lab L01 completion', () => {
  test('opening modules does not complete the lab; performing every criterion does', async ({ page }) => {
    await open(page, 'labs/l01/');
    await open(page, 'labs/l01/clr/');
    await open(page, 'labs/l01/languages/');
    await open(page, 'labs/l01/');
    await expect(page.locator('[data-lab-progress="0/5"]')).toBeVisible();
    expect((await stored(page))?.labs ?? {}).toEqual({});

    await open(page, 'labs/l01/compilation/');
    const steps = await page.locator('[data-step-select] option').count();
    await page.locator('[data-step-select]').selectOption(String(steps - 1));
    await expect(page.locator('[data-criterion="compilation:journey-end"]')).toHaveAttribute('data-met', 'true');

    await open(page, 'labs/l01/clr/');
    const components = await page.locator('[data-component]').evaluateAll((els) => els.map((e) => e.getAttribute('data-component')));
    expect(components).toHaveLength(8);
    for (const id of components) await page.locator(`[data-component="${id}"]`).click();
    await expect(page.locator('[data-lab-module-progress="clr"]')).toHaveAttribute('data-complete', 'true');

    await open(page, 'labs/l01/cts-cls/');
    await page.locator('[data-cls-warnings] button').nth(1).click();
    await expect(page.locator('[data-lab-module-progress="cts-cls"]')).toHaveAttribute('data-complete', 'false');
    await page.locator('[data-cls-warnings] button').nth(0).click();
    await expect(page.locator('[data-lab-module-progress="cts-cls"]')).toHaveAttribute('data-complete', 'true');

    await open(page, 'labs/l01/languages/');
    await expect(page.locator('[data-criterion="languages:language-csharp"]')).toHaveAttribute('data-met', 'false');
    for (const name of ['Visual Basic', 'F#', 'C#']) await page.getByRole('tab', { name }).click();
    await expect(page.locator('[data-lab-module-progress="languages"]')).toHaveAttribute('data-complete', 'true');

    await open(page, 'labs/l01/assembly-il/');
    await page.locator('[data-code-view] [data-line="13"] button').click();
    await expect(page.locator('[data-lab-module-progress="assembly-il"]')).toHaveAttribute('data-complete', 'false');
    await page.locator('[data-il-view] [data-offset="IL_001a"] button').click();
    await expect(page.locator('[data-achievement-notice]')).toContainText('First Interactive Lab Completed');

    await open(page, 'labs/l01/');
    await expect(page.locator('[data-lab-progress="complete"]')).toBeVisible();
    await open(page, 'my-learning/');
    await expect(page.locator('[data-lab-summary="L01"]')).toContainText('5 of 5 modules complete');
    await expect(page.locator('[data-achievement="first-lab"]')).toHaveAttribute('data-earned', 'true');
  });
});

test('without the practice answers the quiz page says it cannot score', async ({ page }) => {
  test.skip(PRACTICE_ANSWERS, 'practice answers are present on this machine');
  await open(page, 'quiz/unit-1/');
  await expect(page.locator('[data-no-answers]')).toBeVisible();
  await expect(page.locator('[data-quiz-start]')).toBeDisabled();
});

test.describe('Unit 1 quiz', () => {
  test.skip(!PRACTICE_ANSWERS, NO_ANSWERS);
  test('setup: practice notice, four modes, topic picker, noindex', async ({ page }) => {
    await open(page, 'quiz/unit-1/');
    await expect(page.locator('[data-quiz-classification]')).toContainText(
      released ? 'Self-assessment practice.' : 'Self-assessment practice, draft',
    );
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
    await expect(page.locator('[data-mode-option]')).toHaveCount(4);
    await expect(page.locator('[data-no-answers]')).toHaveCount(0);
    await page.locator('[data-mode-option="topic"]').check();
    await expect(page.locator('[data-topic-select] option')).toHaveCount(11);
    await expect(page.locator('[data-quiz-start]')).toHaveText(/\(4 questions\)/);
    await page.locator('[data-mode-option="complete"]').check();
    await expect(page.locator('[data-quiz-start]')).toHaveText(/\(44 questions\)/);
    await noOverflow(page);
  });

  for (const [mode, n] of [
    ['quick', 10],
    ['standard', 20],
    ['complete', 44],
  ] as const) {
    test(`${mode}: ${n} questions, no answers before submission, unanswered counted, results and history`, async ({ page }) => {
      await open(page, 'quiz/unit-1/');
      await page.locator(`[data-mode-option="${mode}"]`).check();
      await page.locator('[data-quiz-start]').click();
      await expect(page.locator('[data-quiz-position]')).toContainText(`question 1 of ${n}`);
      await expect(page.locator('[data-quiz-palette] button')).toHaveCount(n);
      await pickFirst(page);
      await expect(page.locator('[data-feedback]')).toHaveCount(0);
      await expect(page.locator('[data-quiz-check]')).toHaveCount(0);
      await page.locator('[data-quiz-next]').click();
      await expect(page.locator('[data-quiz-position]')).toContainText(`question 2 of ${n}`);
      await page.locator('[data-quiz-prev]').click();
      await expect(page.locator('[data-quiz-answered]')).toHaveText(`1 of ${n} answered`);
      await page.locator('[data-quiz-submit]').click();
      await expect(page.locator('[data-confirm-unanswered]')).toHaveAttribute('data-confirm-unanswered', String(n - 1));
      await page.getByRole('button', { name: 'Cancel' }).click();
      await expect(page.locator('[data-quiz-running]')).toBeVisible();
      await submitQuiz(page);
      await expect(page.locator('[data-quiz-results]')).toBeVisible();
      await expect(page.locator('[data-quiz-results]')).toContainText('not an examination mark');
      await expect(page.locator('[data-review]')).toHaveCount(n);
      await expect(page.locator('[data-review]').first()).toContainText('Your answer:');
      const s = await stored(page);
      expect(s.quizAttempts).toHaveLength(1);
      expect(s.quizAttempts[0]).toMatchObject({ mode, total: n, answered: 1 });
      expect(s.quizAttempts[0].byTopic.reduce((a: number, t: { total: number }) => a + t.total, 0)).toBe(n);
      await expect(page.locator('[data-topic-results] [data-topic-row] a').first()).toHaveAttribute('href', /\/unit-1\/1-/);
      await expect(page.locator('[data-achievement-notice]')).toContainText('First Quiz Completed');
      await page.locator('[data-quiz-retry]').click();
      await expect(page.locator('[data-quiz-answered]')).toHaveText(`0 of ${n} answered`);
      await page.locator('[data-quiz-submit]').click();
      await page.locator('[data-confirm-dialog][open]').getByRole('button', { name: 'Submit', exact: true }).click();
      await page.locator('[data-quiz-new]').click();
      await expect(page.locator(`[data-history-mode="${mode}"]`)).toContainText('2 attempts');
    });
  }

  test('topic practice: immediate feedback with explanation and lesson link; answers locked after checking', async ({ page }) => {
    await open(page, 'quiz/unit-1/');
    await page.locator('[data-mode-option="topic"]').check();
    await page.locator('[data-topic-select]').selectOption('c403-u1-t04');
    await page.locator('[data-quiz-start]').click();
    await expect(page.locator('[data-quiz-palette] button')).toHaveCount(4);
    await expect(page.locator('[data-quiz-check]')).toBeDisabled();
    await pickFirst(page);
    await page.locator('[data-quiz-check]').click();
    await expect(page.locator('[data-feedback]')).toBeVisible();
    await expect(page.locator('[data-feedback] a')).toHaveAttribute('href', /1-4-common-type-system/);
    await expect(page.locator('[data-question] input').first()).toBeDisabled();
    await submitQuiz(page);
    expect((await stored(page)).quizAttempts[0]).toMatchObject({ mode: 'topic', topic: 'c403-u1-t04', total: 4 });
  });

  test('question order is randomised between attempts', async ({ page }) => {
    await open(page, 'quiz/unit-1/');
    const orders: string[] = [];
    for (let i = 0; i < 2; i++) {
      await page.locator('[data-mode-option="complete"]').check();
      await page.locator('[data-quiz-start]').click();
      const ids: string[] = [];
      for (let k = 0; k < 4; k++) {
        ids.push((await page.locator('[data-question]').getAttribute('data-question'))!);
        await page.locator('[data-quiz-next]').click();
      }
      orders.push(ids.join(','));
      await submitQuiz(page);
      await page.locator('[data-quiz-new]').click();
    }
    // Same first four of 44 questions in the same order twice: probability about 1 in 3.4 million.
    expect(orders[0]).not.toBe(orders[1]);
  });

  test('keyboard: modes, options and navigation are operable; focus moves to the question heading', async ({ page }) => {
    await open(page, 'quiz/unit-1/');
    await page.locator('[data-mode-option="quick"]').focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-quiz-position]')).toBeFocused();
    await page.locator('[data-question] input').first().focus();
    await page.keyboard.press('Space');
    await expect(page.locator('[data-quiz-answered]')).toHaveText('1 of 10 answered');
  });

  for (const theme of ['light', 'dark'] as const) {
    test(`axe: quiz setup, running and results (${theme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      await open(page, 'quiz/unit-1/');
      await axe(page);
      await page.locator('[data-mode-option="topic"]').check();
      await page.locator('[data-quiz-start]').click();
      await pickFirst(page);
      await page.locator('[data-quiz-check]').click();
      await axe(page);
      await submitQuiz(page);
      await axe(page);
    });
  }
});

test.describe('My Learning and data management', () => {
  test('export, reset with confirmation, import with confirmation', async ({ page }) => {
    await open(page, L1);
    await page.locator('[data-lesson-complete-toggle]').click();
    await open(page, 'my-learning/');
    const download = page.waitForEvent('download');
    await page.locator('[data-export]').click();
    const file = await (await download).path();
    const fs = await import('node:fs');
    const text = fs.readFileSync(file, 'utf8');
    expect(JSON.parse(text)).toMatchObject({ schema: 1, app: 'c403-learning-lab', mode: 'review' });

    await page.locator('[data-reset]').click();
    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.locator('[data-stat="overall"]')).toContainText('2%');
    await page.locator('[data-reset]').click();
    await page.locator('[data-confirm-dialog][open]').getByRole('button', { name: 'Reset progress' }).click();
    await expect(page.locator('[data-stat="overall"]')).toContainText('0%');
    expect(await stored(page)).toBeNull();
    expect(await page.evaluate(() => localStorage.getItem('csdn-lab:theme'))).toBeDefined();

    await page.locator('[data-import]').setInputFiles({ name: 'p.json', mimeType: 'application/json', buffer: Buffer.from(text) });
    await expect(page.locator('[data-import-summary]')).toContainText('1 completed lessons');
    await page.locator('[data-confirm-dialog][open]').getByRole('button', { name: 'Replace progress' }).click();
    await expect(page.locator('[data-stat="overall"]')).toContainText('2%');
    await expect(page.locator('[data-achievement="first-lesson"]')).toHaveAttribute('data-earned', 'true');
  });

  test('invalid imports are rejected with clear errors and change nothing', async ({ page }) => {
    await open(page, 'my-learning/');
    const bad = [
      ['not json', 'not valid JSON'],
      ['{"hello":"world"}', 'not a C# .NET Learning Lab progress file'],
      [JSON.stringify({ schema: 1, app: 'c403-learning-lab', mode: 'production' }), 'production build'],
      [JSON.stringify({ schema: 7 }), 'newer version'],
    ];
    for (const [content, message] of bad) {
      await page.locator('[data-import]').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from(content) });
      await expect(page.locator('[data-import-errors]')).toContainText(message);
      await expect(page.locator('[data-confirm-dialog][open]')).toHaveCount(0);
    }
    expect(await stored(page)).toBeNull();
  });

  test('privacy note explains browser-only storage and no personal data', async ({ page }) => {
    await open(page, 'my-learning/');
    const note = page.locator('[data-privacy-note]');
    await expect(note).toContainText('stored only in this browser');
    await expect(note).toContainText('no account');
    await expect(note).toContainText('does not move automatically');
    await expect(note).toContainText('Clearing this browser');
    await expect(note).toContainText('no name, roll number, e-mail address');
    await expect(page.locator('[data-self-reported]')).toContainText('not certified academic results');
  });

  test('no request leaves the local server while learning, quizzing and managing progress', async ({ page }) => {
    const external: string[] = [];
    page.on('request', (r) => {
      if (!r.url().startsWith('http://127.0.0.1:')) external.push(r.url());
    });
    await open(page, L1);
    await page.locator('[data-lesson-complete-toggle]').click();
    if (PRACTICE_ANSWERS) {
      await open(page, 'quiz/unit-1/');
      await page.locator('[data-quiz-start]').click();
      await submitQuiz(page);
    }
    await open(page, 'my-learning/');
    await page.locator('[data-export]').click();
    expect(external).toEqual([]);
  });

  for (const theme of ['light', 'dark'] as const) {
    test(`axe: My Learning with activity (${theme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      await open(page, L1);
      await page.locator('[data-lesson-complete-toggle]').click();
      await open(page, 'my-learning/');
      await axe(page);
      await page.locator('[data-reset]').click();
      await axe(page);
    });
  }
});
