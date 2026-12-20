// Phase 1b: Unit 1 lecture notes, question bank and publication controls.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { load } from 'js-yaml';
import { describe, expect, it } from 'vitest';
import syllabus from '../../../1_Syllabus/syllabus.json';
import manifest from '../../content-sources.json';
import { calloutKind } from '../../src/lib/markdown/lesson-plugins.mjs';
import { recorded } from './approvals';

const ROOT = path.resolve(__dirname, '../../..');
const NOTES = path.join(ROOT, '2_Lecture_Notes', 'Unit-1');
const unit1 = syllabus.units.find((u) => u.number === 1)!.topics;
const notes = readdirSync(NOTES)
  .filter((n) => /^1\.\d{2}_.*\.md$/.test(n))
  .sort();
const fm = (file: string) => load(/^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(file, 'utf8'))![1]) as Record<string, unknown>;

describe('Unit 1 lecture notes', () => {
  it('has exactly one note per official topic, in syllabus order', () => {
    expect(notes).toHaveLength(11);
    const ids = notes.map((n) => fm(path.join(NOTES, n)).id);
    expect(ids).toEqual(unit1.map((t) => t.id));
  });

  it('uses official codes and titles and is approved only on record', () => {
    for (const n of notes) {
      const d = fm(path.join(NOTES, n));
      const t = unit1.find((x) => x.id === d.id)!;
      expect(d.code).toBe(t.code);
      expect(d.title).toBe(t.officialTitle);
      const done = recorded(`2_Lecture_Notes/Unit-1/${n}`);
      expect(done ? ['approved'] : ['draft', 'in-review']).toContain(d.status);
      expect(d.reviewedBy === null).toBe(!done);
    }
  });

  it('has the core lesson sections, a diagram and Microsoft Learn references', () => {
    for (const n of notes) {
      const text = readFileSync(path.join(NOTES, n), 'utf8');
      for (const h of ['## Learning objectives', '## Practice questions', '## Quick revision', '## References'])
        expect(text, `${n} ${h}`).toContain(h);
      expect(text, n).toMatch(/!\[[^\]]+\]\(diagrams\/d1-\d{2}-[a-z-]+\.svg "Figure 1\.\d+: /);
      expect(text, n).toContain('https://learn.microsoft.com/');
      expect(text, n).toMatch(/> \*\*Exam (tip|definition):\*\*/);
    }
  });

  it('marks every C# program for verification or shows it as a copy of a verified demo file', () => {
    for (const n of notes) {
      const text = readFileSync(path.join(NOTES, n), 'utf8');
      for (const m of text.matchAll(/^```csharp([^\n]*)$/gm)) expect(m[1], n).toMatch(/\bverify\b|\bfrom="|\(fragment\)/);
      expect(text, `${n} still has a placeholder output`).not.toMatch(/```text output[^\n]*\npending\n/);
    }
  });

  it('has an accessible SVG for every diagram', () => {
    const dir = path.join(NOTES, 'diagrams');
    const svgs = readdirSync(dir).filter((f) => f.endsWith('.svg'));
    expect(svgs).toHaveLength(11);
    for (const f of svgs) {
      const svg = readFileSync(path.join(dir, f), 'utf8');
      expect(svg, f).toMatch(/role="img"/);
      expect(svg, f).toMatch(/<title id="[^"]+">[^<]{10,}<\/title>/);
      expect(svg, f).toMatch(/<desc id="[^"]+">[^<]{40,}<\/desc>/);
      expect(svg, f).toMatch(/aria-labelledby="/);
      expect(svg, f).toContain('var(--text');
    }
  });
});

describe('publication controls for Unit 1', () => {
  it('lists every note in content-sources.json, approved only on record', () => {
    const entries = manifest.entries.filter((e) => e.collection === 'lessons' && e.path.startsWith('2_Lecture_Notes/Unit-1/'));
    expect(entries.map((e) => e.path).sort()).toEqual(notes.map((n) => `2_Lecture_Notes/Unit-1/${n}`));
    for (const e of entries) expect(e.approved, e.path).toBe(recorded(e.path));
  });
});

describe('Unit 1 question bank', () => {
  const qb = path.join(ROOT, '5_QuestionBank', 'Unit-1');
  it('keeps answers out of the tracked MCQ file and covers every topic', () => {
    const data = load(readFileSync(path.join(qb, 'mcq.yaml'), 'utf8')) as {
      containsAnswers: boolean;
      questions: Record<string, unknown>[];
    };
    expect(data.containsAnswers).toBe(false);
    for (const q of data.questions) for (const k of ['answer', 'answers', 'correct', 'explanation']) expect(q).not.toHaveProperty(k);
    const topics = new Set(data.questions.map((q) => q.topic));
    for (const t of unit1) expect(topics).toContain(t.id);
  });

  it('labels the written question bank as original practice material, not previous-year questions', () => {
    const text = readFileSync(path.join(qb, 'Unit-1_Question_Bank.md'), 'utf8');
    expect(text).toMatch(/containsAnswers: false/);
    expect(text).toMatch(/\*\*not\*\* previous-year/);
  });

  it('keeps the answer key in a git-ignored _private folder', () => {
    const ignore = readFileSync(path.join(ROOT, '.gitignore'), 'utf8');
    expect(ignore).toMatch(/^\*\*\/_private\/$/m);
    if (existsSync(path.join(qb, '_private'))) expect(manifest.entries.some((e) => e.path.includes('_private'))).toBe(false);
  });
});

describe('lesson callout labels', () => {
  it('maps note labels to callout styles', () => {
    expect(calloutKind('Exam tip: write a table')).toBe('warning');
    expect(calloutKind('Everyday analogy: a hostel')).toBe('analogy');
    expect(calloutKind('Modern .NET note: renamed')).toBe('secondary');
    expect(calloutKind('Common mistake: forgetting public')).toBe('danger');
    expect(calloutKind('Exam definition: The CLR is')).toBe('definition');
    expect(calloutKind('Just a quote')).toBeNull();
  });
});
