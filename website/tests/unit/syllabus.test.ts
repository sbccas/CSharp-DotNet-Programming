import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { REPO_ROOT } from '../../scripts/lib/content-sources.mjs';
import { recorded } from './approvals';
import { describe, expect, it } from 'vitest';
import { labs, labsForTopic } from '../../src/data/labs';
import { OFFICIAL_TOPIC_COUNTS, type Syllabus, topicCount, validateSyllabus } from '../../src/lib/syllabus-model';

const load = (): Syllabus => JSON.parse(readFileSync(new URL('../../../1_Syllabus/syllabus.json', import.meta.url), 'utf8'));

describe('syllabus.json', () => {
  const s = load();

  it('passes structural validation', () => {
    expect(validateSyllabus(s)).toEqual([]);
  });

  it('has the official topic counts 11/8/19/13/13 = 64', () => {
    expect(s.units.map((u) => u.topics.length)).toEqual([11, 8, 19, 13, 13]);
    expect(topicCount(s.units)).toBe(64);
    for (const u of s.units) expect(u.topics.length).toBe(OFFICIAL_TOPIC_COUNTS[u.number]);
  });

  it('keeps supplementary material outside the official units', () => {
    const ids = s.units.flatMap((u) => u.topics.map((t) => t.id));
    for (const sup of s.supplementary) {
      expect(sup.officialTopic).toBe(false);
      expect(ids).not.toContain(sup.id);
    }
  });

  it('marks a topic approved only when its lesson has a recorded approval; nothing is published', () => {
    const notes = path.join(REPO_ROOT, '2_Lecture_Notes');
    const approvedIds = new Set(
      [1, 2, 3, 4, 5].flatMap((n) =>
        readdirSync(path.join(notes, `Unit-${n}`))
          .filter((f) => /\.mdx?$/.test(f) && recorded(`2_Lecture_Notes/Unit-${n}/${f}`))
          .map((f) => /^id:\s*(\S+)/m.exec(readFileSync(path.join(notes, `Unit-${n}`, f), 'utf8'))![1]),
      ),
    );
    expect(s.units.map((u) => u.topics.length)).toEqual([11, 8, 19, 13, 13]);
    for (const t of s.units.flatMap((u) => u.topics)) expect(t.status, t.id).toBe(approvedIds.has(t.id) ? 'approved' : 'draft');
  });

  it('preserves official spellings', () => {
    const titles = s.units.flatMap((u) => u.topics.map((t) => t.officialTitle)).join('\n');
    expect(titles).toContain('DataAdepter');
  });
});

describe('validateSyllabus catches mistakes', () => {
  it('detects a missing topic', () => {
    const s = load();
    s.units[2].topics.pop();
    expect(validateSyllabus(s).join(' ')).toMatch(/Unit 3 has 18 topics/);
  });
  it('detects an out-of-sequence id', () => {
    const s = load();
    s.units[0].topics[1].id = 'c403-u1-t05';
    expect(validateSyllabus(s).length).toBeGreaterThan(0);
  });
  it('detects an invalid status', () => {
    const s = load();
    (s.units[0].topics[0] as { status: string }).status = 'done';
    expect(validateSyllabus(s).join(' ')).toMatch(/invalid status/);
  });
  it('rejects supplementary material marked official', () => {
    const s = load();
    (s.supplementary[0] as { officialTopic: boolean }).officialTopic = true;
    expect(validateSyllabus(s).join(' ')).toMatch(/officialTopic/);
  });
});

describe('labs', () => {
  const codes = new Set(load().units.flatMap((u) => u.topics.map((t) => t.code)));

  it('defines ten labs L01 to L10', () => {
    expect(labs.map((l) => l.id)).toEqual(['L01', 'L02', 'L03', 'L04', 'L05', 'L06', 'L07', 'L08', 'L09', 'L10']);
  });
  it('only references official topic codes in the lab unit', () => {
    for (const l of labs)
      for (const c of l.topics) {
        expect(codes.has(c)).toBe(true);
        expect(c.startsWith(`${l.unit}.`)).toBe(true);
      }
  });
  it('reports all ten labs as drafts (Phase 5)', () => {
    const drafts = ['L01', 'L02', 'L03', 'L04', 'L05', 'L06', 'L07', 'L08', 'L09', 'L10'];
    for (const id of drafts) expect(labs.find((l) => l.id === id)?.status, id).toBe('draft');
    expect(labs.filter((l) => !drafts.includes(l.id)).every((l) => l.status === 'planned')).toBe(true);
  });
  it('maps topics as documented', () => {
    expect(labsForTopic('1.7').map((l) => l.id)).toEqual(['L01']);
    expect(labsForTopic('1.8')).toEqual([]);
    expect(labsForTopic('3.16').map((l) => l.id)).toEqual(['L08']);
    expect(labsForTopic('4.5').map((l) => l.id)).toEqual(['L09']);
    expect(labsForTopic('5.11').map((l) => l.id)).toEqual(['L10']);
    expect(labsForTopic('5.8')).toEqual([]);
  });
});
