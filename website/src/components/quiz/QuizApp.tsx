/**
 * Unit quiz (self-assessment practice). Questions come from the question bank; answers and
 * explanations from the separate practice dataset. Topic Practice may show feedback per
 * question; the other modes reveal answers only after submission. No negative marking and
 * no time limit.
 */
import { CheckCircle2, ChevronLeft, ChevronRight, XCircle } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { recordAttempt } from '../../lib/progress/actions';
import { updateProgress, useProgress } from '../../lib/progress/client';
import { quizStats, quizTopicStats } from '../../lib/progress/stats';
import { buildAttempt, freshSeed, isCorrect, MODE_LABEL, MODE_SIZE, respond, scoreAttempt } from '../../lib/quiz';
import type { BankAnswer, BankQuestion, PresentedQuestion, QuizMode, QuizResult, Responses } from '../../lib/quiz/types';
import { AchievementNotice, btn, btnPrimary, card, ConfirmDialog, formatDate, ProgressBar, StorageNotice } from '../progress/ui';
import { gated } from '../../lib/hydration';

export interface QuizTopic {
  id: string;
  code: string;
  title: string;
  lessonHref: string | null;
}

interface Props {
  quizId: string;
  questions: BankQuestion[];
  answers: BankAnswer[] | null;
  topics: QuizTopic[];
  /** Set by the Quiz Centre: the attempt starts at once from this selection and there is no mode screen. */
  centre?: { size: number; seconds: number | null; onExit: () => void };
}

type Phase = 'setup' | 'running' | 'results';
const MODES: QuizMode[] = ['topic', 'quick', 'standard', 'complete'];
const LETTERS = 'ABCDEFGH';

function QuizApp({ quizId, questions, answers, topics, centre }: Props) {
  const { state, status } = useProgress();
  const [phase, setPhase] = useState<Phase>('setup');
  const [mode, setMode] = useState<QuizMode>(centre ? 'mixed' : 'quick');
  const [topic, setTopic] = useState(topics[0]?.id ?? '');
  const [presented, setPresented] = useState<PresentedQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [responses, setResponses] = useState<Responses>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [confirm, setConfirm] = useState(false);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [startedAt, setStartedAt] = useState('');
  const [said, setSaid] = useState('');
  const [left, setLeft] = useState<number | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const key = useMemo(() => new Map((answers ?? []).map((a) => [a.id, a])), [answers]);
  const topicOf = (id: string) => topics.find((t) => t.id === id);
  const counts = useMemo(() => new Map(topics.map((t) => [t.id, questions.filter((q) => q.topic === t.id).length])), [topics, questions]);
  const sizeOf = (m: QuizMode) => (m === 'topic' ? (counts.get(topic) ?? 0) : Math.min(MODE_SIZE[m], questions.length));

  const focusHeading = () => setTimeout(() => headingRef.current?.focus(), 0);

  const start = (m = mode, t = topic) => {
    const chosen = buildAttempt(questions, m, freshSeed(), m === 'topic' ? t : undefined, centre?.size);
    setPresented(chosen);
    setLeft(centre?.seconds ?? null);
    setResponses({});
    setChecked({});
    setIndex(0);
    setResult(null);
    setStartedAt(new Date().toISOString());
    setPhase('running');
    setSaid(`${MODE_LABEL[m]} started: ${chosen.length} questions.`);
    focusHeading();
  };

  const submit = () => {
    if (!answers) return;
    const r = scoreAttempt(presented, responses, answers);
    const now = new Date().toISOString();
    updateProgress((s) =>
      recordAttempt(
        s,
        {
          id: `a-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`,
          quiz: quizId,
          mode,
          topic: mode === 'topic' ? topic : null,
          startedAt,
          submittedAt: now,
          questionIds: presented.map((q) => q.id),
          total: r.total,
          answered: r.answered,
          correct: r.correct,
          percent: r.percent,
          byTopic: r.byTopic,
        },
        now,
      ),
    );
    setResult(r);
    setConfirm(false);
    setPhase('results');
    setSaid(`Quiz submitted. Score ${r.correct} of ${r.total}, ${r.percent} percent.`);
    focusHeading();
  };

  // Optional timed practice: the attempt is submitted when the time is over.
  useEffect(() => {
    if (phase !== 'running' || left === null) return;
    if (left <= 0) {
      submit();
      return;
    }
    const timer = window.setTimeout(() => setLeft(left - 1), 1000);
    return () => window.clearTimeout(timer);
  });

  // The Quiz Centre has no mode screen: start as soon as the saved progress is ready.
  const begun = useRef(false);
  useEffect(() => {
    if (!centre || begun.current || !state) return;
    begun.current = true;
    start('mixed');
  });

  const qs = state ? quizStats(state, quizId) : null;
  const byTopic = state ? quizTopicStats(state, quizId) : [];
  const q = presented[index];
  const answeredCount = presented.filter((p) => (responses[p.id] ?? []).length > 0).length;
  const unanswered = presented.length - answeredCount;

  return (
    <div className="space-y-6" data-quiz-app={phase} data-quiz-mode={mode}>
      <p role="status" aria-live="polite" className="sr-only" data-quiz-status>
        {said}
      </p>
      <StorageNotice status={status} />

      {phase === 'setup' && !centre && (
        <>
          {!answers && (
            <p role="note" className="rounded-card border border-warning/60 bg-warning-soft p-3 text-sm text-ink" data-no-answers>
              The practice answers file is not present on this computer, so attempts cannot be scored. The questions are listed in the
              question bank.
            </p>
          )}
          <form
            className={`${card} space-y-4`}
            onSubmit={(e) => {
              e.preventDefault();
              start();
            }}
            data-quiz-setup
          >
            <h2 ref={headingRef} tabIndex={-1} className="text-xl font-semibold text-ink">
              Choose a mode
            </h2>
            <fieldset className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">
              <legend className="sr-only">Quiz mode</legend>
              {MODES.map((m) => (
                <label
                  key={m}
                  className={`flex cursor-pointer gap-3 rounded-card border p-3 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--focus)] ${
                    m === mode ? 'border-primary bg-primary-soft' : 'border-line bg-surface hover:bg-surface-2'
                  }`}
                >
                  <input
                    type="radio"
                    name="quiz-mode"
                    value={m}
                    checked={m === mode}
                    onChange={() => setMode(m)}
                    className="mt-1 accent-[var(--primary)]"
                    data-mode-option={m}
                  />
                  <span>
                    <span className="block font-semibold text-ink">{MODE_LABEL[m]}</span>
                    <span className="block text-sm text-muted">
                      {m === 'topic'
                        ? 'All questions of one topic. You can check each answer as you go.'
                        : m === 'complete'
                          ? `All ${questions.length} questions of the unit. Answers are shown after you submit.`
                          : `${MODE_SIZE[m]} questions chosen across the unit's topics. Answers are shown after you submit.`}
                    </span>
                  </span>
                </label>
              ))}
            </fieldset>
            {mode === 'topic' && (
              <div>
                <label htmlFor="quiz-topic" className="block text-sm font-semibold text-ink">
                  Topic
                </label>
                <select
                  id="quiz-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="mt-1 w-full max-w-xl rounded-chip border border-line bg-surface px-3 py-2 text-ink"
                  data-topic-select
                >
                  {topics.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.code} {t.title} ({counts.get(t.id)} questions)
                    </option>
                  ))}
                </select>
              </div>
            )}
            <p className="text-sm text-muted">
              Questions and options appear in a random order each time. There is no time limit and no negative marking: an unanswered
              question simply scores nothing.
            </p>
            <button type="submit" className={btnPrimary} disabled={!answers || sizeOf(mode) === 0} data-quiz-start>
              Start {MODE_LABEL[mode]} ({sizeOf(mode)} questions)
            </button>
          </form>

          {qs && qs.attempts.length > 0 && (
            <section aria-labelledby="history-title" className={`${card} space-y-2`} data-quiz-history>
              <h2 id="history-title" className="text-lg font-semibold text-ink">
                Your attempts in this browser
              </h2>
              <ul className="space-y-1 text-sm">
                {qs.byMode
                  .filter((m) => m.attempts > 0)
                  .map((m) => (
                    <li key={m.mode} data-history-mode={m.mode}>
                      <strong>{MODE_LABEL[m.mode]}:</strong> {m.attempts} attempt{m.attempts === 1 ? '' : 's'}, best {m.best}%, latest{' '}
                      {m.latest}%
                    </li>
                  ))}
              </ul>
              <ol className="mt-2 space-y-1 text-sm text-muted" reversed>
                {[...qs.attempts]
                  .reverse()
                  .slice(0, 10)
                  .map((a) => (
                    <li key={a.id} data-history-attempt>
                      {formatDate(a.submittedAt)}: {MODE_LABEL[a.mode]}
                      {a.topic ? ` (${topicOf(a.topic)?.code ?? a.topic})` : ''}, {a.correct}/{a.total} ({a.percent}%)
                    </li>
                  ))}
              </ol>
              <h3 className="pt-2 font-semibold text-ink">By topic, over all attempts</h3>
              <ul className="space-y-2 text-sm" data-history-topics>
                {byTopic.map((t) => (
                  <li key={t.topic} className="flex flex-wrap items-center gap-x-3 gap-y-1" data-history-topic={t.topic}>
                    <span className="min-w-0 flex-1 basis-48">
                      {topicOf(t.topic)?.code} {topicOf(t.topic)?.title ?? t.topic}: {t.correct} of {t.total} correct ({t.percent}%)
                    </span>
                    <button
                      type="button"
                      className={btn}
                      disabled={!answers}
                      onClick={() => {
                        setMode('topic');
                        setTopic(t.topic);
                        start('topic', t.topic);
                      }}
                      aria-label={`Practise topic ${topicOf(t.topic)?.code ?? t.topic}`}
                      data-practise-topic={t.topic}
                    >
                      Practise
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      {phase === 'running' && q && (
        <section aria-labelledby="quiz-q-title" className="space-y-4" data-quiz-running>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 ref={headingRef} tabIndex={-1} id="quiz-q-title" className="text-xl font-semibold text-ink" data-quiz-position>
              {MODE_LABEL[mode]}: question {index + 1} of {presented.length}
            </h2>
            <p className="text-sm text-muted" data-quiz-answered>
              {answeredCount} of {presented.length} answered
            </p>
          </div>
          {left !== null && (
            <p className="text-sm font-semibold text-ink" data-quiz-time>
              Time left: {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}. The attempt is submitted when it reaches zero.
            </p>
          )}
          <ProgressBar value={Math.round((answeredCount / presented.length) * 100)} label="Questions answered" />
          {/* A long test would push the question off a phone screen, so its number grid starts folded. */}
          <details open={presented.length <= 20} data-quiz-overview>
            <summary className="mb-1 min-h-6 cursor-pointer py-1 text-sm font-semibold text-ink">All questions: go to a number</summary>
            <nav aria-label="Questions" className="flex flex-wrap gap-1.5" data-quiz-palette>
              {presented.map((p, i) => {
                const done = (responses[p.id] ?? []).length > 0;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-current={i === index ? 'step' : undefined}
                    aria-label={`Question ${i + 1}${done ? ', answered' : ', not answered'}`}
                    className={`size-9 rounded-chip border text-sm font-medium ${
                      i === index
                        ? 'border-primary bg-primary text-on-primary'
                        : done
                          ? 'border-primary bg-primary-soft text-ink'
                          : 'border-line bg-surface text-ink hover:bg-surface-2'
                    }`}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </nav>
          </details>
          <QuestionCard
            q={q}
            selected={responses[q.id] ?? []}
            topic={topicOf(q.topic)}
            onPick={(orig) => {
              if (checked[q.id]) return;
              setResponses((r) => respond(r, q, orig));
            }}
            feedback={mode === 'topic' && checked[q.id] ? key.get(q.id) : undefined}
          />
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className={btn} onClick={() => setIndex((i) => Math.max(0, i - 1))} disabled={index === 0} data-quiz-prev>
              <ChevronLeft aria-hidden="true" className="size-4" /> Previous
            </button>
            {mode === 'topic' && !checked[q.id] && (
              <button
                type="button"
                className={btn}
                disabled={!(responses[q.id] ?? []).length}
                onClick={() => {
                  setChecked((c) => ({ ...c, [q.id]: true }));
                  const a = key.get(q.id);
                  setSaid(a && isCorrect(a, responses[q.id]) ? 'Correct.' : 'Not correct. The explanation is shown below the options.');
                }}
                data-quiz-check
              >
                Check answer
              </button>
            )}
            <button
              type="button"
              className={btn}
              onClick={() => setIndex((i) => Math.min(presented.length - 1, i + 1))}
              disabled={index === presented.length - 1}
              data-quiz-next
            >
              Next <ChevronRight aria-hidden="true" className="size-4" />
            </button>
            <button type="button" className={`${btnPrimary} ml-auto`} onClick={() => setConfirm(true)} data-quiz-submit>
              Submit quiz
            </button>
          </div>
        </section>
      )}

      {phase === 'results' && result && (
        <Results
          result={result}
          presented={presented}
          answers={key}
          topicOf={topicOf}
          mode={mode}
          headingRef={headingRef}
          onRetry={() => start(mode, topic)}
          onNew={() => {
            if (centre) return centre.onExit();
            setPhase('setup');
            focusHeading();
          }}
        />
      )}

      <AchievementNotice />

      <ConfirmDialog open={confirm} title="Submit this quiz?" confirmLabel="Submit" onCancel={() => setConfirm(false)} onConfirm={submit}>
        <p data-confirm-unanswered={unanswered}>
          {unanswered === 0
            ? `You have answered all ${presented.length} questions.`
            : `${unanswered} of ${presented.length} question${unanswered === 1 ? ' is' : 's are'} not answered. Unanswered questions score nothing.`}
        </p>
        <p>After submitting you will see your score, the correct answers and explanations.</p>
      </ConfirmDialog>
    </div>
  );
}

function QuestionCard({
  q,
  selected,
  topic,
  onPick,
  feedback,
}: {
  q: PresentedQuestion;
  selected: number[];
  topic?: QuizTopic;
  onPick: (orig: number) => void;
  feedback?: BankAnswer;
}) {
  const multiple = q.type === 'multiple';
  const expected = feedback ? (Array.isArray(feedback.answer) ? feedback.answer : [feedback.answer]) : [];
  const ok = feedback ? isCorrect(feedback, selected) : false;
  return (
    <div className={`${card} space-y-3`} data-question={q.id}>
      <fieldset className="min-w-0">
        <legend className="text-base font-medium text-ink" data-question-text>
          {q.question}
        </legend>
        {q.code && (
          <pre
            className="mt-3 max-w-full overflow-x-auto rounded-card border border-line bg-surface-2 p-3 font-mono text-sm leading-relaxed text-ink"
            tabIndex={0}
            role="region"
            aria-label="Code of the question"
            data-question-code
          >
            <code>{q.code}</code>
          </pre>
        )}
        <p className="mt-1 text-xs text-muted">
          {topic ? `Topic ${topic.code} ${topic.title}` : q.topic}
          {multiple ? ' · Choose all that apply' : ''}
        </p>
        <div className="mt-3 space-y-2">
          {q.options.map((text, d) => {
            const orig = q.optionOrder[d];
            const on = selected.includes(orig);
            const right = feedback && expected.includes(orig);
            return (
              <label
                key={orig}
                className={`flex cursor-pointer items-start gap-3 rounded-card border p-3 text-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--focus)] ${
                  feedback && right
                    ? 'border-success bg-success-soft'
                    : feedback && on
                      ? 'border-danger bg-danger-soft'
                      : on
                        ? 'border-primary bg-primary-soft'
                        : 'border-line bg-surface hover:bg-surface-2'
                }`}
                data-option={orig}
              >
                <input
                  type={multiple ? 'checkbox' : 'radio'}
                  name={`q-${q.id}`}
                  checked={on}
                  onChange={() => onPick(orig)}
                  disabled={!!feedback}
                  className="mt-0.5 accent-[var(--primary)]"
                />
                <span className="text-ink">
                  <span className="font-mono font-semibold">{LETTERS[d]}.</span> {text}
                  {feedback && right && <span className="sr-only"> (correct answer)</span>}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>
      {feedback && (
        <div className="rounded-card border border-line bg-surface-2 p-3 text-sm text-ink" data-feedback={ok ? 'correct' : 'incorrect'}>
          <p className="flex items-center gap-2 font-semibold">
            {ok ? (
              <CheckCircle2 aria-hidden="true" className="size-5 text-success" />
            ) : (
              <XCircle aria-hidden="true" className="size-5 text-danger" />
            )}
            {ok ? 'Correct' : 'Not correct'}
          </p>
          <p className="mt-1">{feedback.explanation}</p>
          {topic?.lessonHref && (
            <p className="mt-1">
              Revise:{' '}
              <a href={topic.lessonHref}>
                {topic.code} {topic.title}
              </a>
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function Results({
  result,
  presented,
  answers,
  topicOf,
  mode,
  headingRef,
  onRetry,
  onNew,
}: {
  result: QuizResult;
  presented: PresentedQuestion[];
  answers: Map<string, BankAnswer>;
  topicOf: (id: string) => QuizTopic | undefined;
  mode: QuizMode;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onRetry: () => void;
  onNew: () => void;
}) {
  const optionText = (q: PresentedQuestion, orig: number) => {
    const d = q.optionOrder.indexOf(orig);
    return `${LETTERS[d]}. ${q.options[d]}`;
  };
  return (
    <section aria-labelledby="quiz-result-title" className="space-y-6" data-quiz-results data-score={`${result.correct}/${result.total}`}>
      <div className={`${card} space-y-2`}>
        <h2 ref={headingRef} tabIndex={-1} id="quiz-result-title" className="text-xl font-semibold text-ink">
          {MODE_LABEL[mode]} result
        </h2>
        <p className="text-3xl font-bold text-ink" data-quiz-score>
          {result.correct} / {result.total} <span className="text-xl font-semibold text-muted">({result.percent}%)</span>
        </p>
        <p className="text-sm text-muted">
          {result.answered} of {result.total} answered. Unanswered questions score nothing; there is no negative marking. This is a
          self-assessment practice score kept only in this browser, not an examination mark or an academic result.
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          <button type="button" className={btnPrimary} onClick={onRetry} data-quiz-retry>
            Try again (new order)
          </button>
          <button type="button" className={btn} onClick={onNew} data-quiz-new>
            Choose another test
          </button>
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="text-lg font-semibold text-ink">By topic</h3>
        <div className="overflow-x-auto" tabIndex={0} aria-label="Result by topic (table)">
          <table className="w-full min-w-[30rem] text-left text-sm" data-topic-results>
            <thead>
              <tr className="border-b border-line text-muted">
                <th scope="col" className="py-2 pr-3 font-medium">
                  Topic
                </th>
                <th scope="col" className="py-2 pr-3 font-medium">
                  Correct
                </th>
                <th scope="col" className="py-2 font-medium">
                  Revise
                </th>
              </tr>
            </thead>
            <tbody>
              {result.byTopic.map((t) => {
                const tp = topicOf(t.topic);
                return (
                  <tr key={t.topic} className="border-b border-line" data-topic-row={t.topic}>
                    <th scope="row" className="py-2 pr-3 font-medium text-ink">
                      {tp ? `${tp.code} ${tp.title}` : t.topic}
                    </th>
                    <td className="py-2 pr-3">
                      {t.correct} / {t.total}
                    </td>
                    <td className="py-2">
                      {tp?.lessonHref ? (
                        <a href={tp.lessonHref}>Open lesson {tp.code}</a>
                      ) : (
                        <span className="text-muted">No lesson yet</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-lg font-semibold text-ink">Review your answers</h3>
        <ol className="space-y-3">
          {presented.map((q, i) => {
            const r = result.questions[i];
            const a = answers.get(q.id)!;
            const tp = topicOf(q.topic);
            return (
              <li
                key={q.id}
                className={`${card} space-y-2 text-sm ${r.correct ? 'border-success' : 'border-danger'}`}
                data-review={q.id}
                data-correct={r.correct ? 'true' : 'false'}
              >
                <p className="flex items-start gap-2 font-medium text-ink">
                  {r.correct ? (
                    <CheckCircle2 aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-success" />
                  ) : (
                    <XCircle aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-danger" />
                  )}
                  <span>
                    <span className="sr-only">{r.correct ? 'Correct. ' : r.answered ? 'Incorrect. ' : 'Not answered. '}</span>
                    {i + 1}. {q.question}
                  </span>
                </p>
                {q.code && (
                  <pre
                    className="max-w-full overflow-x-auto rounded-card border border-line bg-surface-2 p-3 font-mono text-sm leading-relaxed text-ink"
                    tabIndex={0}
                    role="region"
                    aria-label="Code of the question"
                    data-review-code
                  >
                    <code>{q.code}</code>
                  </pre>
                )}
                <p className="text-ink">
                  <span className="font-semibold">Your answer:</span>{' '}
                  {r.answered ? r.selected.map((o) => optionText(q, o)).join('; ') : 'not answered'}
                </p>
                {!r.correct && (
                  <p className="text-ink">
                    <span className="font-semibold">Correct answer:</span> {r.expected.map((o) => optionText(q, o)).join('; ')}
                  </p>
                )}
                <p className="text-ink">{a.explanation}</p>
                {tp?.lessonHref && (
                  <p>
                    <a href={tp.lessonHref}>
                      Revise {tp.code} {tp.title}
                    </a>
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

export default gated(QuizApp);
