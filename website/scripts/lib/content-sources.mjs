// Shared by src/content.config.ts and scripts/check-content-sources.mjs.
// Decides which academic files may enter the website build.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const WEBSITE_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const REPO_ROOT = path.resolve(WEBSITE_DIR, '..');
export const MANIFEST_PATH = path.join(WEBSITE_DIR, 'content-sources.json');

/** Path segments that must never be published, whatever the manifest says. */
export const FORBIDDEN_SEGMENTS = ['_private', 'answer-keys', 'student-data', 'local-reports', 'third-party'];
export const FORBIDDEN_PATTERNS = [/\.answers\./i];

export function loadManifest(file = MANIFEST_PATH) {
  return JSON.parse(readFileSync(file, 'utf8'));
}

/**
 * Validate a manifest object. Returns a list of problems; empty means valid.
 * `exists` is injectable for tests.
 */
export function validateManifest(m, exists = (p) => existsSync(path.join(REPO_ROOT, p))) {
  const errors = [];
  if (m?.version !== 1) errors.push('version must be 1');
  const cols = m?.collections ?? {};
  if (!Array.isArray(m?.entries)) errors.push('entries must be an array');
  const seen = new Set();
  for (const [i, e] of (m?.entries ?? []).entries()) {
    const where = `entries[${i}] (${e?.path ?? 'no path'})`;
    const col = cols[e?.collection];
    if (!col) {
      errors.push(`${where}: unknown collection "${e?.collection}"`);
      continue;
    }
    if (typeof e.path !== 'string' || e.path.includes('\\') || e.path.startsWith('/') || e.path.split('/').includes('..')) {
      errors.push(`${where}: path must be a relative POSIX path inside the repository`);
      continue;
    }
    if (!e.path.startsWith(`${col.root}/`)) errors.push(`${where}: must be inside ${col.root}/`);
    if (!col.extensions.includes(path.extname(e.path).toLowerCase()))
      errors.push(`${where}: extension must be one of ${col.extensions.join(', ')}`);
    const segs = e.path.toLowerCase().split('/');
    if (FORBIDDEN_SEGMENTS.some((s) => segs.includes(s)) || FORBIDDEN_PATTERNS.some((r) => r.test(e.path)))
      errors.push(`${where}: path is in a restricted location`);
    if (typeof e.approved !== 'boolean') errors.push(`${where}: approved must be true or false`);
    if (e.approved === true && (!e.approvedBy || !/^\d{4}-\d{2}-\d{2}$/.test(e.approvedOn ?? '')))
      errors.push(`${where}: approved entries need approvedBy and approvedOn (YYYY-MM-DD)`);
    if (seen.has(e.path)) errors.push(`${where}: duplicate path`);
    seen.add(e.path);
    if (!exists(e.path)) errors.push(`${where}: file does not exist`);
  }
  // Interactive labs (publication control for src/routes/labs/, injected by astro.config.mjs). Optional list.
  if (m?.labs !== undefined) {
    if (!Array.isArray(m.labs)) errors.push('labs must be an array');
    const ids = new Set();
    for (const [i, l] of (Array.isArray(m.labs) ? m.labs : []).entries()) {
      const where = `labs[${i}] (${l?.id ?? 'no id'})`;
      if (typeof l?.id !== 'string' || !/^L\d{2}$/.test(l.id)) errors.push(`${where}: id must look like L01`);
      if (typeof l?.approved !== 'boolean') errors.push(`${where}: approved must be true or false`);
      if (l?.approved === true && (!l.approvedBy || !/^\d{4}-\d{2}-\d{2}$/.test(l.approvedOn ?? '')))
        errors.push(`${where}: approved labs need approvedBy and approvedOn (YYYY-MM-DD)`);
      if (ids.has(l?.id)) errors.push(`${where}: duplicate lab id`);
      ids.add(l?.id);
    }
  }
  // Self-assessment practice quizzes (publication control for src/routes/quiz/, injected by astro.config.mjs). Optional list.
  // The answers file is a separate practice dataset: it may never point into a restricted
  // location (such as the faculty answer key under _private/), and it may be absent.
  if (m?.assessments !== undefined) {
    if (!Array.isArray(m.assessments)) errors.push('assessments must be an array');
    const ids = new Set();
    for (const [i, a] of (Array.isArray(m.assessments) ? m.assessments : []).entries()) {
      const where = `assessments[${i}] (${a?.id ?? 'no id'})`;
      if (typeof a?.id !== 'string' || !/^U[1-5]-PRACTICE$/.test(a.id)) errors.push(`${where}: id must look like U1-PRACTICE`);
      if (typeof a?.questions !== 'string' || !a.questions.startsWith('5_QuestionBank/') || !a.questions.endsWith('.yaml'))
        errors.push(`${where}: questions must be a .yaml file inside 5_QuestionBank/`);
      else if (!exists(a.questions)) errors.push(`${where}: questions file does not exist`);
      if (typeof a?.answers !== 'string' || !a.answers.startsWith('5_QuestionBank/') || !a.answers.endsWith('.yaml'))
        errors.push(`${where}: answers must be a .yaml file inside 5_QuestionBank/`);
      for (const key of ['questions', 'answers']) {
        const p = typeof a?.[key] === 'string' ? a[key] : '';
        const segs = p.toLowerCase().split('/');
        if (FORBIDDEN_SEGMENTS.some((s) => segs.includes(s)) || FORBIDDEN_PATTERNS.some((r) => r.test(p)))
          errors.push(`${where}: ${key} is in a restricted location`);
      }
      if (typeof a?.approved !== 'boolean') errors.push(`${where}: approved must be true or false`);
      if (a?.approved === true && (!a.approvedBy || !/^\d{4}-\d{2}-\d{2}$/.test(a.approvedOn ?? '')))
        errors.push(`${where}: approved assessments need approvedBy and approvedOn (YYYY-MM-DD)`);
      if (ids.has(a?.id)) errors.push(`${where}: duplicate assessment id`);
      ids.add(a?.id);
    }
  }
  return errors;
}

/**
 * Whether a practice assessment's pages may be built. Same rule as labs: production only
 * when approved; the local review build for every listed assessment.
 */
export function assessmentVisible(m, id, review) {
  const entry = (m.assessments ?? []).find((a) => a.id === id);
  if (!entry) return false;
  return review ? true : entry.approved === true;
}

/**
 * Whether a lab's pages may be built. Production: only labs approved in the
 * manifest. Local review build: every lab listed in the manifest. A lab that is
 * not listed is never built.
 */
export function labVisible(m, id, review) {
  const entry = (m.labs ?? []).find((l) => l.id === id);
  if (!entry) return false;
  return review ? true : entry.approved === true;
}

/** Whether any entry of a collection is part of this build (its detail pages are injected only then). */
export function collectionVisible(m, collection, review) {
  return (review ? reviewPaths(m, collection) : approvedPaths(m, collection)).length > 0;
}

/** Repository-relative paths approved for a collection. */
export function approvedPaths(m, collection) {
  return (m.entries ?? []).filter((e) => e.collection === collection && e.approved === true).map((e) => e.path);
}

/**
 * Paths loaded by the local review build: every listed entry, approved or not.
 * Files that are not listed in the manifest are never loaded in any mode.
 */
export function reviewPaths(m, collection) {
  return (m.entries ?? []).filter((e) => e.collection === collection).map((e) => e.path);
}
