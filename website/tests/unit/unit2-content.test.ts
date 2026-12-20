// Phase 2a: Unit 2 lecture notes, diagrams, publication controls and links between notes.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { load } from 'js-yaml';
import { describe, expect, it } from 'vitest';
import syllabus from '../../../1_Syllabus/syllabus.json';
import manifest from '../../content-sources.json';
import { noteLinkHref } from '../../src/lib/markdown/lesson-plugins.mjs';
import { recorded } from './approvals';

const ROOT = path.resolve(__dirname, '../../..');
const NOTES = path.join(ROOT, '2_Lecture_Notes', 'Unit-2');
const unit2 = syllabus.units.find((u) => u.number === 2)!.topics;
const notes = readdirSync(NOTES)
  .filter((n) => /^2\.\d{2}_.*\.md$/.test(n))
  .sort();
const read = (n: string) => readFileSync(path.join(NOTES, n), 'utf8');
const fm = (n: string) => load(/^---\r?\n([\s\S]*?)\r?\n---/.exec(read(n))![1]) as Record<string, unknown>;

describe('Unit 2 lecture notes', () => {
  it('has one note per official topic, in syllabus order, with the official titles', () => {
    expect(notes).toHaveLength(8);
    expect(notes.map((n) => fm(n).id)).toEqual(unit2.map((t) => t.id));
    expect(notes.map((n) => fm(n).title)).toEqual(unit2.map((t) => t.officialTitle));
  });

  it('is reviewed only on record, and does not claim .NET 10 verification', () => {
    for (const n of notes) {
      const done = recorded(`2_Lecture_Notes/Unit-2/${n}`);
      expect(fm(n)).toMatchObject({ status: done ? 'approved' : 'draft', codeVerification: 'verified-compat' });
      expect(fm(n).reviewedBy === null).toBe(!done);
    }
  });

  it('follows the standard lesson structure', () => {
    const sections = [
      'Learning objectives',
      'Prerequisites',
      'Introduction',
      'Practical application',
      'Best practices',
      'Exam tips',
      'Practice questions',
      'Quick revision',
      'Related lessons',
      'References',
    ];
    for (const n of notes) {
      const text = read(n);
      for (const h of sections) expect(text, `${n}: ${h}`).toContain(`\n## ${h}\n`);
      expect(text, n).toMatch(/Common mistakes?|Misconception/);
      expect(text, n).toMatch(/!\[[^\]]+\]\(diagrams\/d2-\d{2}-[a-z-]+\.svg "Figure 2\.\d+[ab]?: /);
      expect(text, n).toContain('https://learn.microsoft.com/');
      expect(text, n).toMatch(/```text output/);
      expect(text, n).not.toMatch(/```text output[^\n]*\npending\n/);
      for (const m of text.matchAll(/^```csharp([^\n]*)$/gm)) expect(m[1], n).toMatch(/\bverify\b|\bfrom="|\(fragment\)/);
    }
  });

  it('has accessible, theme-aware SVG diagrams that are all used', () => {
    const dir = path.join(NOTES, 'diagrams');
    const svgs = readdirSync(dir).filter((f) => f.endsWith('.svg'));
    expect(svgs).toHaveLength(10);
    const all = notes.map(read).join('\n');
    for (const f of svgs) {
      const svg = readFileSync(path.join(dir, f), 'utf8');
      expect(svg, f).toMatch(/role="img"/);
      expect(svg, f).toMatch(/<title id="[^"]+">[^<]{10,}<\/title>/);
      expect(svg, f).toMatch(/<desc id="[^"]+">[^<]{40,}<\/desc>/);
      expect(svg, f).toContain('var(--text');
      expect(svg, f).not.toMatch(/href="https?:|<image/);
      expect(all, f).toContain(`diagrams/${f}`);
    }
  });
});

describe('publication controls for Unit 2', () => {
  it('lists every note in content-sources.json, approved only on record', () => {
    const entries = manifest.entries.filter((e) => e.path.startsWith('2_Lecture_Notes/Unit-2/'));
    expect(entries.map((e) => e.path).sort()).toEqual(notes.map((n) => `2_Lecture_Notes/Unit-2/${n}`));
    for (const e of entries) expect(e.approved, e.path).toBe(recorded(e.path));
  });
});

describe('links between lecture notes', () => {
  const from = path.join(NOTES, '2.01_Data_Type.md');
  const base = '/CSharp-DotNet-Programming';

  it('every note link points to an existing note', () => {
    for (const n of notes)
      for (const m of read(n).matchAll(/\]\(((?:\.\.\/Unit-\d\/)?\d\.\d{2}_\w+\.md)\)/g))
        expect(existsSync(path.join(NOTES, m[1])), `${n}: ${m[1]}`).toBe(true);
  });

  it('become lesson URLs in the review build', () => {
    expect(noteLinkHref('2.02_Variables.md', from, true)).toBe(`${base}/unit-2/2-2-variables/`);
    expect(noteLinkHref('../Unit-1/1.04_Common_Type_System.md', from, true)).toBe(`${base}/unit-1/1-4-common-type-system/`);
  });

  it('are links in production only once the target is approved; other URLs are left alone', () => {
    const target = recorded('2_Lecture_Notes/Unit-2/2.02_Variables.md');
    expect(noteLinkHref('2.02_Variables.md', from, false)).toBe(target ? `${base}/unit-2/2-2-variables/` : null);
    expect(noteLinkHref('https://learn.microsoft.com/', from, false)).toBeUndefined();
  });
});
