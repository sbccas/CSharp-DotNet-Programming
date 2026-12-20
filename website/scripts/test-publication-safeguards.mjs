// Regression test for the publication safeguard (scripts/check-dist.mjs).
// Copies the built output to a temporary folder, confirms the untouched copy passes, then plants
// one prohibited asset at a time and confirms the check REJECTS it with the expected message.
// A safeguard that stops rejecting any of these cases fails this test.
//
//   node scripts/test-publication-safeguards.mjs   (after npm run build; also checks dist-review/ when present)
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { load as loadYaml } from 'js-yaml';
import { loadManifest, REPO_ROOT, WEBSITE_DIR } from './lib/content-sources.mjs';

const manifest = loadManifest();
const assessment = (manifest.assessments ?? [])[0];
const bank = loadYaml(readFileSync(path.join(REPO_ROOT, assessment.questions), 'utf8'));
const question = String(bank.questions[0].question);
const unit2 = loadYaml(
  readFileSync(path.join(REPO_ROOT, manifest.assessments.find((a) => a.id === 'U2-PRACTICE').questions), 'utf8'),
).questions;
const unit2Text = unit2.find((q) => !q.code).question;
const unit2Code = unit2.find((q) => q.code).code.trimEnd();

const practical = loadYaml(readFileSync(path.join(REPO_ROOT, manifest.entries.find((e) => e.collection === 'practicals').path), 'utf8'));

const bankFile = readFileSync(path.join(REPO_ROOT, '5_QuestionBank/Unit-3/Unit-3_Question_Bank.md'), 'utf8');
const bankLine = /^\d+\. \[3\.\d+\] \(\w+\) ([A-Za-z][A-Za-z ,?.-]{45,})\r?$/m.exec(bankFile)[1];
const unit3Text = loadYaml(readFileSync(path.join(REPO_ROOT, '5_QuestionBank/Unit-3/mcq.yaml'), 'utf8')).questions.find(
  (q) => !q.code,
).question;
const winPractical = (folder) =>
  loadYaml(
    readFileSync(path.join(REPO_ROOT, manifest.entries.find((e) => e.collection === 'practicals' && e.path.includes(folder)).path), 'utf8'),
  );
const unit4Practical = winPractical('/Unit-4/');
const miniProject = winPractical('/Mini_Projects/');

const oopFile = manifest.entries.find((e) => e.collection === 'supplementary').path;
const oopDescription = /^description: (.+)$/m.exec(readFileSync(path.join(REPO_ROOT, oopFile), 'utf8'))[1].trim();

/** [name, relative file, content, expected message fragment] */
const planted = (title) => `<html><head><title>${title}</title></head></html>`;
const glossaryDefinition = loadYaml(
  readFileSync(path.join(REPO_ROOT, '6_eBooks_ExtraResources/Glossary/glossary.yaml'), 'utf8'),
).terms.find((t) => t.definition.length >= 60).definition;
const resourceSentence = readFileSync(path.join(REPO_ROOT, '6_eBooks_ExtraResources/Faculty_Corner/02_classroom_activities.md'), 'utf8')
  .split(/\r?\n/)
  .concat(readFileSync(path.join(REPO_ROOT, '6_eBooks_ExtraResources/Faculty_Corner/07_known_limitations.md'), 'utf8').split(/\r?\n/))
  .find((l) => /^[A-Z][A-Za-z ,.]{50,}$/.test(l));
if (!resourceSentence) throw new Error('No plain sentence found for the study resource safeguard case');

const PRODUCTION_CASES = [
  // Batch 2: individual routes of every new content type.
  ...['unit-3/3-2-textbox', 'unit-4/4-6-menustrip'].map((route) => [
    `Draft lesson page /${route}/`,
    `${route}/index.html`,
    '<html><head><title>planted draft lesson</title></head></html>',
    'lesson pages but only',
  ]),
  ...['practicals/p3-01-greeting-form', 'practicals/p4-01-message-box-answers-explorer', 'practicals/mp-02-notepad-style-text-editor'].map(
    (route) => [
      `Practical page /${route}/`,
      `${route}/index.html`,
      '<html><head><title>planted</title></head></html>',
      'practical pages but only',
    ],
  ),
  [
    'Individual OOP module page /oop/s2-planted/',
    'oop/s2-planted/index.html',
    '<html><head><title>planted module</title></head></html>',
    'supplementary OOP pages but only',
  ],
  [
    'Unit 3 question bank page',
    'question-bank/unit-3/index.html',
    '<html><head><title>planted bank</title></head></html>',
    'question bank pages',
  ],
  ['Unit 3 written question in a script', '_astro/planted20.js', `const q=${JSON.stringify(bankLine)}`, 'unapproved question bank'],
  [
    'Unit 3 quiz page',
    'quiz/unit-3/index.html',
    '<html><head><title>planted quiz</title></head></html>',
    'quiz pages of an unapproved assessment',
  ],
  ['Unit 3 MCQ text in a data file', 'planted-u3.json', JSON.stringify({ q: unit3Text }), 'practice question (U3-PRACTICE)'],
  [
    'Unit 4 practical text in a script',
    '_astro/planted21.js',
    `const p=${JSON.stringify(unit4Practical.explanation)}`,
    'unapproved practical program',
  ],
  [
    'Mini project text in a script',
    '_astro/planted22.js',
    `const p=${JSON.stringify(miniProject.explanation)}`,
    'unapproved practical program',
  ],
  ['Lab L01 captured data in a script', '_astro/planted.js', 'const e={capturedWith:{sdk:"10.0.115"}};', 'unapproved lab'],
  ['Lab L01 island marker in a page asset', '_astro/planted2.js', 'x("data-lab-module")', 'unapproved lab'],
  ['Practice question text in JSON (escaped quotes)', 'planted.json', JSON.stringify({ q: question }), 'Unapproved practice question'],
  [
    'Practice question text in HTML (entities)',
    'planted.html',
    `<p>${question.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}</p>`,
    'Unapproved practice question',
  ],
  ['Raw restricted answer-key header', 'planted.txt', '# RESTRICTED: Unit 1 MCQ answer key (faculty only).', 'Raw answer-key'],
  ['Raw practice-answer file header', 'planted-2.txt', '# Unit 1 SELF-ASSESSMENT PRACTICE answers (draft)', 'Raw answer-key'],
  [
    'Quiz page of an unapproved assessment',
    'quiz/unit-1/index.html',
    '<html><head><title>Unit 1 practice quiz</title></head></html>',
    'quiz pages of an unapproved assessment',
  ],
  [
    'Unit 2 quiz page of an unapproved assessment',
    'quiz/unit-2/index.html',
    '<html><head><title>Unit 2 practice quiz</title></head></html>',
    'quiz pages of an unapproved assessment',
  ],
  ['Unit 2 question text in a script', '_astro/planted12.js', `const q=${JSON.stringify(unit2Text)}`, 'practice question (U2-PRACTICE)'],
  ['Unit 2 question code in a script', '_astro/planted13.js', `const q=${JSON.stringify(unit2Code)}`, 'practice question (U2-PRACTICE)'],
  ['Raw Unit 2 written answer key header', 'planted-4.txt', '# RESTRICTED: Unit 2 written-question answer key', 'Raw answer-key'],
  ['Quiz component in a script', '_astro/planted3.js', 'function QuizApp(){}', 'Quiz component'],
  [
    'Lab page of an unapproved lab',
    'labs/l01/index.html',
    '<html><head><title>Lab L01 overview</title></head></html>',
    'unapproved lab L01',
  ],
  [
    'Draft Unit 2 lesson page',
    'unit-2/2-1-data-type/index.html',
    '<html><head><title>2.1 Data Type draft lesson</title></head></html>',
    'lesson pages but only',
  ],
  [
    'Lab L06 page of an unapproved lab',
    'labs/l06/recursion/index.html',
    '<html><head><title>Lab L06 recursion scenario</title></head></html>',
    'unapproved lab L06',
  ],
  [
    'Lab L07 page of an unapproved lab',
    'labs/l07/index.html',
    '<html><head><title>Lab L07 overview page</title></head></html>',
    'unapproved lab L07',
  ],
  ...['L02', 'L03', 'L04', 'L05'].flatMap((id) => [
    [
      `Lab ${id} page of an unapproved lab`,
      `labs/${id.toLowerCase()}/index.html`,
      `<html><head><title>Lab ${id} overview page</title></head></html>`,
      `unapproved lab ${id}`,
    ],
    [`Lab ${id} model marker in a script`, '_astro/planted7.js', `x("c403-lab-${id.toLowerCase()}-model")`, `unapproved lab ${id}`],
  ]),
  [
    'Lab L08 page of an unapproved lab',
    'labs/l08/button/index.html',
    '<html><head><title>Lab L08 button page</title></head></html>',
    'unapproved lab L08',
  ],
  ['Lab L08 model marker in a script', '_astro/planted10.js', 'x("c403-lab-l08-model")', 'unapproved lab L08'],
  ['Lab L08 demonstration text in a script', '_astro/planted11.js', 'const p="Let one interval pass"', 'unapproved lab L08'],
  [
    'Lab L09 page of an unapproved lab',
    'labs/l09/dock/index.html',
    '<html><head><title>Lab L09 dock page</title></head></html>',
    'unapproved lab L09',
  ],
  ['Lab L09 model marker in a script', '_astro/planted13.js', 'x("c403-lab-l09-model")', 'unapproved lab L09'],
  ['Lab L09 explanation text in a script', '_astro/planted14.js', 'const p="A dictionary stands for the disk"', 'unapproved lab L09'],
  ['Windows Forms lab attribute in a script', '_astro/planted12.js', 'y("data-winforms-lab")', 'unapproved lab'],
  ['Lab L04 program text in a script', '_astro/planted8.js', 'const p="if (values[j] < values[smallest])"', 'unapproved lab L04'],
  ['Object panel of a lab in a script', '_astro/planted9.js', 'z("data-heap")', 'unapproved lab'],
  [
    'Page of an unapproved practical',
    'practicals/p2-01-planted/index.html',
    '<html><head><title>P2.01 planted practical</title></head></html>',
    'practical pages but only',
  ],
  ['Practical text in a script', '_astro/planted10.js', `const p=${JSON.stringify(practical.explanation)}`, 'unapproved practical program'],
  ['Practical component in a page', 'planted3.html', '<div data-practicals-list></div>', 'unapproved practical programs'],
  [
    'Page of the unapproved OOP module',
    'oop/s1-planted/index.html',
    '<html><head><title>S1 planted module page</title></head></html>',
    'supplementary OOP pages but only',
  ],
  [
    'Overview of the unapproved OOP module',
    'oop/index.html',
    '<html><head><title>OOP overview page</title></head></html>',
    'overview page',
  ],
  [
    'OOP module text in a script',
    '_astro/planted11.js',
    `const t=${JSON.stringify(oopDescription)}`,
    'unapproved supplementary OOP module',
  ],
  ['Lab L06 model marker in a script', '_astro/planted4.js', 'x("c403-lab-l06-model")', 'unapproved lab L06'],
  ['Lab L07 model code in a script', '_astro/planted5.js', 'const p="int stopAfter = 7;"', 'unapproved lab L07'],
  ['Execution-lab island attribute in a script', '_astro/planted6.js', 'y("data-exec-lab")', 'unapproved lab'],
  [
    'Page of the unapproved capstone project',
    'projects/student-management-system/index.html',
    '<html><head><title>planted capstone</title></head></html>',
    'unapproved capstone project',
  ],
  ['Capstone source in a script', '_astro/planted40.js', 'const p="class StudentRepository"', 'unapproved capstone project'],
  ['Lab L10 page of an unapproved lab', 'labs/l10/select/index.html', '<html><head><title>L10</title></head></html>', 'unapproved lab L10'],
  ['Lab L10 model marker in a script', '_astro/planted41.js', 'x("c403-lab-l10-model")', 'unapproved lab L10'],
  ['Unit 5 lesson page', 'unit-5/5-4-command-object/index.html', planted('planted unit 5 lesson'), 'lesson'],
  ['Unit 5 question bank page', 'question-bank/unit-5/index.html', planted('planted bank 5'), 'unapproved bank'],
  ['Database practical page', 'practicals/p5-06-planted/index.html', planted('planted P5.06'), 'practical pages but only'],
  [
    'Study resource page',
    'resources/faculty/planted/index.html',
    '<html><head><title>planted</title></head><body data-resource="faculty"></body></html>',
    'study resource pages',
  ],
  [
    'Glossary page',
    'resources/glossary/index.html',
    '<html><head><title>planted</title></head><body data-resource="glossary"></body></html>',
    'glossary pages',
  ],
  [
    'Course book page',
    'resources/ebook/index.html',
    '<html><head><title>planted</title></head><body data-resource="ebook"></body></html>',
    'course book pages',
  ],
  ['Glossary definition in a script', '_astro/planted50.js', `const g=${JSON.stringify(glossaryDefinition)}`, 'unapproved glossary'],
  ['Study resource text in a data file', 'planted-r.json', JSON.stringify({ t: resourceSentence }), 'unapproved study resource'],
  ['Source map', '_astro/planted.js.map', '{"version":3}', 'Disallowed file type'],
  ['File in a restricted folder', '_private/notes.txt', 'faculty only', 'Restricted path'],
  ['Answers file by name', 'unit1.answers.json', '{}', 'Restricted file'],
  ['Syllabus PDF', 'Syllabus 403.pdf', '%PDF-1.4', 'Disallowed file type'],
];
const REVIEW_CASES = [
  ['Raw restricted answer-key header', 'planted.txt', '# RESTRICTED: Unit 1 MCQ answer key (faculty only).', 'Raw answer-key'],
  ['Raw practice-answer file header', 'planted.txt', '# Unit 1 SELF-ASSESSMENT PRACTICE answers (draft)', 'Raw answer-key'],
  ['Raw Unit 2 answer-key header', 'planted.txt', '# RESTRICTED: Unit 2 MCQ answer key (faculty only).', 'Raw answer-key'],
  ['File in a restricted folder', '_private/mcq-answer-key.yaml', 'answers: []', 'Restricted path'],
];

// A case stops being prohibited only when faculty have approved exactly what it plants. Such a case is reported as
// not applicable (never as a pass). With nothing approved, every case runs.
const all = (list) => list.length > 0 && list.every((e) => e.approved === true);
const done = (collection, part = '') => all(manifest.entries.filter((e) => e.collection === collection && e.path.includes(part)));
const lab = (id) => (manifest.labs ?? []).find((l) => l.id === id)?.approved === true;
const quiz = (n) => (manifest.assessments ?? []).find((a) => a.id === `U${n}-PRACTICE`)?.approved === true;

/** Targets of planted cases, first match wins. The restricted-file, answer-key and address cases match none. */
const TARGETS = [
  [/^Sitemap, draft lesson/, () => done('lessons', 'Unit-1/')],
  [/^Sitemap, unapproved lab/, () => lab('L01')],
  [/^Sitemap, unapproved quiz/, () => quiz(1)],
  [/^Sitemap, question bank/, () => done('questions', 'Unit-2/')],
  [/^Sitemap, course book/, () => done('ebook')],
  [/^Draft lesson page \/unit-(\d)/, (m) => done('lessons', `Unit-${m[1]}/`)],
  [/^Draft Unit 2 lesson/, () => done('lessons', 'Unit-2/')],
  [/^Unit 5 lesson/, () => done('lessons', 'Unit-5/')],
  [/OOP/, () => done('supplementary')],
  [/^Unit (\d) (?:question bank page|written question)/, (m) => done('questions', `Unit-${m[1]}/`)],
  [/^Unit (\d) (?:quiz|MCQ|question)/, (m) => quiz(m[1])],
  [/^Practice question text|^Quiz page of/, () => quiz(1)],
  [/^Quiz component/, () => (manifest.assessments ?? []).some((a) => a.approved === true)],
  [/^Lab (L\d\d)/, (m) => lab(m[1])],
  [/^Lab page of/, () => lab('L01')],
  [/^Windows Forms lab|^Object panel|^Execution-lab/, () => (manifest.labs ?? []).some((l) => l.approved === true)],
  [/[Cc]apstone/, () => done('projects')],
  [/[Pp]ractical|^Mini project/, () => done('practicals')],
  [/^Study resource/, () => done('resources')],
  [/^Glossary/, () => done('glossary')],
  [/^Course book/, () => done('ebook')],
];
const approvedTarget = (name) => {
  for (const [pattern, approved] of TARGETS) {
    const match = pattern.exec(name);
    if (match) return approved(match);
  }
  return false;
};

function check(dir, review) {
  const r = spawnSync(process.execPath, [path.join(WEBSITE_DIR, 'scripts', 'check-dist.mjs'), ...(review ? ['--review'] : [])], {
    env: { ...process.env, LAB_DIST_DIR: dir },
    encoding: 'utf8',
  });
  return { code: r.status, out: `${r.stdout}${r.stderr}` };
}

let failures = 0;
let passed = 0;
function suite(label, source, review, cases) {
  if (!existsSync(source)) {
    if (review) {
      console.log(`SKIPPED  ${label}: ${path.basename(source)}/ not built (run npm run build:review). This is not a pass.`);
      return;
    }
    console.error(`FAIL  ${label}: ${path.basename(source)}/ not found. Run npm run build first.`);
    failures++;
    return;
  }
  const tmp = mkdtempSync(path.join(os.tmpdir(), 'safeguard-'));
  try {
    const copy = path.join(tmp, 'out');
    cpSync(source, copy, { recursive: true });
    const base = check(copy, review);
    if (base.code !== 0) {
      console.error(`FAIL  ${label}: the untouched output does not pass check-dist:\n${base.out}`);
      failures++;
      return;
    }
    for (const [name, rel, content, expected] of cases) {
      if (approvedTarget(name)) {
        console.log(`NOT APPLICABLE  ${label}: ${name} (approved content)`);
        continue;
      }
      const file = path.join(copy, rel);
      const existed = existsSync(file);
      const before = existed ? readFileSync(file) : null;
      mkdirSync(path.dirname(file), { recursive: true });
      writeFileSync(file, content);
      const r = check(copy, review);
      if (r.code === 1 && r.out.includes(expected)) {
        console.log(`PASS  ${label}: rejected ${name}`);
        passed++;
      } else {
        console.error(`FAIL  ${label}: ${name} was not rejected as expected (exit ${r.code}; wanted "${expected}")`);
        failures++;
      }
      if (existed) writeFileSync(file, before);
      else rmSync(file);
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

// Sitemap contents: a prohibited or unknown address added to the real sitemap must be rejected.
const sitemapFile = path.join(WEBSITE_DIR, 'dist', 'sitemap-0.xml');
if (existsSync(sitemapFile)) {
  const xml = readFileSync(sitemapFile, 'utf8');
  const site = 'https://sbccas.github.io/CSharp-DotNet-Programming/';
  const withUrl = (loc) => xml.replace('</urlset>', `<url><loc>${loc}</loc></url></urlset>`);
  for (const [name, loc, expected] of [
    ['draft lesson URL', `${site}unit-1/1-1-overview-of-net-core/`, 'not a page of this output'],
    ['unapproved lab URL', `${site}labs/l01/`, 'not a page of this output'],
    ['unapproved quiz URL', `${site}quiz/unit-1/`, 'not a page of this output'],
    ['question bank URL', `${site}question-bank/unit-2/`, 'not a page of this output'],
    ['course book URL', `${site}resources/ebook/`, 'not a page of this output'],
    ['address on another host', 'https://example.com/page/', 'not a page of this output'],
    ['review index URL', `${site}review/`, 'development, review or 404'],
    ['development sample URL', `${site}dev/lesson-framework-sample/`, 'development, review or 404'],
    ['error page URL', `${site}404/`, 'development, review or 404'],
  ])
    PRODUCTION_CASES.push([`Sitemap, ${name}`, 'sitemap-0.xml', withUrl(loc), expected]);
}

suite('production', path.join(WEBSITE_DIR, 'dist'), false, PRODUCTION_CASES);
suite('review', path.join(WEBSITE_DIR, 'dist-review'), true, REVIEW_CASES);
console.log(`\nPublication safeguard regression: ${failures ? `FAILED (${failures})` : 'PASS'} (${passed} prohibited assets rejected)`);
process.exit(failures ? 1 : 0);
