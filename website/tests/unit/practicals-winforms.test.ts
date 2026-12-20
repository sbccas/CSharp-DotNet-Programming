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
  unit: number;
  topics: string[];
  difficulty: string;
  projectType: string;
  requirements: string[];
  sourceFiles: string[];
  harness: string;
  picture: string;
  runs: { expectedOutputFile: string }[];
  status: string;
}
const BASE = path.join(REPO_ROOT, '3_Projects_Presentations', 'Practical_Programs');
const collection = (name: string) =>
  readdirSync(path.join(BASE, name))
    .filter((d) => /^(P\d|MP\.)/.test(d))
    .map((folder) => {
      const dir = path.join(BASE, name, folder);
      return { folder, dir, name, meta: load(readFileSync(path.join(dir, 'practical.yaml'), 'utf8')) as Practical };
    });
const unit3 = collection('Unit-3');
const unit4 = collection('Unit-4');
const minis = collection('Mini_Projects');
const unit5 = collection('Unit-5');
const all = [...unit3, ...unit4, ...unit5, ...minis];

describe('Windows Forms practical collections', () => {
  it('has the planned sizes, numbered without gaps', () => {
    expect(unit3.length).toBeGreaterThanOrEqual(30);
    expect(unit3.length).toBeLessThanOrEqual(35);
    expect(unit4.length).toBeGreaterThanOrEqual(25);
    expect(unit4.length).toBeLessThanOrEqual(30);
    expect(unit5.length).toBeGreaterThanOrEqual(25);
    expect(unit5.length).toBeLessThanOrEqual(35);
    expect(minis.map((p) => p.meta.id)).toEqual(['mp-01', 'mp-02', 'mp-03']);
    for (const [unit, list] of [
      [3, unit3],
      [4, unit4],
      [5, unit5],
    ] as const)
      expect(list.map((p) => p.meta.id)).toEqual(list.map((_, i) => `p${unit}-${String(i + 1).padStart(2, '0')}`));
    expect(new Set(all.map((p) => p.meta.title)).size).toBe(all.length);
  });
  it.each([3, 4, 5])('uses every official Unit %i topic in at least one program', (unit) => {
    const used = new Set(all.flatMap((p) => p.meta.topics));
    for (const t of getUnit(unit)!.topics) expect(used.has(t.id), t.code).toBe(true);
  });
  it('is listed in the manifest and approved only on record', () => {
    const listed = loadManifest().entries.filter((e) => e.collection === 'practicals' && !e.path.includes('/Unit-2/'));
    for (const p of all) {
      const entry = listed.find((e) => e.path.includes(`/${p.name}/${p.folder}/`));
      expect(entry?.approved, p.folder).toBe(recorded(entry!.path));
      expect(p.meta.status, p.folder).toBe(statusFor(entry!.path));
    }
  });
  it.each(all)('$folder has requirements, controls, a screenshot and recorded output', ({ dir, meta }) => {
    expect(meta.projectType).toBe('winforms');
    expect(meta.requirements.length).toBeGreaterThanOrEqual(2);
    for (const f of [...meta.sourceFiles, meta.harness, meta.picture, 'controls.txt']) expect(existsSync(path.join(dir, f)), f).toBe(true);
    for (const run of meta.runs) expect(readFileSync(path.join(dir, run.expectedOutputFile), 'utf8').trim()).not.toBe('');
  });
});

describe('Windows Forms execution evidence', () => {
  const database = readFileSync(path.join(REPO_ROOT, 'docs', 'verification', 'database-net8.md'), 'utf8');
  it('records every Unit 5 program as run on a real database, with no failure or pending check', () => {
    expect(database).toMatch(/compatibility/i);
    for (const p of unit5) expect(database).toContain(p.folder);
    expect(database).not.toMatch(/\| (FAIL|PENDING) \|/i);
  });
  const report = readFileSync(path.join(REPO_ROOT, 'docs', 'verification', 'winforms-net8.md'), 'utf8');
  it('is labelled as a .NET 8 compatibility run, lists every program and has no failure', () => {
    expect(report).toMatch(/compatibility/i);
    for (const p of all.filter((q) => q.name !== 'Unit-5')) expect(report).toContain(p.folder);
    expect(report).not.toMatch(/\| FAIL \|/i);
  });
});
