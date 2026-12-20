// Post-build guard: fails the build if anything unauthorised reaches the output folder.
//   node scripts/check-dist.mjs            production output (dist/)
//   node scripts/check-dist.mjs --review   local review output (dist-review/)
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { load as loadYaml } from 'js-yaml';
import { FORBIDDEN_SEGMENTS, loadManifest, REPO_ROOT } from './lib/content-sources.mjs';
import { BASE, DIST, REVIEW, rel, walk } from './lib/dist.mjs';
import { checkNotices } from './lib/licences.mjs';
import { SITE_ORIGIN } from '../src/config/deploy.mjs';

const ALLOWED_EXT = new Set([
  '.html',
  '.css',
  '.js',
  '.mjs',
  '.json',
  '.xml',
  '.txt',
  '.svg',
  '.png',
  '.webp',
  '.avif',
  '.jpg',
  '.ico',
  '.woff2',
  '.wasm',
  '.pf_meta',
  '.pf_index',
  '.pf_fragment',
  '.pagefind',
]);
const NOINDEX_PREFIXES = ['dev/'];
const errors = [];

if (!existsSync(DIST)) {
  console.error(`${path.basename(DIST)}/ not found. Run the build first.`);
  process.exit(1);
}
const files = walk(DIST).map(rel);

for (const f of files) {
  const ext = path.extname(f).toLowerCase();
  if (!ALLOWED_EXT.has(ext)) errors.push(`Disallowed file type in output: ${f}`);
  const segs = f.toLowerCase().split('/');
  if (FORBIDDEN_SEGMENTS.some((s) => segs.includes(s))) errors.push(`Restricted path in output: ${f}`);
  if (/syllabus.*\.pdf$|\.answers\./i.test(f)) errors.push(`Restricted file in output: ${f}`);
}

// Third-party licence notices must travel with the site.
const bundledList = path.join(REPO_ROOT, 'website', '.astro', `bundled-${REVIEW ? 'dist-review' : 'dist'}.json`);
if (!existsSync(bundledList)) errors.push('List of bundled packages is missing; run the build first.');
else errors.push(...checkNotices(DIST, files, JSON.parse(readFileSync(bundledList, 'utf8'))));

const htmlFiles = files.filter((f) => f.endsWith('.html'));
for (const f of htmlFiles) {
  const html = readFileSync(path.join(DIST, f), 'utf8');
  const noindex = /<meta name="robots" content="noindex/.test(html);
  const isDev = REVIEW || NOINDEX_PREFIXES.some((p) => f.startsWith(p));
  if (isDev && !noindex) errors.push(`Development page is missing noindex: ${f}`);
  if (isDev && /data-pagefind-body/.test(html)) errors.push(`Development page is marked searchable: ${f}`);
  if (noindex && /rel="canonical"/.test(html)) errors.push(`noindex page declares a canonical URL: ${f}`);
  if (!noindex && !/rel="canonical" href="https:\/\/sbccas\.github\.io\/CSharp-DotNet-Programming\//.test(html))
    errors.push(`Indexable page lacks a canonical URL under the base path: ${f}`);
  if (!/<title>[^<]{10,}<\/title>/.test(html)) errors.push(`Missing or short <title>: ${f}`);
  if (!/<meta name="description" content="[^"]{30,}"/.test(html)) errors.push(`Missing description: ${f}`);
  for (const m of html.matchAll(/\s(?:href|src)="(\/[^"]*)"/g)) {
    if (!m[1].startsWith(BASE)) errors.push(`Root-relative URL outside base path in ${f}: ${m[1]}`);
  }
}

// Titles and descriptions must be unique across indexable pages.
const seen = new Map();
for (const f of htmlFiles) {
  const html = readFileSync(path.join(DIST, f), 'utf8');
  if (/content="noindex/.test(html)) continue;
  const key = `${html.match(/<title>([^<]*)/)?.[1]}|${html.match(/name="description" content="([^"]*)/)?.[1]}`;
  if (seen.has(key)) errors.push(`Duplicate title/description: ${f} and ${seen.get(key)}`);
  seen.set(key, f);
}

const sitemapFiles = files.filter((f) => /^sitemap-.*\.xml$/.test(f));
const sitemap = sitemapFiles.map((f) => readFileSync(path.join(DIST, f), 'utf8')).join('');
const robots = files.includes('robots.txt') ? readFileSync(path.join(DIST, 'robots.txt'), 'utf8') : '';
const lessonPages = htmlFiles.filter((f) => /^unit-\d\/[^/]+\/index\.html$/.test(f));
const manifest = loadManifest();
const lessonEntries = manifest.entries.filter((e) => e.collection === 'lessons');
const approvedLessons = lessonEntries.filter((e) => e.approved === true);
// Interactive labs: pages under labs/<id>/ (for example labs/l01/).
const labPages = (id) => htmlFiles.filter((f) => f.startsWith(`labs/${id.toLowerCase()}/`));
const labEntries = manifest.labs ?? [];
const strayLabs = htmlFiles.filter((f) => /^labs\/[^/]+\//.test(f) && !labEntries.some((l) => f.startsWith(`labs/${l.id.toLowerCase()}/`)));
if (strayLabs.length) errors.push(`Lab pages for a lab not listed in content-sources.json: ${strayLabs.join(', ')}`);

if (REVIEW) {
  // Local review output: everything noindex, visibly marked, never crawlable or searchable.
  for (const f of htmlFiles) {
    const html = readFileSync(path.join(DIST, f), 'utf8');
    if (!/<meta name="robots" content="noindex/.test(html)) errors.push(`Review page is missing noindex: ${f}`);
    if (!/data-review-build/.test(html)) errors.push(`Review page is missing the review banner: ${f}`);
  }
  if (sitemapFiles.length) errors.push('Review build must not generate a sitemap.');
  if (!/Disallow: \/\s*$/m.test(robots)) errors.push('Review build robots.txt must disallow everything.');
  if (files.some((f) => f.startsWith('pagefind/'))) errors.push('Review build must not contain a search index.');
  if (lessonPages.length !== lessonEntries.length)
    errors.push(`Review build has ${lessonPages.length} lesson pages; content-sources.json lists ${lessonEntries.length}.`);
  for (const l of labEntries) {
    const pages = labPages(l.id);
    if (pages.length === 0) errors.push(`Review build has no pages for lab ${l.id}.`);
    for (const f of pages) {
      const html = readFileSync(path.join(DIST, f), 'utf8');
      if (!/data-lab-honesty/.test(html)) errors.push(`Lab page is missing the simulation notice: ${f}`);
    }
  }
} else {
  if (!sitemap) errors.push('Sitemap not generated.');
  if (/\/dev\/|\/review\/|\/404/.test(sitemap)) errors.push('Sitemap contains development, review or 404 pages.');
  // Every page URL in the sitemap must be a page of this output that search engines may index, so an unapproved,
  // gated or foreign address cannot be advertised.
  for (const [, loc] of sitemap.matchAll(/<loc>\s*([^<]*?)\s*<\/loc>/g)) {
    if (/\/sitemap-\d+\.xml$/.test(loc)) continue;
    const prefix = `${SITE_ORIGIN}${BASE}`;
    const file = `${loc.slice(prefix.length)}index.html`;
    if (!loc.startsWith(prefix) || !htmlFiles.includes(file)) errors.push(`Sitemap lists a URL that is not a page of this output: ${loc}`);
    else if (/<meta name="robots" content="noindex/.test(readFileSync(path.join(DIST, file), 'utf8')))
      errors.push(`Sitemap lists a noindex page: ${loc}`);
  }
  if (!files.includes('pagefind/pagefind.js')) errors.push('Pagefind index missing (run pagefind --site dist).');
  if (files.some((f) => f.startsWith('dev/') || f.startsWith('review/')))
    errors.push('Production output contains development or review pages.');
  if (lessonPages.length !== approvedLessons.length)
    errors.push(`Production output has ${lessonPages.length} lesson pages but only ${approvedLessons.length} lessons are approved.`);
  for (const f of htmlFiles) {
    const html = readFileSync(path.join(DIST, f), 'utf8');
    // Style rules may name the marker attributes; only the elements count.
    if (/data-review-build|data-draft-notice/.test(html.replace(/<style[\s\S]*?<\/style>/g, '')))
      errors.push(`Review or draft marker in production page: ${f}`);
    if (/data-lab-links|data-lab-link=|data-lab-island/.test(html) && !labEntries.some((l) => l.approved === true))
      errors.push(`Link to or content of an unapproved lab in production page: ${f}`);
  }
  for (const l of labEntries.filter((e) => e.approved !== true)) {
    if (labPages(l.id).length) errors.push(`Production output contains pages of unapproved lab ${l.id}: ${labPages(l.id).join(', ')}`);
  }
}

// ---- Batch 1: practical programs and the supplementary OOP module -----------------------------
const practicalEntries = manifest.entries.filter((e) => e.collection === 'practicals');
const oopEntries = manifest.entries.filter((e) => e.collection === 'supplementary');
for (const [what, prefix, list] of [
  ['practical', 'practicals/', practicalEntries],
  ['supplementary OOP', 'oop/', oopEntries],
]) {
  const pages = htmlFiles.filter((f) => f.startsWith(prefix) && f.split('/').length > 2);
  const expected = REVIEW ? list.length : list.filter((e) => e.approved === true).length;
  if (pages.length !== expected)
    errors.push(
      REVIEW
        ? `Review build has ${pages.length} ${what} pages; content-sources.json lists ${expected}.`
        : `Production output has ${pages.length} ${what} pages but only ${expected} are approved.`,
    );
}
if (!REVIEW && !oopEntries.some((e) => e.approved === true) && htmlFiles.includes('oop/index.html'))
  errors.push('Production output contains the overview page of the unapproved supplementary OOP module.');

// ---- Batch 3: capstone project ---------------------------------------------------------------
const capstoneEntries = manifest.entries.filter((e) => e.collection === 'projects');
{
  const expected = REVIEW ? capstoneEntries.length : capstoneEntries.filter((e) => e.approved === true).length;
  const pages = htmlFiles.filter((f) => f.startsWith('projects/'));
  if (!expected && pages.length) errors.push(`Production output contains pages of the unapproved capstone project: ${pages.join(', ')}`);
  if (REVIEW && expected && pages.length !== expected + 1)
    errors.push(`Review build has ${pages.length} capstone pages; expected ${expected + 1}.`);
}

// ---- Phase 6: study resources, glossary and Faculty Corner ----------------------------------
for (const [collection, marker, label] of [
  ['resources', /data-resource="(cheat-sheets|exam-preparation|faculty)"/, 'study resource'],
  ['glossary', /data-resource="glossary"/, 'glossary'],
  ['ebook', /data-resource="ebook"/, 'course book'],
]) {
  const pages = htmlFiles.filter((f) => marker.test(readFileSync(path.join(DIST, f), 'utf8')));
  const approved = manifest.entries.some((e) => e.collection === collection && e.approved === true);
  if (!approved && !REVIEW && pages.length) errors.push(`Production output contains unapproved ${label} pages: ${pages.join(', ')}`);
  if (REVIEW && !pages.length) errors.push(`Review build has no ${label} page.`);
}

// ---- Phase 1d: assessments and generated-asset inspection ----------------------------------
const assessmentEntries = manifest.assessments ?? [];
// quiz/index.html is the Quiz Centre; it exists only when some assessment is visible.
const quizPages = htmlFiles.filter((f) => f.startsWith('quiz/') && f !== 'quiz/index.html');
const TEXT_EXT = new Set(['.html', '.js', '.mjs', '.css', '.json', '.xml', '.txt', '.svg']);
const textFiles = files.filter((f) => TEXT_EXT.has(path.extname(f).toLowerCase()));
const contents = new Map(textFiles.map((f) => [f, readFileSync(path.join(DIST, f), 'utf8')]));
/**
 * The forms a string can take in generated output: as written, JSON/JS-escaped (quotes and
 * backslashes) and HTML-escaped (entities), so escaping cannot hide a prohibited string.
 */
function variants(n) {
  const html = n.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return [
    ...new Set([
      n,
      JSON.stringify(n).slice(1, -1),
      html,
      html.replace(/"/g, '&quot;'),
      html.replace(/"/g, '&#34;'),
      html.replace(/'/g, '&#39;'),
      n.replace(/'/g, "\\'"),
    ]),
  ];
}
/** Report every output file that contains one of the given strings (in any of its escaped forms). */
function scan(needles, what) {
  const forms = needles.filter(Boolean).map((n) => [n, variants(n)]);
  for (const [f, text] of contents)
    for (const [n, vs] of forms)
      if (vs.some((v) => text.includes(v))) {
        errors.push(`${what} found in ${f}: "${n.slice(0, 60)}"`);
        break;
      }
}
const readYaml = (p) => (existsSync(path.join(REPO_ROOT, p)) ? loadYaml(readFileSync(path.join(REPO_ROOT, p), 'utf8')) : null);
// Explanations from every local answer source, including the restricted faculty key (read here only to look for leaks).
const explanationsOf = (a) =>
  [a.answers, a.questions.replace(/[^/]+$/, '_private/mcq-answer-key.yaml')]
    .flatMap((p) => (readYaml(p)?.answers ?? []).map((x) => String(x.explanation ?? '').trim()))
    .filter((e) => e.length >= 20);
const unitOf = (a) => `unit-${a.id[1]}`;
// The raw files themselves (their header lines) must never be copied, in either build.
scan(
  [
    ...[1, 2, 3, 4, 5].flatMap((n) => [`RESTRICTED: Unit ${n} MCQ answer key`, `RESTRICTED: Unit ${n} written-question answer key`]),
    'mcq-answer-key',
    'written-answer-key',
    'SELF-ASSESSMENT PRACTICE answers (draft)',
  ],
  'Raw answer-key or practice-answer file content',
);

if (REVIEW) {
  for (const a of assessmentEntries) {
    if (!quizPages.includes(`quiz/${unitOf(a)}/index.html`)) errors.push(`Review build has no quiz page for ${a.id}.`);
  }
  for (const f of quizPages)
    if (!/data-quiz-classification/.test(contents.get(f))) errors.push(`Quiz page is missing the practice notice: ${f}`);
} else {
  // Each unit is judged separately, so approving one quiz never lets another unit's questions through.
  const approvedQuizzes = new Set(assessmentEntries.filter((a) => a.approved === true).map(unitOf));
  const strayQuizzes = quizPages.filter((f) => !approvedQuizzes.has(f.split('/')[1]));
  if (strayQuizzes.length) errors.push(`Production output contains quiz pages of an unapproved assessment: ${strayQuizzes.join(', ')}`);
  for (const a of assessmentEntries.filter((x) => x.approved !== true)) {
    const bank = readYaml(a.questions)?.questions ?? [];
    // "What does this code print?" is shared by many questions, so those are found by their code instead.
    scan(
      bank.filter((q) => !q.code).map((q) => String(q.question).trim()),
      `Unapproved practice question (${a.id})`,
    );
    scan(
      bank.filter((q) => q.code).map((q) => String(q.code).trimEnd()),
      `Code of an unapproved practice question (${a.id})`,
    );
    scan(explanationsOf(a), `Answer explanation (${a.id})`);
  }
  if (!approvedQuizzes.size)
    scan(['data-quiz-app', 'data-quiz-page', 'data-quiz-centre', 'QuizApp', 'QuizCentre'], 'Quiz component of an unapproved assessment');
  if (!labEntries.some((l) => l.approved === true))
    scan(
      [
        'capturedWith',
        'data-lab-module',
        'data-lab-honesty',
        'DOTNET_JitDisasm',
        'JourneyExplorer',
        'data-exec-lab',
        'data-exec-overview',
        'data-winforms-lab',
        'data-winforms-page',
        'data-winforms-overview',
        'data-l10-lab',
        'data-l10-overview',
        'data-heap',
      ],
      'Content or script of an unapproved lab',
    );
  // Written question banks (Batch 2): pages only for approved banks, and no question text of the others.
  const bankEntries = manifest.entries.filter((e) => e.collection === 'questions');
  const approvedBanks = new Set(bankEntries.filter((e) => e.approved === true).map((e) => /Unit-(\d)/.exec(e.path)?.[1]));
  const strayBanks = htmlFiles.filter((f) => f.startsWith('question-bank/') && !approvedBanks.has(/unit-(\d)/.exec(f)?.[1]));
  if (strayBanks.length) errors.push(`Production output contains question bank pages of an unapproved bank: ${strayBanks.join(', ')}`);
  for (const e of bankEntries.filter((x) => x.approved !== true && existsSync(path.join(REPO_ROOT, x.path)))) {
    // Plain sentences of the written questions (no markdown marks, so they survive rendering unchanged).
    const lines = readFileSync(path.join(REPO_ROOT, e.path), 'utf8')
      .split(/\r?\n/)
      .map((l) => /^\d+\. \[\d\.\d+\] \(\w+\) ([A-Za-z][A-Za-z ,?.-]{45,})$/.exec(l)?.[1])
      .filter(Boolean);
    scan(lines, `Text of an unapproved question bank (${e.path.split('/')[1]})`);
  }
  if (!approvedBanks.size) scan(['data-question-bank', 'data-unit-bank-link'], 'Component of an unapproved question bank');
  // Text of every unapproved practical and OOP module, so neither pages, scripts nor data files can carry it.
  scan(
    practicalEntries
      .filter((e) => e.approved !== true)
      .flatMap((e) => {
        const p = readYaml(e.path);
        return [p?.problem, p?.explanation].map((t) =>
          String(t ?? '')
            .trim()
            .slice(0, 80),
        );
      }),
    'Text of an unapproved practical program',
  );
  if (!capstoneEntries.some((e) => e.approved === true))
    scan(['data-capstone', 'usp_EnrollStudent @StudentId', 'class StudentRepository'], 'Content of the unapproved capstone project');
  // Sentences of unapproved study resources and glossary definitions, wherever they might be copied.
  const unapproved = (collection) =>
    manifest.entries.filter((e) => e.collection === collection && e.approved !== true && existsSync(path.join(REPO_ROOT, e.path)));
  scan(
    unapproved('resources').flatMap((e) =>
      readFileSync(path.join(REPO_ROOT, e.path), 'utf8')
        .split(/\r?\n/)
        .filter((l) => /^[A-Z][A-Za-z ,.]{50,}$/.test(l)),
    ),
    'Text of an unapproved study resource',
  );
  scan(
    unapproved('glossary').flatMap((e) => (readYaml(e.path)?.terms ?? []).map((t) => t.definition).filter((d) => d.length >= 50)),
    'Text of the unapproved glossary',
  );
  if (!practicalEntries.some((e) => e.approved === true))
    scan(['data-practicals-list', 'data-lesson-practicals', 'data-practical='], 'Component of unapproved practical programs');
  scan(
    oopEntries
      .filter((e) => e.approved !== true && existsSync(path.join(REPO_ROOT, e.path)))
      .map((e) => /^description:\s*["']?(.+?)["']?\s*$/m.exec(readFileSync(path.join(REPO_ROOT, e.path), 'utf8'))?.[1]?.slice(0, 80)),
    'Text of an unapproved supplementary OOP module',
  );
  // Per-lab markers (Phase 2b), so approving one lab never lets another lab's simulation code through.
  const LAB_MARKERS = {
    L02: ['c403-lab-l02-model', 'double wrong = total / parts', 'unchecked(big + add)'],
    L03: ['c403-lab-l03-model', 'Student draft = new Student()', 'Update(asha, bonus)'],
    L04: ['c403-lab-l04-model', 'values[j] < values[smallest]', 'batches[b].Length'],
    L05: ['c403-lab-l05-model', 'rollNumbers.Add(extra)', 'history.Push("Page " + i)'],
    L06: ['c403-lab-l06-model', 'SumOfSquares', 'BillAmount'],
    L07: ['c403-lab-l07-model', 'stopAfter', 'digitSum'],
    L08: ['c403-lab-l08-model', 'Picture clicked (', 'Let one interval pass'],
    L09: ['c403-lab-l09-model', 'A question about unsaved work needs three answers', 'A dictionary stands for the disk'],
    L10: ['c403-lab-l10-model', 'The apostrophe ends the string early', 'usp_DepartmentCount'],
  };
  for (const l of labEntries.filter((e) => e.approved !== true && LAB_MARKERS[e.id]))
    scan(LAB_MARKERS[l.id], `Content or script of unapproved lab ${l.id}`);
}

console.log(
  `Checked ${files.length} files (${htmlFiles.length} HTML pages) in ${path.basename(DIST)}/ [${REVIEW ? 'review' : 'production'} mode].`,
);
if (errors.length) {
  console.error(`\nOutput check FAILED (${errors.length}):\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log('Build output check: PASS');
