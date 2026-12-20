/** Names the kind of page behind a search result, from its address alone. */
const CATEGORIES: [RegExp, string][] = [
  [/^unit-\d\/[^/]+\/?$/, 'Lesson'],
  [/^unit-\d\/?$/, 'Unit'],
  [/^labs\//, 'Interactive lab'],
  [/^practicals\//, 'Practical program'],
  [/^projects\//, 'Project'],
  [/^oop\//, 'Supplementary'],
  [/^resources\/glossary\/?/, 'Glossary'],
  [/^resources\/cheat-sheets\//, 'Cheat sheet'],
  [/^resources\/exam-preparation\//, 'Revision'],
  [/^resources\/faculty\//, 'Teaching resource'],
  [/^resources\//, 'Study'],
  [/^question-bank\//, 'Question bank'],
  [/^quiz\//, 'Practice quiz'],
];

export function categoryOf(url: string, base = '/'): string {
  const path = url.split(/[?#]/)[0]!;
  const relative = path.startsWith(base) ? path.slice(base.length) : path.replace(/^\//, '');
  return CATEGORIES.find(([pattern]) => pattern.test(relative))?.[1] ?? 'Page';
}
