import { describe, expect, it } from 'vitest';
import { checkPath, checkText, publishableAnswers } from '../../scripts/check-tracked-files.mjs';

describe('repository publication guard (tracked files)', () => {
  it('rejects restricted paths', () => {
    for (const p of [
      '5_QuestionBank/Unit-1/_private/mcq-answer-key.yaml',
      '5_QuestionBank/Unit-1/practice/mcq-practice-answers.yaml',
      'docs/_private/LOCAL_ENVIRONMENT.md',
      '1_Syllabus/Syllabus 403 CSharp Dot NET.pdf',
      '7_Previous_Year_Papers/BCA Old Papers QR.pdf',
      '2_Lecture_Notes/Unit-1/desktop.ini',
      'website/dist/index.html',
      'website/node_modules/x/index.js',
      'unit1.answers.yaml',
      '.env.local',
      '4_Assignments/Unit-1/sheet.docx',
      'data/College.mdf',
    ])
      expect(checkPath(p, new Set()), p).not.toEqual([]);
  });
  it('accepts practice answers only for approved assessments after the publication decision', () => {
    const file = '5_QuestionBank/Unit-1/practice/mcq-practice-answers.yaml';
    const data = 'classification: self-assessment-practice\nanswers:\n  - id: u1-q001\n    answer: [1]\n';
    const approvals = [{ item: 'U1-PRACTICE' }];
    for (const record of [null, { approvals }, { practiceAnswers: true, approvals: [] }]) {
      expect(checkPath(file, publishableAnswers(record))).not.toEqual([]);
      expect(checkText(file, data, publishableAnswers(record))).not.toEqual([]);
    }
    const allowed = publishableAnswers({ practiceAnswers: true, approvals });
    expect(checkPath(file, allowed)).toEqual([]);
    expect(checkText(file, data, allowed)).toEqual([]);
    expect(checkPath('5_QuestionBank/Unit-2/practice/mcq-practice-answers.yaml', allowed)).not.toEqual([]);
    expect(checkPath('5_QuestionBank/Unit-1/_private/mcq-answer-key.yaml', allowed)).not.toEqual([]);
  });
  it('accepts ordinary project files', () => {
    for (const p of [
      '5_QuestionBank/Unit-1/mcq.yaml',
      '2_Lecture_Notes/Unit-1/1.01_Overview_of_NET_Core.md',
      'website/src/pages/index.astro',
      '3_Projects_Presentations/Slides/Unit-1.pptx',
      'website/tests/fixtures/quiz/synthetic-answers.yaml',
    ])
      expect(checkPath(p), p).toEqual([]);
  });
  it('rejects secrets, e-mail addresses and local paths in text', () => {
    const bad = [
      'Server=.;Database=x;User Id=sa;Password=Secret123;',
      'token: ghp_abcdefghijklmnopqrstuvwxyz0123456789',
      'contact someone@college.ac.in',
      'E:\\Work\\course-repo\\notes.md',
      'see /home/student/repo/file',
      'unit: 1\nclassification: self-assessment-practice\nanswers:',
      '# RESTRICTED: Unit 1 MCQ answer key (faculty only).',
      'unit: 1\nanswers:\n- id: u1-q001\n  answer: 1\n',
      '-----BEGIN RSA PRIVATE KEY-----',
    ];
    for (const t of bad) expect(checkText('docs/x.md', t), t).not.toEqual([]);
  });
  it('accepts placeholders and integrated-security connection strings', () => {
    for (const t of [
      'Server=(localdb)\\\\MSSQLLocalDB;Database=CollegeDemo;Trusted_Connection=True;',
      'e-mail: someone@example.com',
      '@astrojs/check and @playwright/test',
      'PW_CHROME_PATH=C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      'classification `self-assessment-practice` is described in the docs',
    ])
      expect(checkText('docs/x.md', t), t).toEqual([]);
  });
});

describe('third-party licence texts', () => {
  const author = 'Copyright Some Author <author@some-project.org>';
  it('may name an author e-mail address, and only there', () => {
    expect(checkText('website/licences/texts/pkg.txt', author)).toEqual([]);
    expect(checkText('website/licences/notes.txt', author)).toEqual(['e-mail address']);
  });
  it('are still checked for other material', () => {
    expect(checkText('website/licences/texts/pkg.txt', '-----BEGIN PRIVATE KEY-----')).toEqual(['private key']);
  });
});
