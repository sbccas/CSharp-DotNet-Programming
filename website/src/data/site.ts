export const SITE = {
  name: 'C# .NET Learning Lab',
  shortName: 'C#.NET Lab',
  tagline: 'Learn. Visualize. Code. Master.',
  description:
    'Learn C# and .NET through interactive simulations, practical programs, quizzes, projects and comprehensive learning resources for B.Sc. IT Semester IV.',
  institution: 'Sutex Bank College of Computer Applications & Science (SBCCAS)',
  institutionShort: 'SBCCAS',
  institutionContext: 'Amroli SFI Colleges, Surat',
  coordinator: 'Asst. Prof. Hitesh P. Patel',
  authorship:
    'Developed with AI assistance under the academic direction of Asst. Prof. Hitesh P. Patel, Sutex Bank College of Computer Applications & Science.',
  copyright: '© 2026 Sutex Bank College of Computer Applications & Science (SBCCAS)',
  university: 'Veer Narmad South Gujarat University (VNSGU)',
  program: 'B.Sc. (Information Technology)',
  semester: 'Semester IV',
  courseCode: '403',
  courseName: 'C#.NET',
  repoUrl: 'https://github.com/sbccas/CSharp-DotNet-Programming',
} as const;

/** Related Learning Projects approved by the project owner (P-13, 2026-12-09). No affiliation is claimed beyond this listing. */
export const RELATED_PROJECTS = [
  {
    title: 'Git & GitHub Fundamentals',
    href: 'https://sbccas.github.io/git-github-fundamentals/',
    note: 'Version control from first commit to pull request.',
  },
  {
    title: 'C Programming Array Lab',
    href: 'https://c-programming-array-lab.vercel.app/',
    note: 'Interactive array and sorting visualisations in C.',
  },
  {
    title: 'C Programming Pattern Lab',
    href: 'https://c-programming-pattern-lab.vercel.app/',
    note: 'Step-by-step nested-loop pattern programs in C.',
  },
] as const;

export const NAV = [
  { label: 'Home', href: '' },
  { label: 'Syllabus', href: 'syllabus/' },
  { label: 'Labs', href: 'labs/' },
  { label: 'Practicals', href: 'practicals/' },
  { label: 'My Learning', href: 'my-learning/' },
  { label: 'About', href: 'about/' },
] as const;
