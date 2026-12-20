// Validates academic source files before any build:
//  - lecture notes in 2_Lecture_Notes/Unit-N/*.md: frontmatter, topic id/code/title match
//    syllabus.json, status rules, file naming, listed in content-sources.json;
//  - practical programs in 3_Projects_Presentations/Practical_Programs/Unit-N/P<N>.<NN>_*/practical.yaml;
//  - question banks in 5_QuestionBank/Unit-N/: MCQ YAML has no answers, topic ids valid.
// Exit code 1 on any problem.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { load as yamlLoad } from 'js-yaml';
import { loadManifest, REPO_ROOT } from './lib/content-sources.mjs';

const errors = [];
const syllabus = JSON.parse(readFileSync(path.join(REPO_ROOT, '1_Syllabus', 'syllabus.json'), 'utf8'));
const topics = new Map(syllabus.units.flatMap((u) => u.topics.map((t) => [t.id, { ...t, unit: u.number }])));
const manifest = loadManifest();
const listed = new Map(manifest.entries.map((e) => [e.path, e]));
const STATUSES = ['planned', 'draft', 'in-review', 'approved', 'published'];

export function parseFrontmatter(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(text);
  return m ? yamlLoad(m[1]) : null;
}

let notes = 0;
for (let u = 1; u <= 5; u++) {
  const dir = path.join(REPO_ROOT, '2_Lecture_Notes', `Unit-${u}`);
  if (!existsSync(dir)) continue;
  for (const name of readdirSync(dir).filter((n) => n.endsWith('.md'))) {
    if (name.toLowerCase() === 'readme.md') continue;
    notes++;
    const rel = `2_Lecture_Notes/Unit-${u}/${name}`;
    const where = rel;
    if (!/^\d\.\d{2}_[A-Za-z0-9_]+\.md$/.test(name)) errors.push(`${where}: file name must look like 1.03_Common_Language_Runtime.md`);
    const text = readFileSync(path.join(dir, name), 'utf8');
    const fm = parseFrontmatter(text);
    if (!fm) {
      errors.push(`${where}: missing YAML frontmatter`);
      continue;
    }
    const t = topics.get(fm.id);
    if (!t) errors.push(`${where}: unknown topic id ${fm.id}`);
    else {
      if (fm.code !== t.code) errors.push(`${where}: code ${fm.code} does not match syllabus ${t.code}`);
      if (fm.title !== t.officialTitle) errors.push(`${where}: title must be the official title "${t.officialTitle}"`);
      if (fm.unit !== u || t.unit !== u) errors.push(`${where}: unit mismatch`);
      if (t.status !== fm.status) errors.push(`${where}: status ${fm.status} differs from syllabus.json status ${t.status}`);
      const prefix = `${t.code.split('.')[0]}.${t.code.split('.')[1].padStart(2, '0')}_`;
      if (!name.startsWith(prefix)) errors.push(`${where}: file name must start with ${prefix}`);
    }
    if (!STATUSES.includes(fm.status)) errors.push(`${where}: invalid status ${fm.status}`);
    if (['approved', 'published'].includes(fm.status) && (!fm.reviewedBy || !fm.reviewedOn))
      errors.push(`${where}: ${fm.status} requires reviewedBy and reviewedOn`);
    for (const k of ['description', 'difficulty', 'estimatedMinutes', 'codeVerification', 'authors', 'updated'])
      if (fm[k] === undefined || fm[k] === null) errors.push(`${where}: missing ${k}`);
    if (typeof fm.description === 'string' && (fm.description.length < 40 || fm.description.length > 220))
      errors.push(`${where}: description must be 40-220 characters (${fm.description.length})`);
    const entry = listed.get(rel);
    if (!entry) errors.push(`${where}: not listed in website/content-sources.json`);
    else if (entry.approved && !['approved', 'published'].includes(fm.status))
      errors.push(`${where}: approved in content-sources.json but status is ${fm.status}`);
    // Every referenced diagram must exist.
    for (const m of text.matchAll(/!\[[^\]]*\]\(([^)\s]+)/g)) {
      if (/^[a-z]+:/i.test(m[1])) continue;
      if (!existsSync(path.join(dir, decodeURI(m[1])))) errors.push(`${where}: missing image ${m[1]}`);
    }
    // One h1 only (the page title comes from frontmatter on the website).
    const h1 = text.replace(/```[\s\S]*?```/g, '').match(/^# /gm)?.length ?? 0;
    if (h1 !== 1) errors.push(`${where}: expected exactly one "# " heading, found ${h1}`);
  }
}

// Supplementary OOP module: own ids and codes, never an official topic
let supplementary = 0;
const supDir = path.join(REPO_ROOT, '2_Lecture_Notes', 'Supplementary_OOP');
for (const name of existsSync(supDir) ? readdirSync(supDir).filter((n) => /^S\d+_.*\.md$/.test(n)) : []) {
  supplementary++;
  const where = `2_Lecture_Notes/Supplementary_OOP/${name}`;
  const text = readFileSync(path.join(supDir, name), 'utf8');
  const fm = parseFrontmatter(text);
  if (!fm) {
    errors.push(`${where}: missing YAML frontmatter`);
    continue;
  }
  if (!name.startsWith(`${fm.code}_`) || fm.id !== `oop-${String(fm.code).slice(1).padStart(2, '0')}`)
    errors.push(`${where}: file name, code and id do not match`);
  if (fm.supplementary !== true || fm.unit !== undefined) errors.push(`${where}: must be marked supplementary and must not name a unit`);
  if (!/Not an official syllabus topic/.test(text)) errors.push(`${where}: must state that it is not an official syllabus topic`);
  if (!STATUSES.includes(fm.status)) errors.push(`${where}: invalid status ${fm.status}`);
  if (['approved', 'published'].includes(fm.status) && (!fm.reviewedBy || !fm.reviewedOn))
    errors.push(`${where}: ${fm.status} requires reviewedBy and reviewedOn`);
  const entry = listed.get(where);
  if (!entry) errors.push(`${where}: not listed in website/content-sources.json`);
  else if (entry.approved && !['approved', 'published'].includes(fm.status))
    errors.push(`${where}: approved in content-sources.json but status is ${fm.status}`);
  for (const m of text.matchAll(/\]\(([^)\s#]+)/g))
    if (!/^[a-z]+:/i.test(m[1]) && !existsSync(path.join(supDir, decodeURI(m[1])))) errors.push(`${where}: missing file ${m[1]}`);
}

// Practical programs
let practicals = 0;
// Unit folders hold P<unit>.<nn> programs; Mini_Projects holds MP.<nn>, which may use topics of any unit.
for (const u of [1, 2, 3, 4, 5, 'mini']) {
  const mini = u === 'mini';
  const base = `3_Projects_Presentations/Practical_Programs/${mini ? 'Mini_Projects' : `Unit-${u}`}`;
  if (!existsSync(path.join(REPO_ROOT, base))) continue;
  const numbers = new Set();
  for (const folder of readdirSync(path.join(REPO_ROOT, base)).filter((n) => /^(P\d|MP\.)/.test(n))) {
    practicals++;
    const where = `${base}/${folder}`;
    const file = path.join(REPO_ROOT, where, 'practical.yaml');
    if (!existsSync(file)) {
      errors.push(`${where}: practical.yaml is missing`);
      continue;
    }
    const p = yamlLoad(readFileSync(file, 'utf8'));
    if (!folder.startsWith(`${p.number}_`) || p.id !== String(p.number).toLowerCase().replace('.', '-'))
      errors.push(`${where}: folder, number and id do not match`);
    if (numbers.has(p.number)) errors.push(`${where}: duplicate number ${p.number}`);
    numbers.add(p.number);
    if (!mini && p.unit !== u) errors.push(`${where}: unit mismatch`);
    for (const t of p.topics ?? [])
      if (!topics.has(t) || (!mini && topics.get(t).unit !== u)) errors.push(`${where}: topic ${t} does not belong here`);
    if (!STATUSES.includes(p.status)) errors.push(`${where}: invalid status ${p.status}`);
    for (const f of [...(p.sourceFiles ?? []), ...(p.runs ?? []).map((r) => r.expectedOutputFile), p.harness, p.picture].filter(Boolean))
      if (!existsSync(path.join(REPO_ROOT, where, f))) errors.push(`${where}: missing file ${f}`);
    const entry = listed.get(`${where}/practical.yaml`);
    if (!entry) errors.push(`${where}: not listed in website/content-sources.json`);
    else if (entry.approved && !['approved', 'published'].includes(p.status))
      errors.push(`${where}: approved in content-sources.json but status is ${p.status}`);
  }
}

// Question banks
let mcqs = 0;
for (let u = 1; u <= 5; u++) {
  const file = path.join(REPO_ROOT, '5_QuestionBank', `Unit-${u}`, 'mcq.yaml');
  if (!existsSync(file)) continue;
  const where = `5_QuestionBank/Unit-${u}/mcq.yaml`;
  const data = yamlLoad(readFileSync(file, 'utf8'));
  const items = data?.questions;
  if (!Array.isArray(items)) {
    errors.push(`${where}: expected a "questions" list`);
    continue;
  }
  if (data.containsAnswers !== false) errors.push(`${where}: must declare containsAnswers: false`);
  const ids = new Set();
  for (const q of items) {
    mcqs++;
    const w = `${where} ${q.id}`;
    if (!/^u\d-q\d{3}$/.test(q.id ?? '')) errors.push(`${w}: id must look like u1-q001`);
    if (ids.has(q.id)) errors.push(`${w}: duplicate id`);
    ids.add(q.id);
    const t = topics.get(q.topic);
    if (!t || t.unit !== u) errors.push(`${w}: topic ${q.topic} is not a Unit ${u} topic`);
    for (const k of ['answer', 'answers', 'correct', 'explanation', 'solution', 'verify', 'verifyCode'])
      if (k in q) errors.push(`${w}: "${k}" not allowed; answer keys belong in the git-ignored _private folder`);
    if (!Array.isArray(q.options) || q.options.length < 2) errors.push(`${w}: needs at least two options`);
    if (!['easy', 'moderate', 'challenging'].includes(q.difficulty)) errors.push(`${w}: invalid difficulty`);
  }
}

console.log(
  `Lecture notes checked: ${notes}; supplementary modules checked: ${supplementary}; practical programs checked: ${practicals}; MCQs checked: ${mcqs}`,
);
if (errors.length) {
  console.error(`\nAcademic source validation FAILED (${errors.length}):\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log('Academic source validation: PASS');
