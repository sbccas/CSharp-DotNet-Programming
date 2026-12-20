/**
 * Single source of truth for course structure: 1_Syllabus/syllabus.json
 * (transcribed from the official VNSGU PDF). Pages never hard-code topics.
 */
import raw from '../../../1_Syllabus/syllabus.json';
import { summarize } from './status';
import { type Syllabus, type Unit, validateSyllabus } from './syllabus-model';

export * from './syllabus-model';

const syllabus = raw as unknown as Syllabus;

const problems = validateSyllabus(syllabus);
if (problems.length) {
  throw new Error(`syllabus.json failed validation:\n- ${problems.join('\n- ')}`);
}

export const course = syllabus.course;
export const units: Unit[] = syllabus.units;
export const supplementary = syllabus.supplementary;
export const source = syllabus.source;

export function getUnit(n: number): Unit | undefined {
  return units.find((u) => u.number === n);
}

export function unitSummary(u: Unit) {
  return summarize(u.topics.map((t) => t.status));
}

export function allTopics() {
  return units.flatMap((u) => u.topics.map((t) => ({ ...t, unit: u.number })));
}
