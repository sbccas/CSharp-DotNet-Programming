// Validates 1_Syllabus/syllabus.json against the official structure
// (5 units, 11/8/19/13/13 = 64 topics, stable ids, sequential codes).
// Uses the same rules as the website (src/lib/syllabus-model.ts) via Node 24 type stripping.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { REPO_ROOT } from './lib/content-sources.mjs';
import { OFFICIAL_TOPIC_COUNTS, topicCount, validateSyllabus } from '../src/lib/syllabus-model.ts';

const file = path.join(REPO_ROOT, '1_Syllabus', 'syllabus.json');
const s = JSON.parse(readFileSync(file, 'utf8'));
const errors = validateSyllabus(s);

for (const u of s.units) {
  console.log(`Unit ${u.number}: ${u.topics.length}/${OFFICIAL_TOPIC_COUNTS[u.number]} topics  ${u.officialTitle}`);
}
console.log(`Total: ${topicCount(s.units)} topics; supplementary: ${s.supplementary.length}; facultyVerified: ${s.source.facultyVerified}`);

if (errors.length) {
  console.error(`\nSyllabus validation FAILED (${errors.length}):\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log('Syllabus validation: PASS');
