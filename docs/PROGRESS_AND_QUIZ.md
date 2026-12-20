# Progress Tracking, Unit Quiz and Developer Passport (Phase 1d)

Status: implemented 2026-12-10 (D-030). The quiz is in the **local review build only**; nothing here is
published. Practice answers and explanations are **unapproved academic drafts** (P-15, P-18).

## 1. Principles

- **Browser-local only.** Progress is kept in the student's browser (`localStorage`). There is no account,
  server, backend, synchronisation, analytics or external service. No request leaves the site.
- **No personal information.** Only stable ids (topics, labs, questions, achievements), counts, scores and
  timestamps. No name, roll number, e-mail address or free text is ever stored.
- **Honest figures.** Every dashboard number comes from the student's own activity and from the content that
  exists in the current build. Lessons that are not yet available never count against the student.
- **Opening is not completing.** A lesson is complete only after an explicit "Mark as complete"; a lab only
  after its completion criteria are met (section 5).

## 2. Files

| Path (under `website/`) | Role |
|---|---|
| `src/lib/progress/schema.ts` | Schema v1, storage keys, limits, strict validator |
| `src/lib/progress/actions.ts` | Pure transitions: visit, complete/incomplete, lab criterion, quiz attempt |
| `src/lib/progress/migrate.ts` | Migration framework (no migrations yet; newer data is never rewritten) |
| `src/lib/progress/io.ts` | Export (versioned JSON) and strict import |
| `src/lib/progress/stats.ts` | Dashboard calculations and the build catalog types |
| `src/lib/progress/store.ts` | Storage-backed store (injectable storage; never throws) |
| `src/lib/progress/client.ts` | Browser singleton, `useProgress()` hook, build mode from `<html data-build-mode>` |
| `src/lib/passport/rules.ts` | Developer Passport achievements and award rule |
| `src/lib/quiz/` | Quiz engine: seeded RNG, selection, option shuffle, scoring, bank validation |
| `src/lib/assessments.ts` | Build-time loading of the question bank and the practice answers |
| `src/lib/catalog.ts` | What this build contains (lessons, units, labs, quizzes), passed to islands |
| `src/labs/l01/completion.ts` | Lab L01 completion criteria |
| `src/components/progress/` | Islands: `LessonProgress`, `ContinueLearning`, `UnitProgress`, `LabProgress`, `MyLearning`, shared UI |
| `src/components/quiz/QuizApp.tsx` | Quiz island |
| `src/pages/my-learning.astro` | My Learning (both builds) |
| `src/routes/quiz/[quiz].astro` | Unit 1 quiz page (gated route, review build only) |

## 3. Storage and schema (version 1)

Keys: `c403.learning.review` (local review build) and `c403.learning.production` (production build). The two
builds never read each other's data, and an export from one cannot be imported into the other. Unreadable data
is moved to `<key>.unreadable` rather than deleted. The theme preference (`csdn-lab:theme`, Phase 1a) is separate
and is not affected by Reset.

```text
{ schema: 1, app: "c403-learning-lab", mode: "review" | "production",
  createdAt, updatedAt, lastActivityAt | null,      ISO-8601 UTC times
  lastLesson: topicId | null, recent: topicId[] (max 6, most recent first),
  lessons: { [topicId]: { firstVisitedAt, lastVisitedAt, visits, completedAt | null } },
  labs: { [labId]: { criteria: "module:criterion"[], completedAt | null } },
  quizAttempts: [ { id, quiz: "unit-1", mode, topic | null, startedAt, submittedAt,
                    questionIds[], total, answered, correct, percent, byTopic[] } ] (max 100),
  achievements: { [achievementId]: earnedAt },
  activities?: { [activityId]: doneAt } }            optional since Batch 1, for example "p2-26", "oop-03"
```

`activities` is an optional addition, not a new schema version: records and exports made before Batch 1 stay valid
unchanged and the field appears only when a practical or OOP module is first marked as done. A file that contains it
is refused by an older copy of the site, as any unknown key is. No migration was needed.

Validation (on load and on import) accepts only these keys; topic ids must be official syllabus ids; lab,
criterion, question, attempt and achievement ids must match fixed patterns; numbers are bounded integers; the
percentage must equal `round(correct / total × 100)`; topic breakdowns must add up. Imports are limited to
1 MB (256 KB before Batch 1; a full history of 88-question tests would have exceeded that). Imported data is only ever rendered as text, never as HTML, so it cannot carry executable content.

| Situation | Behaviour |
|---|---|
| Storage unavailable (blocked, private mode) | Works for the current page; notice "will not be kept" |
| Corrupted or tampered data | Set aside as `.unreadable`, fresh record, notice |
| Data from a newer schema | Left untouched, nothing saved, notice |
| Older schema (future) | Upgraded step by step by `MIGRATIONS` |

## 4. Integration

- **Lesson pages:** visit recorded on open; Mark as complete / Mark as incomplete; screen-reader announcement.
- **Homepage:** Continue Learning (only when lessons exist in the build).
- **Unit pages:** unit progress over available lessons (and, in the review build, links to the unit's quiz, labs and practicals).
- **Lab L01 pages:** criteria checklist for the module; overview shows all modules.
- **My Learning:** overall and unit progress, official coverage versus available content, completed, remaining
  and recent lessons, labs, quiz performance, Passport, export/import/reset, privacy explanation.
- **Practicals and OOP modules (Batch 1):** "Mark as done" on each page; My Learning lists them in their own
  sections. They never count toward official syllabus coverage or the lesson percentage.
- **Navigation:** "My Learning" in the main menu.

Continue Learning: the last visited lesson if it is not complete; otherwise the next available lesson (in
syllabus order, wrapping around) that is not complete; otherwise a "you have completed every available lesson"
message.

## 5. Lab L01 completion criteria

| Module | Criteria (all required) |
|---|---|
| A. Compilation and execution | Reach the last step of a program's journey |
| B. CLR architecture | View each of the 8 CLR components after a student action (select, tour or keyboard); the component shown on load does not count by itself |
| C. CTS and CLS | Select each compiler warning (CS3005, CS3001) |
| D. Multiple languages | Choose each language tab (C#, Visual Basic, F#); the default tab counts only once chosen |
| E. Assembly and IL | Select a source line (source → IL) and a CIL instruction (IL → source) |

The lab is complete when all 16 criteria are met. Tests: `tests/unit/lab-l01-modules.test.ts`,
`tests/e2e-review/progress-quiz.spec.ts`.

### Labs L06 and L07 completion criteria (Phase 2b.1)

Each scenario has two criteria: `<slug>:finish` (run the program to its last step) and `<slug>:predict` (answer the
scenario's prediction question correctly; a wrong answer records nothing). L06: 6 scenarios, 12 criteria. L07: 8
scenarios, 16 criteria. Opening a page records nothing. The same schema, `recordLabCriterion`, lab progress panel,
My Learning card ("n of m scenarios complete") and Continue Learning are used; no new achievement, XP or level.
Tests: `tests/unit/lab-exec-model.test.ts`, `tests/e2e-review/lab-exec.spec.ts`.

### Labs L08 and L09 completion criteria (Batch 2)

Opening a page never completes a scenario. A scenario is complete when the student has (1) made the simulated
control raise an event that the demonstration handles, (2) answered the prediction question correctly and,
where the scenario has a walkthrough, (3) reached the last walkthrough step. A lab is complete when every
scenario is. Criteria ids are `<scenario>:event`, `<scenario>:predict` and `<scenario>:walkthrough`
(`src/labs/winforms/completion.ts`).

Practical programs and mini projects (`p3-01`, `mp-02`) are marked done by the student; the mark is
self-reported. Practice quizzes exist for Units 1 to 4.

## 6. Quiz engine

Questions come only from `5_QuestionBank/Unit-N/mcq.yaml` (no copy): Unit 1 has 44, Unit 2 (Batch 1) has 88.
Each unit has its own page, `/quiz/unit-N/`, built only while its `UN-PRACTICE` entry is visible. Modes (renamed in
Batch 1, stored ids unchanged): Topic Practice (all questions of one topic: 4 in Unit 1, 11 in Unit 2), Quick Test
(10), Standard Test (20), both spread evenly over the unit's topics, and Complete Unit Test (the whole bank).
A question may carry `code`, shown as preformatted text in the question and in the review. Question order and option order are shuffled (seeded mulberry32; true/false keeps its order).
Scoring always uses the original option indexes, so shuffling cannot change a result. Multiple-answer questions
need exactly the right set. Unanswered questions score zero: **no negative marking and no time limit**.
Topic Practice may check each answer immediately; the other modes show answers and explanations only after the
student confirms submission. Results: score, percentage, answered count, topic-wise table with lesson links,
per-question review with explanations; Retry builds a new random order; attempts are kept in local history. "By topic, over all attempts" adds up the stored attempts of that quiz and
offers Topic Practice for each topic; My Learning shows the same figures for every quiz. The attempt history keeps
the schema's existing limit.

## 7. Practice answers versus confidential material

A static website sends everything it shows to the browser; any answer delivered to a page can be read with the
browser's developer tools. Obfuscation, minification or encoding would not change that, so none is claimed.

| | Restricted faculty answer key | Self-assessment practice answers |
|---|---|---|
| File | `5_QuestionBank/Unit-1/_private/mcq-answer-key.yaml` | `5_QuestionBank/Unit-1/practice/mcq-practice-answers.yaml` |
| Classification | Restricted, faculty only | `self-assessment-practice`, draft |
| Git | Ignored (`**/_private/`) | Ignored (`5_QuestionBank/**/practice/`) until P-18 |
| Used by the website | Never | Local review build only |
| In build output | Never (checked) | Review build only, as page data; never in production (checked) |

Unit 2 uses the same three-file arrangement: `5_QuestionBank/Unit-2/mcq.yaml` (committed, no answers),
`Unit-2/practice/mcq-practice-answers.yaml` and `Unit-2/_private/` (MCQ key and written-answer key), both
git-ignored. Without the practice file a build still succeeds: the quiz page states that it cannot score and its
Start button is disabled.

The Unit 1 practice file was prepared on 2026-12-10 for the 44 original practice questions, the Unit 2 file on
2026-12-12 for 88; its answers and
explanations are drafts pending faculty review (P-15). Confidential examination material, if any, must never be
placed in a practice dataset. `content-sources.json` → `assessments` names the files; validation refuses an
answers path in a restricted location. Publication of the practice answers is pending (P-18, Phase 1e).

Safeguards: `scripts/check-dist.mjs` fails a build whose output contains the raw answer-key or practice files,
quiz pages of an unapproved assessment, any practice question text or answer explanation (production), or any
lab data or script of an unapproved lab (production); `tests/e2e/my-learning.spec.ts` inspects the scripts that
production pages load; lab and quiz pages are injected routes (`astro.config.mjs`) so that a production build
never compiles them.

## 8. Developer Passport (minimal)

| Id | Achievement | Rule |
|---|---|---|
| `first-lesson` | First Lesson Completed | Any lesson marked complete |
| `first-lab` | First Interactive Lab Completed | Any lab with all criteria met |
| `first-quiz` | First Quiz Completed | Any submitted attempt |
| `first-perfect-score` | First Perfect Quiz Score | All correct in a Quick, Standard or Complete attempt (not Topic Practice) |
| `unit-1-complete` | Unit 1 Learning Completed | All 11 official Unit 1 lessons marked complete |
| `unit-2-complete` | Unit 2 Learning Completed (Batch 1) | All 8 official Unit 2 lessons marked complete |
| `unit-3-complete` | Unit 3 Learning Completed (Batch 2) | All 19 official Unit 3 lessons marked complete |
| `unit-4-complete` | Unit 4 Learning Completed (Batch 2) | All 13 official Unit 4 lessons marked complete |

Awards are checked after every change, stored once (id → time) and never duplicated. "Mark as incomplete"
does not remove an earned achievement; Reset does. **Extension:** add an entry to `ACHIEVEMENTS` with a new
stable id, a `requires` value and a pure `earned(state, context)` rule, and a unit test. No XP, levels, tiers or
leaderboards exist (not authorised).

## 9. Portability

Export downloads `csharp-learning-lab-progress-<mode>-<date>.json`. Import validates the file, shows a summary
and asks for confirmation before replacing progress; errors are listed and nothing changes. Reset asks for
confirmation and removes the site's progress (and any set-aside copy) from this browser.

## 10. Self-reported records and the fresh-clone limitation

Every progress figure, quiz score and achievement is a **browser-local, self-reported learning record**. It is
not a certified academic result, mark, attendance record or certificate, and the college never receives it. The
pages say so (`[data-self-reported]` on My Learning; quiz results; lesson progress).

The practice answers file is git-ignored until P-18 is decided, so a fresh clone (and CI) builds a review quiz
that cannot score: the page shows a notice, Start is disabled and the quiz e2e tests are reported SKIPPED with
the reason (W-053). Unit tests exercise the engine with synthetic fixtures (W-054). Options for resolving this:

| Option | Effect |
|---|---|
| A. Approve a separate public-practice dataset (recommended; proposal in `PUBLICATION_DECISIONS.md`, P-18) | Tracked file with only self-assessment questions, answers and explanations, approved per question set; fresh clone and CI can build and score the approved quiz; restricted key stays out of Git |
| B. Keep answers private; CI uses synthetic fixtures only | No public quiz; fresh clone cannot score the real quiz |
| C. Supply answers to CI through a secret | Rejected: CI would depend on restricted data and the answers would still be readable in the built site |

## Batch 3 additions (2026-12-13)

- **Quiz Centre** (`/quiz/`): choose units, 10, 20 or 50 questions, difficulty, weak topics only and an optional
  timer. A timed test submits itself when the time ends. It needs the local practice answers, like the unit quizzes.
- **Stored data:** schema version is still 1. New allowed values are quiz `course`, mode `mixed`, and activity ids
  `cap-NN` and `exam-NN`. Older exports import unchanged. A test checks that 100 long mixed attempts stay below the
  1 MB import limit.
- **My Learning:** recommended next steps, course summary including mixed attempts, topics to revise, recent
  history, separate groups for practical programs, mini projects, supplementary modules, capstone and examination
  preparation, and seven optional coding missions.
- **Developer Passport:** 21 milestones. They are personal records in one browser, not certificates, and there are
  no points or leaderboards. An earned milestone stays until progress is reset.
