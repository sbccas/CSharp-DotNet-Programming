/**
 * Developer Passport: deterministic learning milestones computed only from the browser-local
 * progress record. They are not certifications. No XP, levels, tiers or leaderboards.
 *
 * Extension point: add an entry to ACHIEVEMENTS with a stable id and a pure `earned` rule.
 * Earned achievements are stored once (id -> time) and never awarded twice; see
 * docs/PROGRESS_AND_QUIZ.md ("Developer Passport").
 */
import type { ProgressState } from '../progress/schema';
import { scenarioDone } from './missions';

export interface PassportContext {
  /** Official topic ids of Unit 1 (syllabus.json). */
  unit1Topics: string[];
  /** Official topic ids of Unit 2 (syllabus.json). Optional so that older callers stay valid. */
  unit2Topics?: string[];
  /** Official topic ids of Units 3 and 4 (Batch 2); optional for the same reason. */
  unit3Topics?: string[];
  unit4Topics?: string[];
  unit5Topics?: string[];
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  /** What has to exist in the build before it can be earned (for honest "not available yet" labels). */
  requires: 'lessons' | 'labs' | 'quiz' | 'practicals' | 'supplementary' | 'projects';
  earned: (s: ProgressState, ctx: PassportContext) => boolean;
}

const ASSESSMENT_MODES = new Set(['quick', 'standard', 'complete', 'mixed']);

const doneWith = (s: ProgressState, prefix: string) => Object.keys(s.activities ?? {}).filter((id) => id.startsWith(prefix)).length;
const labsDone = (s: ProgressState, ids: string[]) => ids.every((id) => !!s.labs[id]?.completedAt);
const lessonsDone = (s: ProgressState, topics: string[] | undefined) =>
  !!topics?.length && topics.every((t) => !!s.lessons[t]?.completedAt);
const ALL_LABS = ['L01', 'L02', 'L03', 'L04', 'L05', 'L06', 'L07', 'L08', 'L09', 'L10'];
const allUnits = (s: ProgressState, c: PassportContext) =>
  [c.unit1Topics, c.unit2Topics, c.unit3Topics, c.unit4Topics, c.unit5Topics].every((t) => lessonsDone(s, t));
/** How many practical programs of one unit make the matching milestone. */
export const PRACTICALS_FOR_MILESTONE = 5;

const practicalMilestone = (id: string, title: string, unit: number): Achievement => ({
  id,
  title,
  description: `Mark ${PRACTICALS_FOR_MILESTONE} Unit ${unit} practical programs as done.`,
  requires: 'practicals',
  earned: (s) => doneWith(s, `p${unit}-`) >= PRACTICALS_FOR_MILESTONE,
});

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-lesson',
    title: 'First Lesson Completed',
    description: 'Mark any lesson as complete.',
    requires: 'lessons',
    earned: (s) => Object.values(s.lessons).some((l) => l.completedAt !== null),
  },
  {
    id: 'first-lab',
    title: 'First Interactive Lab Completed',
    description: 'Meet every completion criterion of an interactive lab.',
    requires: 'labs',
    earned: (s) => Object.values(s.labs).some((l) => l.completedAt !== null),
  },
  {
    id: 'first-quiz',
    title: 'First Quiz Completed',
    description: 'Submit any quiz attempt, in any mode.',
    requires: 'quiz',
    earned: (s) => s.quizAttempts.length > 0,
  },
  {
    id: 'first-perfect-score',
    title: 'First Perfect Quiz Score',
    description: 'Answer every question correctly in a Quick Test, Standard Test or Complete Unit Test.',
    requires: 'quiz',
    earned: (s) => s.quizAttempts.some((a) => ASSESSMENT_MODES.has(a.mode) && a.total > 0 && a.correct === a.total),
  },
  {
    id: 'unit-1-complete',
    title: 'Unit 1 Learning Completed',
    description: 'Mark all 11 official Unit 1 lessons as complete.',
    requires: 'lessons',
    earned: (s, ctx) => ctx.unit1Topics.length > 0 && ctx.unit1Topics.every((t) => s.lessons[t]?.completedAt),
  },
  {
    id: 'unit-2-complete',
    title: 'Unit 2 Learning Completed',
    description: 'Mark all 8 official Unit 2 lessons as complete.',
    requires: 'lessons',
    earned: (s, ctx) => !!ctx.unit2Topics?.length && ctx.unit2Topics.every((t) => s.lessons[t]?.completedAt),
  },
  {
    id: 'unit-3-complete',
    title: 'Unit 3 Learning Completed',
    description: 'Mark all 19 official Unit 3 lessons as complete.',
    requires: 'lessons',
    earned: (s, ctx) => !!ctx.unit3Topics?.length && ctx.unit3Topics.every((t) => s.lessons[t]?.completedAt),
  },
  {
    id: 'unit-4-complete',
    title: 'Unit 4 Learning Completed',
    description: 'Mark all 13 official Unit 4 lessons as complete.',
    requires: 'lessons',
    earned: (s, ctx) => !!ctx.unit4Topics?.length && ctx.unit4Topics.every((t) => s.lessons[t]?.completedAt),
  },
  {
    id: 'unit-5-complete',
    title: 'Unit 5 Learning Completed',
    description: 'Mark all 13 official Unit 5 lessons as complete.',
    requires: 'lessons',
    earned: (s, ctx) => lessonsDone(s, ctx.unit5Topics),
  },
  practicalMilestone('csharp-programmer', 'C# Programmer', 2),
  {
    id: 'array-collection-explorer',
    title: 'Array and Collection Explorer',
    description: 'Complete the array lab (L04) and the collections lab (L05).',
    requires: 'labs',
    earned: (s) => labsDone(s, ['L04', 'L05']),
  },
  {
    id: 'oop-practitioner',
    title: 'OOP Practitioner',
    description: 'Mark 3 supplementary object-oriented programming modules as done.',
    requires: 'supplementary',
    earned: (s) => doneWith(s, 'oop-') >= 3,
  },
  practicalMilestone('winforms-developer', 'Windows Forms Developer', 3),
  practicalMilestone('interface-designer', 'Interface Designer', 4),
  {
    id: 'database-explorer',
    title: 'Database Explorer',
    description: 'Complete the ADO.NET explorer lab (L10).',
    requires: 'labs',
    earned: (s) => labsDone(s, ['L10']),
  },
  practicalMilestone('adonet-developer', 'ADO.NET Developer', 5),
  {
    id: 'sql-safety',
    title: 'SQL Safety Practitioner',
    description: 'Complete lesson 5.4 and the SQL injection scenario of Lab L10.',
    requires: 'labs',
    earned: (s) => !!s.lessons['c403-u5-t04']?.completedAt && scenarioDone(s, 'L10', 'sql-injection'),
  },
  {
    id: 'sms-builder',
    title: 'Student Management System Builder',
    description: 'Mark the capstone project as done.',
    requires: 'projects',
    earned: (s) => !!s.activities?.['cap-01'],
  },
  {
    id: 'all-labs',
    title: 'All Labs Completed',
    description: 'Complete Labs L01 to L10.',
    requires: 'labs',
    earned: (s) => labsDone(s, ALL_LABS),
  },
  {
    id: 'all-units',
    title: 'All Units Completed',
    description: 'Mark all 64 official lessons as complete.',
    requires: 'lessons',
    earned: allUnits,
  },
  {
    id: 'course-journey',
    title: 'Course Learning Journey Completed',
    description: 'All 64 lessons, all 10 labs, at least one quiz attempt for each unit and the capstone project.',
    requires: 'projects',
    earned: (s, ctx) =>
      allUnits(s, ctx) &&
      labsDone(s, ALL_LABS) &&
      [1, 2, 3, 4, 5].every((n) => s.quizAttempts.some((a) => a.quiz === `unit-${n}`)) &&
      !!s.activities?.['cap-01'],
  },
];

export const ACHIEVEMENT_IDS = new Set(ACHIEVEMENTS.map((a) => a.id));

/**
 * Award achievements whose rule now holds and that are not yet recorded. Returns the same
 * object when nothing changes. Earned achievements stay earned (a later "Mark as incomplete"
 * does not remove them); only Reset clears them.
 */
export function awardAchievements(s: ProgressState, ctx: PassportContext, now: string): { state: ProgressState; awarded: string[] } {
  const awarded = ACHIEVEMENTS.filter((a) => !s.achievements[a.id] && a.earned(s, ctx)).map((a) => a.id);
  if (!awarded.length) return { state: s, awarded };
  const achievements = { ...s.achievements };
  for (const id of awarded) achievements[id] = now;
  return { state: { ...s, achievements }, awarded };
}
