/**
 * Optional coding missions. They add no score and no new record: each step is already complete when
 * the matching lesson, lab scenario, practical or project is marked in the learning record.
 */
import type { ProgressState } from '../progress/schema';

export type MissionStep =
  | { kind: 'lesson'; id: string }
  | { kind: 'lab'; id: string }
  | { kind: 'scenario'; lab: string; slug: string }
  /** Any one practical whose id starts with this prefix, for example "p2-". */
  | { kind: 'practical'; prefix: string }
  | { kind: 'activity'; id: string };

export interface Mission {
  id: string;
  title: string;
  goal: string;
  steps: MissionStep[];
}

const lesson = (unit: number, n: number): MissionStep => ({ kind: 'lesson', id: `c403-u${unit}-t${String(n).padStart(2, '0')}` });

export const MISSIONS: Mission[] = [
  {
    id: 'first-program',
    title: 'Write your first C# program',
    goal: 'Declare variables, show a result and run it yourself.',
    steps: [lesson(2, 1), lesson(2, 2), { kind: 'practical', prefix: 'p2-' }],
  },
  {
    id: 'arrays-collections',
    title: 'Work with arrays and collections',
    goal: 'Store many values and go through them.',
    steps: [lesson(2, 4), lesson(2, 6), { kind: 'lab', id: 'L04' }, { kind: 'lab', id: 'L05' }],
  },
  {
    id: 'first-form',
    title: 'Create your first Windows Form',
    goal: 'Put controls on a form and respond to a click.',
    steps: [lesson(3, 1), lesson(3, 4), { kind: 'practical', prefix: 'p3-' }],
  },
  {
    id: 'menu-app',
    title: 'Build a menu-driven application',
    goal: 'Give a program menus, shortcuts and dialogs.',
    steps: [lesson(4, 6), lesson(4, 1), { kind: 'practical', prefix: 'p4-' }],
  },
  {
    id: 'connect-database',
    title: 'Connect to a database',
    goal: 'Open a connection to the practice database and handle failure.',
    steps: [lesson(5, 3), { kind: 'scenario', lab: 'L10', slug: 'connection' }, { kind: 'practical', prefix: 'p5-' }],
  },
  {
    id: 'crud-app',
    title: 'Develop a CRUD application',
    goal: 'Add, change and delete rows with parameters.',
    steps: [
      lesson(5, 4),
      { kind: 'scenario', lab: 'L10', slug: 'insert' },
      { kind: 'scenario', lab: 'L10', slug: 'update' },
      { kind: 'scenario', lab: 'L10', slug: 'delete' },
    ],
  },
  {
    id: 'capstone',
    title: 'Complete the capstone project',
    goal: 'Run, understand and extend the Student Management System.',
    steps: [{ kind: 'activity', id: 'cap-01' }],
  },
];

/** A lab scenario is complete when both of its criteria (trace and predict) are met. */
export const scenarioDone = (s: ProgressState, lab: string, slug: string): boolean => {
  const met = s.labs[lab]?.criteria ?? [];
  return met.includes(`${slug}:trace`) && met.includes(`${slug}:predict`);
};

export function stepDone(s: ProgressState, step: MissionStep): boolean {
  switch (step.kind) {
    case 'lesson':
      return !!s.lessons[step.id]?.completedAt;
    case 'lab':
      return !!s.labs[step.id]?.completedAt;
    case 'scenario':
      return scenarioDone(s, step.lab, step.slug);
    case 'practical':
      return Object.keys(s.activities ?? {}).some((id) => id.startsWith(step.prefix));
    case 'activity':
      return !!s.activities?.[step.id];
  }
}
