import type { Status } from './status';

export interface Topic {
  id: string;
  code: string;
  officialTitle: string;
  status: Status;
  clarification?: string;
}

export interface Unit {
  id: string;
  number: number;
  officialTitle: string;
  plannedMilestone: string;
  topics: Topic[];
}

export interface Supplementary {
  id: string;
  title: string;
  placement: string;
  supportsOutcome: string;
  officialTopic: false;
  status: Status;
  coverage: string[];
}

export interface CourseOutcome {
  id: string;
  text: string;
}

export interface Course {
  code: string;
  title: string;
  programme: string;
  semester: number;
  university: string;
  credits: number;
  teachingHoursPerWeek: number;
  minimumWeeksPerSemester: number;
  effectiveFrom: string;
  purpose: string;
  objective: string;
  prerequisites: string;
  teachingMethodology: string;
  courseOutcomes: CourseOutcome[];
  coPsoMapping: { status: string; psos: string[] };
  referenceBooks: string[];
}

export interface SyllabusSource {
  file: string;
  sha256: string;
  pages: number;
  transcribedOn: string;
  facultyVerified: boolean;
  transcriptionNotes: string[];
}

export interface Syllabus {
  $schemaVersion: number | string;
  source: SyllabusSource;
  course: Course;
  units: Unit[];
  supplementary: Supplementary[];
}

/** Official topic counts per unit (VNSGU Course 403, effective June 2024). */
export const OFFICIAL_TOPIC_COUNTS: Record<number, number> = { 1: 11, 2: 8, 3: 19, 4: 13, 5: 13 };
export const OFFICIAL_TOTAL_TOPICS = 64;

export const TOPIC_ID = /^c403-u([1-5])-t(\d{2})$/;

export function unitSlug(n: number): string {
  return `unit-${n}`;
}

export function topicCount(units: Unit[]): number {
  return units.reduce((n, u) => n + u.topics.length, 0);
}

/** Pure structural validation; returns a list of problems (empty = valid). */
export function validateSyllabus(s: Syllabus): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  if (!Array.isArray(s.units) || s.units.length !== 5) errors.push('Expected exactly 5 units.');
  for (const [i, u] of (s.units ?? []).entries()) {
    if (u.number !== i + 1) errors.push(`Unit at index ${i} has number ${u.number}.`);
    if (u.id !== `c403-u${u.number}`) errors.push(`Unit ${u.number} has unexpected id ${u.id}.`);
    if (!u.officialTitle?.trim()) errors.push(`Unit ${u.number} has no official title.`);
    const expected = OFFICIAL_TOPIC_COUNTS[u.number];
    if (u.topics.length !== expected) errors.push(`Unit ${u.number} has ${u.topics.length} topics; official count is ${expected}.`);
    u.topics.forEach((t, j) => {
      const m = TOPIC_ID.exec(t.id);
      if (!m) errors.push(`Topic ${t.id} does not match c403-uN-tNN.`);
      else if (Number(m[1]) !== u.number || Number(m[2]) !== j + 1) errors.push(`Topic ${t.id} is out of sequence in unit ${u.number}.`);
      if (t.code !== `${u.number}.${j + 1}`) errors.push(`Topic ${t.id} has code ${t.code}.`);
      if (!t.officialTitle?.trim()) errors.push(`Topic ${t.id} has no official title.`);
      if (!['planned', 'draft', 'in-review', 'approved', 'published'].includes(t.status))
        errors.push(`Topic ${t.id} has invalid status ${t.status}.`);
      if (ids.has(t.id)) errors.push(`Duplicate id ${t.id}.`);
      ids.add(t.id);
    });
  }
  if (topicCount(s.units ?? []) !== OFFICIAL_TOTAL_TOPICS)
    errors.push(`Total topics ${topicCount(s.units ?? [])}; official total is ${OFFICIAL_TOTAL_TOPICS}.`);
  for (const sup of s.supplementary ?? []) {
    if (sup.officialTopic !== false) errors.push(`Supplementary ${sup.id} must set officialTopic: false.`);
    if (ids.has(sup.id)) errors.push(`Supplementary ${sup.id} reuses an official id.`);
    if (!sup.id.startsWith('c403-supp-')) errors.push(`Supplementary ${sup.id} must use the c403-supp- prefix.`);
  }
  return errors;
}
