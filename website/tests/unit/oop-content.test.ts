import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadManifest, REPO_ROOT } from '../../scripts/lib/content-sources.mjs';
import { noteLinkHref } from '../../src/lib/markdown/lesson-plugins.mjs';
import { allTopics, supplementary } from '../../src/lib/syllabus';
import { recorded, statusFor } from './approvals';

const DIR = path.join(REPO_ROOT, '2_Lecture_Notes', 'Supplementary_OOP');
const files = readdirSync(DIR)
  .filter((f) => /^S\d_/.test(f))
  .sort();
const read = (f: string) => readFileSync(path.join(DIR, f), 'utf8').replace(/\r\n/g, '\n');
const all = files.map(read).join('\n');

describe('supplementary OOP module', () => {
  it('has nine listed modules, approved only on record', () => {
    expect(files.map((f) => f.split('_')[0])).toEqual(['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'S9']);
    const entries = loadManifest().entries.filter((e) => e.collection === 'supplementary');
    expect(entries.map((e) => path.basename(e.path))).toEqual(files);
    for (const e of entries) {
      expect(e.approved, e.path).toBe(recorded(e.path));
      expect(read(path.basename(e.path))).toMatch(new RegExp(`^status: ${statusFor(e.path)}$`, 'm'));
    }
  });
  it('is never an official topic: 64 topics, separate ids, marked in syllabus.json and in every note', () => {
    expect(allTopics()).toHaveLength(64);
    expect(allTopics().some((t) => /supp|oop/.test(t.id))).toBe(false);
    expect(supplementary.find((s) => s.id === 'c403-supp-oop')).toMatchObject({ officialTopic: false, status: 'draft' });
    for (const f of files) expect(read(f)).toContain('Not an official syllabus topic');
  });
  it.each([
    'constructor',
    'private',
    'protected',
    'internal',
    'Encapsulation',
    'static',
    'Inheritance',
    'overloading',
    'override',
    'Polymorphism',
    'abstract class',
    'interface',
    'Composition',
    'catch',
    'finally',
  ])('covers %s', (word) => expect(all).toContain(word));
  it.each(files)('%s has a diagram, a program with output, exercises and the relevance to later units', (f) => {
    const t = read(f);
    for (const h of [
      'Learning objectives',
      'Why this matters in Units 3 to 5',
      'Common mistakes',
      'Exercises',
      'Quick revision',
      'References',
    ])
      expect(t).toContain(`\n## ${h}\n`);
    expect(t).toMatch(/Windows Forms|\bform\b/);
    const diagrams = [...t.matchAll(/!\[([^\]]+)\]\((diagrams\/[^ )]+\.svg)/g)];
    expect(diagrams.length).toBeGreaterThan(0);
    for (const d of diagrams) {
      expect(existsSync(path.join(DIR, d[2]))).toBe(true);
      expect(read(d[2])).toMatch(/<title [^>]*>.+<\/title>\n<desc [^>]*>.+<\/desc>/);
    }
    const programs = t.match(/^```csharp title="Program\.cs" verify$/gm) ?? [];
    const outputs = [...t.matchAll(/^```text output\n([\s\S]*?)^```$/gm)];
    expect(programs.length).toBeGreaterThan(0);
    expect(outputs).toHaveLength(programs.length);
    for (const o of outputs) expect(o[1].trim()).not.toBe('');
  });
  it('links between modules and lessons follow the publication control', () => {
    const from = path.join(DIR, files[0]);
    expect(noteLinkHref('S2_Properties_and_Encapsulation.md', from, true)).toBe(
      '/CSharp-DotNet-Programming/oop/s2-properties-and-encapsulation/',
    );
    expect(noteLinkHref('../Unit-2/2.02_Variables.md', from, true)).toBe('/CSharp-DotNet-Programming/unit-2/2-2-variables/');
    const target = recorded('2_Lecture_Notes/Supplementary_OOP/S2_Properties_and_Encapsulation.md');
    expect(noteLinkHref('S2_Properties_and_Encapsulation.md', from, false) === null).toBe(!target);
  });
});

describe('real execution evidence', () => {
  it('every program of the module passed the .NET 8 compatibility run', () => {
    const rows = readFileSync(path.join(REPO_ROOT, 'docs', 'verification', 'code-examples-net8.md'), 'utf8')
      .split('\n')
      .filter((l) => l.includes('Supplementary_OOP/'));
    expect(rows).toHaveLength(files.reduce((n, f) => n + (read(f).match(/^```csharp title="Program\.cs" verify$/gm)?.length ?? 0), 0));
    for (const r of rows) expect(r).toContain('| PASS |');
  });
});
