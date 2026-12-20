// Repository publication guard (Control 1 in docs/LICENSING.md).
// Checks every file tracked by Git (git ls-files) for material that must never enter a public repository:
// restricted folders, answer keys, practice answers awaiting approval, PDFs and Office files outside approved
// folders, sync metadata, build output, large files, and text that looks like a secret, an e-mail address or a
// local Windows/home path.
//   node scripts/check-tracked-files.mjs           exit 1 on any finding
// Outside a Git working copy (for example a copied folder) it reports SKIPPED and exits 0; the CI job and the
// pre-publication checklist run it inside a clone.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { REPO_ROOT } from './lib/content-sources.mjs';

/**
 * The only answer files that may ever be tracked: the self-assessment practice datasets of assessments with a
 * recorded faculty approval, once the owner has decided to publish practice answers (docs/release/approvals.json).
 * Restricted faculty keys are never covered.
 */
export function publishableAnswers(record) {
  if (record?.practiceAnswers !== true) return new Set();
  return new Set(
    record.approvals
      .map((a) => /^U([1-5])-PRACTICE$/.exec(a.item)?.[1])
      .filter(Boolean)
      .map((n) => `5_QuestionBank/Unit-${n}/practice/mcq-practice-answers.yaml`),
  );
}
const RECORD = path.join(REPO_ROOT, 'docs', 'release', 'approvals.json');
const PUBLISHABLE = publishableAnswers(existsSync(RECORD) ? JSON.parse(readFileSync(RECORD, 'utf8')) : null);
const ANSWER_RULES = [
  'practice answers awaiting approval (P-18)',
  'practice-answer data awaiting approval (P-18)',
  'answer data for the real question bank',
];

const MAX_BYTES = 2 * 1024 * 1024;

/** Path rules: [regular expression, reason]. Paths use forward slashes, relative to the repository root. */
export const PATH_RULES = [
  [/(^|\/)_private\//, 'restricted folder (_private)'],
  [/(^|\/)answer-keys\//, 'answer-key folder'],
  [/\.answers\./, 'answers file'],
  [/(^|\/)practice\/[^/]*answers[^/]*$/i, 'practice answers awaiting approval (P-18)'],
  [/\.pdf$/i, 'PDF (syllabus and paper PDFs stay outside Git until redistribution is authorised)'],
  [/(^|\/)(desktop\.ini|thumbs\.db|\.ds_store)$/i, 'operating-system or sync metadata'],
  [/(^|\/)(node_modules|dist|dist-review|bin|obj|test-results|playwright-report|\.astro)\//, 'build or dependency output'],
  [/(^|\/)\.env(\.|$)/, 'environment file'],
  [/(^|\/)student-data\//, 'student data'],
  [/(^|\/)local-reports\//, 'local report'],
  [/^6_eBooks_ExtraResources\/third-party\//, 'third-party material'],
  [/\.(mdf|ldf|bak|sqlite|db)$/i, 'database file'],
  [/\.(pfx|p12|pem|key|snk)$/i, 'key or certificate file'],
];
const OFFICE = /\.(docx?|pptx?|xlsx?)$/i;
const OFFICE_ALLOWED = /^3_Projects_Presentations\/Slides\//;

const TEXT_EXT =
  /\.(md|mdx|txt|json|ya?ml|js|mjs|cjs|ts|tsx|astro|css|html|svg|cs|csproj|slnx|sln|xml|config|gitignore|gitattributes|nvmrc|npmrc|editorconfig)$|(^|\/)[^.]+$/i;

/** Content rules for text files: [regular expression, reason]. */
export const CONTENT_RULES = [
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'private key'],
  [/\bAKIA[0-9A-Z]{16}\b/, 'AWS access key'],
  [/\b(gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})\b/, 'GitHub token'],
  [/\bsk-[A-Za-z0-9_-]{32,}\b/, 'API secret key'],
  [/(?:password|pwd)\s*=\s*[A-Za-z0-9!@#$%^&*_+.-]{3,}/i, 'connection string with a password'],
  [/\b[A-Za-z]:\\(?!Program Files)[^\s\\"'`]+\\/, 'local Windows path'],
  [/\/(?:home|Users)\/[a-z][a-z0-9_-]*\/(?!\.\.\.)/, 'local home path'],
  [/\bMy Drive\b/, 'Google Drive path'],
  [/^classification:\s*self-assessment-practice\s*$/m, 'practice-answer data awaiting approval (P-18)'],
  [/^#\s*RESTRICTED:.*answer key/im, 'restricted faculty answer key'],
  [/^answers:\s*\n-\s*id:\s*u\d-q\d{3}\s*\n\s+answer:/m, 'answer data for the real question bank'],
  [/[A-Za-z0-9._%+-]+@(?!example\.(?:com|org)\b)[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}\b/, 'e-mail address'],
];

/** Files that may legitimately mention a pattern (documentation of the rules themselves). */
const CONTENT_EXEMPT = new Set([
  'website/scripts/check-tracked-files.mjs',
  'website/scripts/check-dist.mjs',
  'website/scripts/test-publication-safeguards.mjs',
  'website/tests/unit/tracked-files.test.ts',
]);

export function checkPath(p, publishable = PUBLISHABLE) {
  const found = PATH_RULES.filter(([rx]) => rx.test(p))
    .map(([, why]) => why)
    .filter((why) => !(publishable.has(p) && ANSWER_RULES.includes(why)));
  if (OFFICE.test(p) && !OFFICE_ALLOWED.test(p)) found.push('Office file outside 3_Projects_Presentations/Slides/');
  return found;
}

export function checkText(p, text, publishable = PUBLISHABLE) {
  if (CONTENT_EXEMPT.has(p)) return [];
  // Third-party licence texts must stay verbatim, and some name their authors' e-mail addresses.
  const licenceText = /^website\/licences\/(texts|vendor)\/[^/]+\.txt$/.test(p);
  return CONTENT_RULES.filter(
    ([rx, why]) => !(licenceText && why === 'e-mail address') && !(publishable.has(p) && ANSWER_RULES.includes(why)) && rx.test(text),
  ).map(([, why]) => why);
}

function main() {
  let listing;
  try {
    listing = execFileSync('git', ['-C', REPO_ROOT, 'ls-files', '-z'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {
    console.log('Tracked-file check: SKIPPED (not a Git working copy; run it inside a clone).');
    return 0;
  }
  const files = listing.split('\0').filter(Boolean);
  const problems = [];
  for (const f of files) {
    for (const why of checkPath(f)) problems.push(`${f}: ${why}`);
    const abs = path.join(REPO_ROOT, f);
    let size;
    try {
      size = statSync(abs).size;
    } catch {
      continue; // deleted in the working tree but still in the index
    }
    if (size > MAX_BYTES) problems.push(`${f}: larger than ${MAX_BYTES / 1024 / 1024} MB`);
    if (TEXT_EXT.test(f) && size <= MAX_BYTES) {
      for (const why of checkText(f, readFileSync(abs, 'utf8'))) problems.push(`${f}: ${why}`);
    }
  }
  if (problems.length) {
    console.error(`Tracked-file check: FAIL (${problems.length} finding(s))`);
    for (const p of problems) console.error(`  ${p}`);
    return 1;
  }
  console.log(`Tracked-file check: PASS (${files.length} tracked files)`);
  return 0;
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('check-tracked-files.mjs')) {
  process.exit(main());
}
