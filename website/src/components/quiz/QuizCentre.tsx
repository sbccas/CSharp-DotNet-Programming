/**
 * Quiz Centre: mixed-unit, difficulty, weak-topic and timed practice over the same question banks as the unit
 * quizzes (no second copy of any question), with the attempt history of this browser.
 */
import { useState } from 'react';
import { useProgress } from '../../lib/progress/client';
import { allTopicStats, weakTopics } from '../../lib/progress/stats';
import { CENTRE_QUIZ_ID, MODE_LABEL, type BankAnswer, type BankQuestion } from '../../lib/quiz/types';
import { btn, btnPrimary, card, formatDate } from '../progress/ui';
import QuizApp, { type QuizTopic } from './QuizApp';
import { gated } from '../../lib/hydration';

export interface CentreUnit {
  number: number;
  title: string;
  href: string;
  questions: BankQuestion[];
  answers: BankAnswer[] | null;
  topics: QuizTopic[];
}

const SIZES = [
  { id: 10, label: 'Quick (10 questions)' },
  { id: 20, label: 'Standard (20 questions)' },
  { id: 50, label: 'Full course (50 questions)' },
];
const LEVELS = ['any', 'easy', 'moderate', 'challenging'] as const;

function QuizCentre({ units }: { units: CentreUnit[] }) {
  const { state } = useProgress();
  const [chosen, setChosen] = useState<number[]>(units.map((u) => u.number));
  const [size, setSize] = useState(20);
  const [level, setLevel] = useState<(typeof LEVELS)[number]>('any');
  const [weakOnly, setWeakOnly] = useState(false);
  const [timed, setTimed] = useState(false);
  const [running, setRunning] = useState<number | null>(null);

  const topics = units.flatMap((u) => u.topics);
  const topicName = (id: string) => {
    const t = topics.find((x) => x.id === id);
    return t ? `${t.code} ${t.title}` : id;
  };
  const answers = units.flatMap((u) => u.answers ?? []);
  const scored = new Set(answers.map((a) => a.id));
  const weak = state ? weakTopics(state) : [];
  const weakIds = new Set(weak.map((t) => t.topic));
  const pool = units
    .filter((u) => chosen.includes(u.number))
    .flatMap((u) => u.questions)
    .filter((q) => scored.has(q.id) && (level === 'any' || q.difficulty === level) && (!weakOnly || weakIds.has(q.topic)));
  const count = Math.min(size, pool.length);

  if (running !== null)
    return (
      <QuizApp
        key={running}
        quizId={CENTRE_QUIZ_ID}
        questions={pool}
        answers={answers}
        topics={topics}
        centre={{ size: count, seconds: timed ? count * 60 : null, onExit: () => setRunning(null) }}
      />
    );

  const attempts = state ? [...state.quizAttempts].reverse() : [];
  return (
    <div className="space-y-6" data-quiz-centre>
      <form
        className={`${card} space-y-4`}
        onSubmit={(e) => {
          e.preventDefault();
          setRunning(Date.now());
        }}
        data-centre-setup
      >
        <h2 className="text-xl font-semibold text-ink">Mixed practice</h2>
        <fieldset>
          <legend className="text-sm font-semibold text-ink">Units</legend>
          <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
            {units.map((u) => (
              <label key={u.number} className="flex items-center gap-2 text-sm text-ink">
                <input
                  type="checkbox"
                  checked={chosen.includes(u.number)}
                  onChange={(e) => setChosen((c) => (e.target.checked ? [...c, u.number] : c.filter((n) => n !== u.number)))}
                  data-centre-unit={u.number}
                />
                Unit {u.number}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="flex flex-wrap gap-4">
          <label className="text-sm font-semibold text-ink">
            Length
            <select
              className="mt-1 block rounded-chip border border-line bg-surface px-3 py-2 font-normal"
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              data-centre-size
            >
              {SIZES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold text-ink">
            Difficulty
            <select
              className="mt-1 block rounded-chip border border-line bg-surface px-3 py-2 font-normal"
              value={level}
              onChange={(e) => setLevel(e.target.value as (typeof LEVELS)[number])}
              data-centre-level
            >
              {LEVELS.map((l) => (
                <option key={l} value={l}>
                  {l === 'any' ? 'Any difficulty' : l[0]!.toUpperCase() + l.slice(1)}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="flex items-center gap-2 text-sm text-ink">
          <input
            type="checkbox"
            checked={weakOnly}
            onChange={(e) => setWeakOnly(e.target.checked)}
            disabled={!weak.length}
            data-centre-weak
          />
          Only my weak topics ({weak.length ? weak.length : 'none yet'})
        </label>
        <label className="flex items-center gap-2 text-sm text-ink">
          <input type="checkbox" checked={timed} onChange={(e) => setTimed(e.target.checked)} data-centre-timed />
          Timed practice (one minute for each question)
        </label>
        <p className="text-sm text-muted">
          This is self-assessment, not an examination. No question is repeated within one attempt and there is no negative marking.
        </p>
        <button type="submit" className={btnPrimary} disabled={count === 0} data-centre-start>
          Start ({count} questions)
        </button>
        {!answers.length && (
          <p className="text-sm text-ink" role="note" data-no-answers>
            The practice answers files are not present on this computer, so attempts cannot be scored.
          </p>
        )}
      </form>

      <section className={`${card} space-y-2`} aria-labelledby="centre-units">
        <h2 id="centre-units" className="text-lg font-semibold text-ink">
          Unit and topic practice
        </h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {units.map((u) => (
            <li key={u.number}>
              <a href={u.href} data-centre-unit-link={u.number}>
                Unit {u.number}: {u.title}
              </a>
              <span className="block text-sm text-muted">{u.questions.length} questions; topic, quick, standard and complete tests</span>
            </li>
          ))}
        </ul>
      </section>

      {attempts.length > 0 && (
        <section className={`${card} space-y-3`} aria-labelledby="centre-history" data-centre-history>
          <h2 id="centre-history" className="text-lg font-semibold text-ink">
            Performance in this browser
          </h2>
          <p className="text-sm text-ink">
            {attempts.length} attempt{attempts.length === 1 ? '' : 's'}; average score{' '}
            {Math.round(attempts.reduce((n, a) => n + a.percent, 0) / attempts.length)}%.
          </p>
          <h3 className="font-semibold text-ink">Weak topics</h3>
          {weak.length ? (
            <ul className="space-y-1 text-sm" data-centre-weak-list>
              {weak.map((t) => (
                <li key={t.topic}>
                  {topicName(t.topic)}: {t.correct} of {t.total} correct
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">None at present ({allTopicStats(state!).length} topics attempted).</p>
          )}
          <h3 className="font-semibold text-ink">Recent attempts</h3>
          <ol className="space-y-1 text-sm text-muted">
            {attempts.slice(0, 15).map((a) => (
              <li key={a.id} data-centre-attempt>
                {formatDate(a.submittedAt)}: {a.quiz === CENTRE_QUIZ_ID ? 'Course' : `Unit ${a.quiz.slice(-1)}`}, {MODE_LABEL[a.mode]},{' '}
                {a.correct}/{a.total} ({a.percent}%)
              </li>
            ))}
          </ol>
          <button type="button" className={btn} onClick={() => window.scrollTo({ top: 0 })}>
            New test
          </button>
        </section>
      )}
    </div>
  );
}

export default gated(QuizCentre);
