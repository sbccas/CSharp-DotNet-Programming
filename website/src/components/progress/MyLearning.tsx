/**
 * "My Learning" dashboard. Every figure comes from browser-local progress and from the content
 * that exists in this build; nothing is estimated or invented.
 */
import { Award, Download, Lock, RotateCcw, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { ACHIEVEMENTS, ACHIEVEMENT_IDS } from '../../lib/passport/rules';
import { MISSIONS, stepDone, type MissionStep } from '../../lib/passport/missions';
import { buildMode, getStore, OFFICIAL_TOPICS, useProgress } from '../../lib/progress/client';
import { exportFileName, exportJson, parseImport } from '../../lib/progress/io';
import type { ProgressState } from '../../lib/progress/schema';
import {
  activityStats,
  labStats,
  lessonStats,
  quizStats,
  quizTopicStats,
  recentHistory,
  recentLessons,
  recommendedNext,
  weakTopics,
  type Catalog,
} from '../../lib/progress/stats';
import { withBase } from '../../lib/base';
import { MODE_LABEL } from '../../lib/quiz/types';
import ContinueLearning from './ContinueLearning';
import { btn, btnDanger, card, ConfirmDialog, formatDate, ProgressBar, StorageNotice } from './ui';
import { gated } from '../../lib/hydration';

function Stat({ label, value, note, id }: { label: string; value: string; note?: string; id: string }) {
  return (
    <div className={card} data-stat={id}>
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-2xl font-bold text-ink">{value}</p>
      {note && <p className="mt-1 text-xs text-muted">{note}</p>}
    </div>
  );
}

function MyLearning({ catalog }: { catalog: Catalog }) {
  const { state, status } = useProgress();
  const [pending, setPending] = useState<ProgressState | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [importErrors, setImportErrors] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  if (!state)
    return (
      <p className="text-muted" data-my-learning="loading">
        Loading your progress…
      </p>
    );

  const ls = lessonStats(state, catalog);
  const recent = recentLessons(state, catalog);
  const quizzes = catalog.quizzes.map((quiz) => ({ quiz, qs: quizStats(state, quiz.id), topics: quizTopicStats(state, quiz.id) }));
  const mixed = quizStats(state, 'course').attempts;
  const attemptCount = quizzes.reduce((n, q) => n + q.qs.attempts.length, 0) + mixed.length;
  const bestPercent = Math.max(-1, ...quizzes.map((q) => q.qs.best?.percent ?? -1));
  const labs = catalog.labs.map((l) => ({ lab: l, st: labStats(state, l) }));
  const has = {
    lessons: catalog.lessons.length > 0,
    labs: catalog.labs.length > 0,
    quiz: catalog.quizzes.length > 0,
    practicals: catalog.practicals.length > 0,
    supplementary: catalog.supplementary.length > 0,
    projects: (catalog.capstone?.length ?? 0) > 0,
  };
  const weak = weakTopics(state).slice(0, 5);
  const suggestions = recommendedNext(state, catalog);
  const history = recentHistory(state, catalog);
  // Where a mission step is done: the lesson, lab, scenario, project or the list of programs.
  const stepLink = (step: MissionStep): { text: string; href: string } | null => {
    if (step.kind === 'lesson') {
      const l = catalog.lessons.find((x) => x.id === step.id);
      return l ? { text: `Lesson ${l.code} ${l.title}`, href: l.href } : null;
    }
    if (step.kind === 'lab') {
      const l = catalog.labs.find((x) => x.id === step.id);
      return l ? { text: `Lab ${l.id} ${l.title}`, href: l.href } : null;
    }
    if (step.kind === 'scenario') {
      const m = catalog.labs.find((x) => x.id === step.lab)?.modules.find((x) => x.slug === step.slug);
      return m ? { text: `Lab ${step.lab}: ${m.title}`, href: m.href } : null;
    }
    if (step.kind === 'practical') {
      const unit = step.prefix.slice(1, 2);
      return has.practicals ? { text: `Any one Unit ${unit} practical program`, href: withBase('practicals/') } : null;
    }
    const a = catalog.capstone?.find((x) => x.id === step.id);
    return a ? { text: a.title, href: a.href } : null;
  };
  const missions = MISSIONS.map((m) => ({
    ...m,
    links: m.steps.map((step) => ({ link: stepLink(step), done: stepDone(state, step) })),
  })).filter((m) => m.links.every((x) => x.link));
  const activityGroup = (key: string, title: string, note: string, list: Catalog['practicals']) => ({
    key,
    title,
    note,
    list: activityStats(state, list),
  });
  const topicLabel = (id: string) => {
    const l = catalog.lessons.find((x) => x.id === id);
    return l ? `${l.code} ${l.title}` : id;
  };

  const doExport = () => {
    const blob = new Blob([exportJson(state)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = exportFileName(state, new Date());
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    setMessage('Progress exported as a JSON file.');
  };

  const onFile = async (f: File | undefined) => {
    setImportErrors([]);
    if (!f) return;
    const r = parseImport(await f.text(), { mode: buildMode(), knownTopics: OFFICIAL_TOPICS, knownAchievements: ACHIEVEMENT_IDS });
    if (fileRef.current) fileRef.current.value = '';
    if (!r.ok) {
      setImportErrors(r.errors);
      setMessage('Import failed. Your current progress was not changed.');
      return;
    }
    setPending(r.state);
  };

  return (
    <div className="space-y-8" data-my-learning="ready" data-mode={state.mode}>
      <StorageNotice status={status} />
      <p
        role="status"
        aria-live="polite"
        className={message ? 'rounded-card border border-line bg-surface-2 p-3 text-sm text-ink' : 'sr-only'}
        data-progress-message
      >
        {message}
      </p>

      <section aria-labelledby="overview-title" className="space-y-3">
        <h2 id="overview-title" className="text-xl font-semibold text-ink">
          Overview
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Stat
            id="overall"
            label="Overall progress"
            value={ls.percent === null ? 'No lessons yet' : `${ls.percent}%`}
            note={
              has.lessons
                ? `${ls.completed.length} of ${ls.available} available lessons complete`
                : 'No lessons are available in this build yet.'
            }
          />
          <Stat
            id="coverage"
            label="Syllabus coverage on this site"
            value={`${ls.available} of ${ls.official}`}
            note="Official topics with a lesson available here. Topics without a lesson do not count against you."
          />
          <Stat
            id="labs"
            label="Interactive labs"
            value={has.labs ? `${labs.filter((l) => l.st.complete).length} of ${labs.length}` : 'None yet'}
            note={has.labs ? 'Labs completed' : 'No interactive lab is available in this build yet.'}
          />
          <Stat
            id="quiz"
            label="Quiz attempts"
            value={has.quiz ? String(attemptCount) : 'None yet'}
            note={
              has.quiz ? (bestPercent >= 0 ? `Best score ${bestPercent}%` : 'No attempt yet') : 'No quiz is available in this build yet.'
            }
          />
        </div>
        <ProgressBar value={ls.percent} label="Overall progress over available lessons" />
        <p className="text-sm text-muted" data-last-activity>
          {state.lastActivityAt
            ? `Last learning activity: ${formatDate(state.lastActivityAt)}.`
            : 'No learning activity recorded in this browser yet.'}
        </p>
      </section>

      <ContinueLearning catalog={catalog} />

      {suggestions.length > 0 && (
        <section aria-labelledby="next-title" className={`${card} space-y-2`} data-recommended>
          <h2 id="next-title" className="text-xl font-semibold text-ink">
            Recommended next
          </h2>
          <ul className="space-y-1 text-sm">
            {suggestions.map((x) => (
              <li key={x.kind} data-suggestion={x.kind}>
                <span className="text-muted">{x.why}: </span>
                <a href={x.href}>{x.title}</a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="summary-title" className={`${card} space-y-2 text-sm`} data-course-summary>
        <h2 id="summary-title" className="text-xl font-semibold text-ink">
          Course summary
        </h2>
        <p className="text-ink">
          {ls.completed.length} of {ls.available} lessons, {labs.filter((l) => l.st.complete).length} of {labs.length} labs,{' '}
          {activityStats(state, catalog.practicals).done} of {catalog.practicals.length} programs and mini projects, {attemptCount} quiz
          attempts{mixed.length ? ` (${mixed.length} mixed)` : ''}, {activityStats(state, catalog.capstone ?? []).done} of{' '}
          {catalog.capstone?.length ?? 0} capstone.
        </p>
        <h3 className="font-semibold text-ink">Topics to revise</h3>
        {weak.length ? (
          <ul className="space-y-1" data-weak-topics>
            {weak.map((t) => (
              <li key={t.topic}>
                {topicLabel(t.topic)}: {t.correct} of {t.total} correct ({t.percent}%)
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted">None at present. A topic is listed after at least three answers with under 60 percent correct.</p>
        )}
        <h3 className="font-semibold text-ink">Recent history</h3>
        {history.length ? (
          <ul className="space-y-1" data-history>
            {history.map((e) => (
              <li key={`${e.at}-${e.text}`}>
                {formatDate(e.at)}: {e.text}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted">Nothing recorded yet.</p>
        )}
      </section>

      <section aria-labelledby="units-title" className="space-y-3">
        <h2 id="units-title" className="text-xl font-semibold text-ink">
          Progress by unit
        </h2>
        <div className="overflow-x-auto" tabIndex={0} aria-label="Progress by unit (table)">
          <table className="w-full min-w-[36rem] text-left text-sm" data-units-table>
            <thead>
              <tr className="border-b border-line text-muted">
                <th scope="col" className="py-2 pr-3 font-medium">
                  Unit
                </th>
                <th scope="col" className="py-2 pr-3 font-medium">
                  Official topics
                </th>
                <th scope="col" className="py-2 pr-3 font-medium">
                  Lessons available
                </th>
                <th scope="col" className="py-2 pr-3 font-medium">
                  Completed
                </th>
                <th scope="col" className="w-1/4 py-2 font-medium">
                  Progress
                </th>
              </tr>
            </thead>
            <tbody>
              {ls.units.map((u) => (
                <tr key={u.number} className="border-b border-line" data-unit-row={u.number}>
                  <th scope="row" className="py-2 pr-3 font-medium text-ink">
                    {u.number}. {u.title}
                  </th>
                  <td className="py-2 pr-3">{u.official}</td>
                  <td className="py-2 pr-3">{u.available}</td>
                  <td className="py-2 pr-3">{u.available ? u.completed : '–'}</td>
                  <td className="py-2">
                    {u.available ? (
                      <ProgressBar value={u.percent} label={`Unit ${u.number} progress`} />
                    ) : (
                      <span className="text-muted">Not available yet</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {has.lessons && (
        <section aria-labelledby="lessons-title" className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <h2 id="lessons-title" className="sr-only">
            Lessons
          </h2>
          <div className={card} data-completed-lessons>
            <h3 className="font-semibold text-ink">Completed ({ls.completed.length})</h3>
            {ls.completed.length ? (
              <ul className="mt-2 space-y-1 text-sm">
                {ls.completed.map((l) => (
                  <li key={l.id}>
                    <a href={l.href}>
                      {l.code} {l.title}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-muted">None yet. Use “Mark as complete” at the end of a lesson.</p>
            )}
          </div>
          <div className={card} data-remaining-lessons>
            <h3 className="font-semibold text-ink">Remaining ({ls.remaining.length})</h3>
            {ls.remaining.length ? (
              <ul className="mt-2 space-y-1 text-sm">
                {ls.remaining.map((l) => (
                  <li key={l.id}>
                    <a href={l.href}>
                      {l.code} {l.title}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-muted">Nothing left among the available lessons.</p>
            )}
          </div>
          <div className={card} data-recent-lessons>
            <h3 className="font-semibold text-ink">Recently visited</h3>
            {recent.length ? (
              <ul className="mt-2 space-y-1 text-sm">
                {recent.map((l) => (
                  <li key={l.id}>
                    <a href={l.href}>
                      {l.code} {l.title}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-muted">No lesson visited in this browser yet.</p>
            )}
          </div>
        </section>
      )}

      {has.labs && (
        <section aria-labelledby="labs-title" className="space-y-3">
          <h2 id="labs-title" className="text-xl font-semibold text-ink">
            Interactive labs
          </h2>
          {labs.map(({ lab, st }) => (
            <div key={lab.id} className={card} data-lab-summary={lab.id}>
              <h3 className="font-semibold text-ink">
                <a href={lab.href}>
                  Lab {lab.id}: {lab.title}
                </a>{' '}
                {st.complete ? '(completed)' : ''}
              </h3>
              <p className="mt-1 text-sm text-muted">
                {st.completedModules} of {st.modules.length} {lab.noun ?? 'module'}s complete.
              </p>
              <div className="mt-2">
                <ProgressBar value={Math.round((st.completedModules / st.modules.length) * 100)} label={`Lab ${lab.id} progress`} />
              </div>
              <ul className="mt-2 grid grid-cols-1 gap-1 text-sm sm:grid-cols-2">
                {st.modules.map((m) => (
                  <li key={m.slug}>
                    <span aria-hidden="true">{m.complete ? '✓ ' : '○ '}</span>
                    <a href={m.href}>{m.title}</a>
                    <span className="text-muted">
                      {' '}
                      ({m.criteria.filter((c) => c.met).length}/{m.criteria.length})
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}

      {[
        activityGroup(
          'practicals',
          'Practical programs',
          'Solved practice programs you marked as done yourself. They are drafts, not an official practical list.',
          catalog.practicals.filter((p) => !p.id.startsWith('mp-')),
        ),
        activityGroup(
          'mini-projects',
          'Mini projects',
          'Integrated practice projects you marked as done.',
          catalog.practicals.filter((p) => p.id.startsWith('mp-')),
        ),
        activityGroup(
          'supplementary',
          'Supplementary: object-oriented programming',
          'Extra preparation for Units 3 to 5. These modules are not official syllabus topics and do not count in the figures above.',
          catalog.supplementary,
        ),
        activityGroup('capstone', 'Capstone project', 'The Student Management System.', catalog.capstone ?? []),
        activityGroup('exam', 'Examination preparation', 'Revision activities you marked as done.', catalog.exam ?? []),
      ]
        .filter((g) => g.list.items.length > 0)
        .map((g) => (
          <section key={g.key} aria-labelledby={`${g.key}-title`} className={`${card} space-y-2`} data-activities={g.key}>
            <h2 id={`${g.key}-title`} className="text-xl font-semibold text-ink">
              {g.title}
            </h2>
            <p className="text-sm text-muted">{g.note}</p>
            <p className="text-sm text-ink" data-activities-count>
              {g.list.done} of {g.list.items.length} marked as done.
            </p>
            <ProgressBar value={g.list.percent} label={`${g.title} progress`} />
            <details>
              <summary className="cursor-pointer text-sm font-semibold text-ink">Show the list</summary>
              <ul className="mt-2 grid grid-cols-1 gap-1 text-sm sm:grid-cols-2">
                {g.list.items.map((a) => (
                  <li key={a.id}>
                    <span aria-hidden="true">{a.doneAt ? '✓ ' : '○ '}</span>
                    <a href={a.href}>
                      {a.label} {a.title}
                    </a>
                    {a.doneAt && <span className="sr-only"> (done)</span>}
                  </li>
                ))}
              </ul>
            </details>
          </section>
        ))}

      {quizzes.map(({ quiz, qs, topics }) => (
        <section key={quiz.id} aria-labelledby={`quiz-title-${quiz.id}`} className="space-y-3" data-quiz-summary={quiz.id}>
          <h2 id={`quiz-title-${quiz.id}`} className="text-xl font-semibold text-ink">
            Quiz performance: {quiz.title}
          </h2>
          <div className="overflow-x-auto" tabIndex={0} aria-label={`${quiz.title}: performance by mode (table)`}>
            <table className="w-full min-w-[30rem] text-left text-sm" data-quiz-table>
              <thead>
                <tr className="border-b border-line text-muted">
                  <th scope="col" className="py-2 pr-3 font-medium">
                    Mode
                  </th>
                  <th scope="col" className="py-2 pr-3 font-medium">
                    Attempts
                  </th>
                  <th scope="col" className="py-2 pr-3 font-medium">
                    Best
                  </th>
                  <th scope="col" className="py-2 font-medium">
                    Latest
                  </th>
                </tr>
              </thead>
              <tbody>
                {qs.byMode.map((m) => (
                  <tr key={m.mode} className="border-b border-line" data-quiz-mode-row={m.mode}>
                    <th scope="row" className="py-2 pr-3 font-medium text-ink">
                      {MODE_LABEL[m.mode]}
                    </th>
                    <td className="py-2 pr-3">{m.attempts}</td>
                    <td className="py-2 pr-3">{m.best === null ? '–' : `${m.best}%`}</td>
                    <td className="py-2">{m.latest === null ? '–' : `${m.latest}%`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {qs.latest && (
            <p className="text-sm text-muted">
              Latest attempt: {MODE_LABEL[qs.latest.mode]}
              {qs.latest.topic ? ` (${topicLabel(qs.latest.topic)})` : ''}, {qs.latest.correct} of {qs.latest.total} correct (
              {qs.latest.percent}%), {formatDate(qs.latest.submittedAt)}.
            </p>
          )}
          {topics.length > 0 && (
            <details data-quiz-topics={quiz.id}>
              <summary className="min-h-6 cursor-pointer py-1 text-sm font-semibold text-ink">
                Performance by topic, over all attempts
              </summary>
              <ul className="mt-2 space-y-1 text-sm">
                {topics.map((t) => (
                  <li key={t.topic}>
                    {topicLabel(t.topic)}: {t.correct} of {t.total} correct ({t.percent}%)
                  </li>
                ))}
              </ul>
            </details>
          )}
          <a href={quiz.href} className={btn}>
            Open the {quiz.title}
          </a>
        </section>
      ))}

      <section aria-labelledby="passport-title" className="space-y-3">
        <h2 id="passport-title" className="text-xl font-semibold text-ink">
          Developer Passport
        </h2>
        <p className="text-sm text-muted">
          Achievements are awarded once, by fixed rules, from your activity in this browser. They are personal learning milestones, not
          certificates.
        </p>
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ACHIEVEMENTS.map((a) => {
            const at = state.achievements[a.id];
            const available = has[a.requires];
            return (
              <li
                key={a.id}
                className={`${card} flex gap-3 ${at ? 'border-accent' : ''}`}
                data-achievement={a.id}
                data-earned={at ? 'true' : 'false'}
              >
                {at ? (
                  <Award aria-hidden="true" className="size-6 shrink-0 text-accent" />
                ) : (
                  <Lock aria-hidden="true" className="size-6 shrink-0 text-muted" />
                )}
                <div>
                  <p className="font-semibold text-ink">{a.title}</p>
                  <p className="text-sm text-muted">{a.description}</p>
                  <p className="mt-1 text-xs text-ink">
                    {at ? `Earned ${formatDate(at)}` : available ? 'Not earned yet' : 'Becomes available when this content is published'}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {missions.length > 0 && (
        <section aria-labelledby="missions-title" className="space-y-3">
          <h2 id="missions-title" className="text-xl font-semibold text-ink">
            Coding missions (optional)
          </h2>
          <p className="text-sm text-muted">
            Short goals made from existing lessons, labs and programs. A step is ticked when you have completed or marked that item.
          </p>
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {missions.map((m) => (
              <li key={m.id} className={card} data-mission={m.id} data-done={m.links.every((x) => x.done) ? 'true' : 'false'}>
                <h3 className="font-semibold text-ink">{m.title}</h3>
                <p className="text-sm text-muted">{m.goal}</p>
                <p className="mt-1 text-xs text-ink">
                  {m.links.filter((x) => x.done).length} of {m.links.length} steps done
                </p>
                <ul className="mt-2 space-y-1 text-sm">
                  {m.links.map((x) => (
                    <li key={x.link!.text}>
                      <span aria-hidden="true">{x.done ? '✓ ' : '○ '}</span>
                      <a href={x.link!.href}>{x.link!.text}</a>
                      {x.done && <span className="sr-only"> (done)</span>}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="manage-title" className="space-y-3">
        <h2 id="manage-title" className="text-xl font-semibold text-ink">
          Your data
        </h2>
        <div className={`${card} space-y-2 text-sm text-ink`} data-privacy-note>
          <p>
            <strong>Your progress is stored only in this browser on this device.</strong> There is no account and nothing is sent to a
            server. Progress does not move automatically to another device or browser.
          </p>
          <p>
            Clearing this browser's site data (or using private browsing) removes it. To keep a copy or move it, export it and import the
            file elsewhere.
          </p>
          <p>The site stores no name, roll number, e-mail address or other personal information, and uses no analytics or tracking.</p>
          <p data-self-reported>
            <strong>These are self-reported learning records.</strong> Completed lessons are what you marked yourself, quiz scores come from
            self-assessment practice, and achievements are personal milestones. They are not certified academic results, marks, attendance
            or certificates, and the college does not receive them.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btn} onClick={doExport} data-export>
            <Download aria-hidden="true" className="size-4" /> Export progress
          </button>
          <label
            className={`${btn} cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--focus)]`}
          >
            <Upload aria-hidden="true" className="size-4" /> Import progress
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="sr-only"
              onChange={(e) => onFile(e.target.files?.[0])}
              data-import
            />
          </label>
          <button type="button" className={btnDanger} onClick={() => setConfirmReset(true)} data-reset>
            <RotateCcw aria-hidden="true" className="size-4" /> Reset progress
          </button>
        </div>
        {importErrors.length > 0 && (
          <div role="alert" className="rounded-card border border-danger bg-danger-soft p-3 text-sm text-ink" data-import-errors>
            <p className="font-semibold">The file could not be imported:</p>
            <ul className="mt-1 list-disc pl-5">
              {importErrors.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={pending !== null}
        title="Replace your progress?"
        confirmLabel="Replace progress"
        onCancel={() => {
          setPending(null);
          setMessage('Import cancelled. Your progress was not changed.');
        }}
        onConfirm={() => {
          getStore().replace(pending!);
          setPending(null);
          setMessage('Progress imported.');
        }}
      >
        <p>The imported file will replace all progress stored in this browser for this site.</p>
        {pending && (
          <p data-import-summary>
            It contains {Object.values(pending.lessons).filter((l) => l.completedAt).length} completed lessons,{' '}
            {pending.quizAttempts.length} quiz attempts and {Object.keys(pending.achievements).length} achievements (last updated{' '}
            {formatDate(pending.updatedAt)}).
          </p>
        )}
      </ConfirmDialog>
      <ConfirmDialog
        open={confirmReset}
        title="Reset all progress?"
        confirmLabel="Reset progress"
        danger
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          getStore().reset();
          setConfirmReset(false);
          setMessage('Progress reset. Everything stored by this site in this browser was removed.');
        }}
      >
        <p>
          This removes every completed lesson, lab criterion, practical mark, quiz attempt and achievement stored in this browser. It cannot
          be undone.
        </p>
        <p>Export your progress first if you may want it back.</p>
      </ConfirmDialog>
    </div>
  );
}

export default gated(MyLearning);
