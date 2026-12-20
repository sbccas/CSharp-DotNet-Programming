import { describe, expect, it } from 'vitest';
import { categoryOf } from '../../src/lib/search';

describe('search result categories', () => {
  const base = '/CSharp-DotNet-Programming/';
  it.each([
    ['unit-5/5-4-command-object/', 'Lesson'],
    ['unit-5/', 'Unit'],
    ['labs/l10/insert/', 'Interactive lab'],
    ['practicals/p5-06-insert-a-student-record/', 'Practical program'],
    ['projects/student-management-system/', 'Project'],
    ['resources/glossary/#term-clr', 'Glossary'],
    ['resources/cheat-sheets/parameterized-queries/', 'Cheat sheet'],
    ['resources/', 'Study'],
    ['question-bank/unit-1/', 'Question bank'],
    ['about/', 'Page'],
  ])('%s is a %s', (path, expected) => expect(categoryOf(base + path, base)).toBe(expected));
});
