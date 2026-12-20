import { describe, expect, it } from 'vitest';
import { approvedPaths, assessmentVisible, loadManifest, validateManifest } from '../../scripts/lib/content-sources.mjs';
import { recorded } from './approvals';

const base = () => ({
  version: 1,
  collections: { lessons: { root: '2_Lecture_Notes', extensions: ['.md', '.mdx'] } },
  entries: [] as Record<string, unknown>[],
});
const yes = () => true;

describe('content-sources.json (repository copy)', () => {
  it('is valid and approves only what has a recorded faculty approval', () => {
    const m = loadManifest();
    expect(validateManifest(m)).toEqual([]);
    for (const e of m.entries) expect(e.approved, e.path).toBe(recorded(e.path));
  });
});

describe('validateManifest', () => {
  it('accepts a correctly approved lesson', () => {
    const m = base();
    m.entries.push({
      collection: 'lessons',
      path: '2_Lecture_Notes/Unit-1/overview.mdx',
      approved: true,
      approvedBy: 'Faculty',
      approvedOn: '2027-01-10',
    });
    expect(validateManifest(m, yes)).toEqual([]);
    expect(approvedPaths(m as never, 'lessons')).toEqual(['2_Lecture_Notes/Unit-1/overview.mdx']);
  });

  it('never loads unapproved entries', () => {
    const m = base();
    m.entries.push({ collection: 'lessons', path: '2_Lecture_Notes/Unit-1/draft.mdx', approved: false });
    expect(validateManifest(m, yes)).toEqual([]);
    expect(approvedPaths(m as never, 'lessons')).toEqual([]);
  });

  it.each([
    ['restricted folder', '2_Lecture_Notes/_private/key.md', /restricted/],
    ['answer key', '2_Lecture_Notes/Unit-1/test.answers.md', /restricted/],
    ['wrong extension', '2_Lecture_Notes/Unit-1/notes.pdf', /extension/],
    ['outside collection root', '7_Previous_Year_Papers/paper.md', /inside 2_Lecture_Notes/],
    ['path traversal', '2_Lecture_Notes/../docs/x.md', /relative POSIX/],
    ['Windows separators', '2_Lecture_Notes\\Unit-1\\a.md', /relative POSIX/],
  ])('rejects %s', (_name, p, msg) => {
    const m = base();
    m.entries.push({ collection: 'lessons', path: p, approved: true, approvedBy: 'F', approvedOn: '2027-01-01' });
    expect(validateManifest(m, yes).join(' ')).toMatch(msg);
  });

  it('requires approver and date for approved entries', () => {
    const m = base();
    m.entries.push({ collection: 'lessons', path: '2_Lecture_Notes/Unit-1/a.md', approved: true });
    expect(validateManifest(m, yes).join(' ')).toMatch(/approvedBy and approvedOn/);
  });

  it('rejects missing files and unknown collections', () => {
    const m = base();
    m.entries.push({ collection: 'lessons', path: '2_Lecture_Notes/Unit-1/missing.md', approved: false });
    m.entries.push({ collection: 'slides', path: 'x.md', approved: false });
    const errs = validateManifest(m, () => false).join(' ');
    expect(errs).toMatch(/does not exist/);
    expect(errs).toMatch(/unknown collection/);
  });
});

describe('assessments (Phase 1d)', () => {
  const a = (over: Record<string, unknown> = {}) => ({
    ...base(),
    assessments: [
      {
        id: 'U1-PRACTICE',
        questions: '5_QuestionBank/Unit-1/mcq.yaml',
        answers: '5_QuestionBank/Unit-1/practice/answers.yaml',
        approved: false,
        ...over,
      },
    ],
  });
  it('the repository lists the practice assessments of Units 1 to 5, approved only on record', () => {
    const m = loadManifest();
    expect(m.assessments!.map((x) => x.id)).toEqual([1, 2, 3, 4, 5].map((n) => `U${n}-PRACTICE`));
    for (const { id, approved } of m.assessments!) {
      expect(approved, id).toBe(recorded(id));
      expect(assessmentVisible(m, id, false)).toBe(recorded(id));
      expect(assessmentVisible(m, id, true)).toBe(true);
    }
  });
  it('accepts a valid entry and rejects answers in a restricted location', () => {
    expect(validateManifest(a(), yes)).toEqual([]);
    expect(validateManifest(a({ answers: '5_QuestionBank/Unit-1/_private/mcq-answer-key.yaml' }), yes)).toContain(
      'assessments[0] (U1-PRACTICE): answers is in a restricted location',
    );
    expect(validateManifest(a({ answers: '5_QuestionBank/Unit-1/key.answers.yaml' }), yes)).toContain(
      'assessments[0] (U1-PRACTICE): answers is in a restricted location',
    );
  });
  it('approval needs approvedBy and approvedOn; ids are checked', () => {
    expect(validateManifest(a({ approved: true }), yes)[0]).toMatch(/approvedBy and approvedOn/);
    expect(validateManifest(a({ id: 'quiz' }), yes)[0]).toMatch(/id must look like U1-PRACTICE/);
  });
});
