import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { load } from 'js-yaml';
import { describe, expect, it } from 'vitest';
import { loadManifest, REPO_ROOT } from '../../scripts/lib/content-sources.mjs';
import { getUnit } from '../../src/lib/syllabus';
import { recorded, statusFor } from './approvals';

interface Practical {
  id: string;
  number: string;
  title: string;
  topics: string[];
  difficulty: string;
  projectType: string;
  objectives: string[];
  approach: string[];
  commonMistakes: string[];
  variations: string[];
  sourceFiles: string[];
  runs: { input?: string; expectedOutputFile: string }[];
  status: string;
}
const ROOT = path.join(REPO_ROOT, '3_Projects_Presentations', 'Practical_Programs', 'Unit-2');
const folders = readdirSync(ROOT).filter((d) => /^P2\./.test(d));
const practicals = folders.map((f) => ({
  folder: f,
  meta: load(readFileSync(path.join(ROOT, f, 'practical.yaml'), 'utf8')) as Practical,
}));
const read = (folder: string, f: string) => readFileSync(path.join(ROOT, folder, f), 'utf8').replace(/\r\n/g, '\n');

describe('Unit 2 practical collection', () => {
  it('has 35 to 50 distinct programs numbered without gaps', () => {
    expect(practicals.length).toBeGreaterThanOrEqual(35);
    expect(practicals.length).toBeLessThanOrEqual(50);
    expect(practicals.map((p) => p.meta.id)).toEqual(practicals.map((_, i) => `p2-${String(i + 1).padStart(2, '0')}`));
    expect(new Set(practicals.map((p) => p.meta.title)).size).toBe(practicals.length);
  });
  it('covers all eight official Unit 2 topics as the main topic of at least two programs', () => {
    for (const t of getUnit(2)!.topics)
      expect(practicals.filter((p) => p.meta.topics[0] === t.id).length, t.code).toBeGreaterThanOrEqual(2);
  });
  it('uses all difficulty levels and both project types', () => {
    expect(new Set(practicals.map((p) => p.meta.difficulty))).toEqual(new Set(['beginner', 'intermediate', 'advanced']));
    expect(practicals.filter((p) => p.meta.projectType === 'winforms')).toHaveLength(3);
  });
  it('lists every program in the manifest, approved only on record', () => {
    const entries = loadManifest().entries.filter((e) => e.collection === 'practicals' && e.path.includes('/Unit-2/'));
    expect(entries).toHaveLength(practicals.length);
    for (const e of entries) expect(e.approved, e.path).toBe(recorded(e.path));
    for (const p of practicals) {
      const entry = entries.find((e) => e.path.includes(`/${p.folder}/`))!;
      expect(p.meta.status, p.folder).toBe(statusFor(entry.path));
    }
  });
  it.each(practicals)('$folder is complete', ({ folder, meta }) => {
    for (const list of [meta.objectives, meta.approach, meta.commonMistakes, meta.variations]) {
      expect(list.length).toBeGreaterThanOrEqual(2);
      for (const s of list) expect(s.trim().length).toBeGreaterThan(8);
    }
    for (const f of meta.sourceFiles) expect(existsSync(path.join(ROOT, folder, f)), f).toBe(true);
    const source = meta.sourceFiles.map((f) => read(folder, f)).join('\n');
    for (const run of meta.runs) {
      const output = read(folder, run.expectedOutputFile);
      expect(output.trim()).not.toBe('');
      // The stored output shows every typed line, as in a console window.
      for (const line of (run.input ?? '').split('\n').filter(Boolean)) expect(output).toContain(line);
    }
    if (/ReadLine/.test(source)) expect(meta.runs.every((r) => r.input !== undefined)).toBe(true);
  });
});

describe('real execution evidence', () => {
  const report = readFileSync(path.join(REPO_ROOT, 'docs', 'verification', 'practicals-net8.md'), 'utf8');
  it('is labelled as a .NET 8 compatibility run, lists every program and has no failure', () => {
    expect(report).toContain('compatibility run, not verification against the .NET 10 reference baseline');
    for (const p of practicals) expect(report).toContain(`| ${p.meta.number} ${p.meta.title} |`);
    expect(report).not.toMatch(/\| FAIL \|/);
  });
});
