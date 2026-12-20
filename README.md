![C# .NET Learning Lab: Learn. Visualize. Code. Master.](docs/launch/final/readme-banner.png)

# C# .NET Learning Lab

**Learn. Visualize. Code. Master.**

A syllabus-wise learning website and academic repository for **Course 403: C#.NET**, B.Sc. (I.T.) Semester IV,
Veer Narmad South Gujarat University (VNSGU), prepared for **Sutex Bank College of Computer Applications &
Science (SBCCAS), Amroli, Surat**.

![Course](https://img.shields.io/badge/course-403%20C%23.NET-4b2e83)
![Target SDK](https://img.shields.io/badge/target-.NET%2010%20%2F%20C%23%2014-512bd4)
![Website](https://img.shields.io/badge/website-Astro%20%2B%20React-2563eb)
![Licence](https://img.shields.io/badge/licence-MIT%20%2B%20CC%20BY--SA%204.0-lightgrey)

> The academic content in this release has been approved by the subject faculty. See
> [docs/release/approvals.json](docs/release/approvals.json). Anything not approved is not included.

Website address (live only after the owner publishes it):
<https://sbccas.github.io/CSharp-DotNet-Programming/>

[Syllabus](#syllabus-coverage) · [What is inside](#what-is-inside) · [For students](#for-students) ·
[For faculty](#for-faculty) · [Run it locally](#run-the-website-locally) · [Folders](#academic-directory) ·
[Licence](#licence)

## Course

| | |
|---|---|
| Programme | B.Sc. (I.T.), Semester IV |
| Course | 403: C#.NET |
| Credits | 4 (4 teaching hours per week) |
| Syllabus effective from | June 2024 |
| Units and official topics | 5 units, 64 topics |

**Course outcomes (official wording)**

- **CO1**: Students will be able to learn about Microsoft .NET Core Technology and the importance of Object Oriented Programming.
- **CO2**: Students will be able to learn about how to connect database by using ADO.NET and perform CRUD operations on database.
- **CO3**: Students will be able to develop windows form based applications using C#.NET.

## Syllabus coverage

| Unit | Official title | Topics with a lesson | MCQs |
|---|---|---:|---:|
| 1 | C#.NET and the .NET Core | 11 of 11 | 44 |
| 2 | Programming in C#.Net Core | 8 of 8 | 88 |
| 3 | WinForms Standard Controls with Properties, Events and Methods | 19 of 19 | 118 |
| 4 | Built-In Dialog Boxes, Containers and Menus | 13 of 13 | 116 |
| 5 | Database Programming with ADO.NET | 13 of 13 | 104 |
| | **Total** | **64 of 64** | **470** |

Official topic names are kept exactly as the syllabus prints them. Where modern .NET differs, the lesson adds a
note instead of changing the official text. Full list: [docs/SYLLABUS_COVERAGE.md](docs/SYLLABUS_COVERAGE.md).

## What is inside

| | Count | Where |
|---|---:|---|
| Lessons, one per official topic | 64 | [2_Lecture_Notes](2_Lecture_Notes/) |
| Supplementary object-oriented programming modules | 9 | [2_Lecture_Notes/Supplementary_OOP](2_Lecture_Notes/Supplementary_OOP/) |
| Solved practical programs | 131 | [Practical_Programs](3_Projects_Presentations/Practical_Programs/) |
| Mini projects | 3 | [Practical_Programs/Mini_Projects](3_Projects_Presentations/Practical_Programs/Mini_Projects/) |
| Capstone: Student Management System | 1 | [Student_Management_System](3_Projects_Presentations/Student_Management_System/) |
| Interactive labs (L01 to L10) | 10 | [website](website/) |
| Multiple-choice questions, with a browser quiz | 470 | [5_QuestionBank](5_QuestionBank/) |
| Cheat sheets | 15 | [Cheat_Sheets](6_eBooks_ExtraResources/Cheat_Sheets/) |
| Glossary, exam preparation and faculty material | | [6_eBooks_ExtraResources](6_eBooks_ExtraResources/) |

The website also has a course roadmap, search (in the public build), a study record kept only in your browser
with export and import, light and dark themes, and layouts for phone, tablet, desktop and projector. A printable
course book can be built locally from the same files; it is distributed only if faculty approve it.

## Interactive labs

The website says which kind of activity each one is, so nothing pretends to be a compiler.

| Kind | What it means |
|---|---|
| Simulation | A step-by-step visual replay of a verified program. It does not compile or run your code. |
| Walkthrough | Highlighted code with traced steps and verified output. |
| Run locally | Console programs you run yourself with `dotnet run`. |
| Visual Studio practical | Windows Forms and ADO.NET programs, on Windows. |

| Lab | Topic |
|---|---|
| L01 | .NET compilation and execution |
| L02 | Data types, memory and type conversion |
| L03 | Variables, constants and references |
| L04 | Arrays and control arrays |
| L05 | Collections |
| L06 | Functions, parameters and recursion |
| L07 | Control flow and dry-run tracing |
| L08 | WinForms controls, events and properties |
| L09 | Dialogs, containers and menus |
| L10 | ADO.NET connected and disconnected architecture |

## For students

1. Start with the unit you are studying and read the lesson for the topic.
2. Run the matching practical program on your own computer and change it.
3. Take the unit quiz. Your results stay in your own browser.
4. Revise with the cheat sheets and the glossary.

To get the files, use **Code → Download ZIP** on the repository page, or clone it:

```bash
git clone https://github.com/sbccas/CSharp-DotNet-Programming.git
```

**To run a program** you need the .NET SDK (10 LTS recommended). Windows Forms programs need Windows. Database
programs need SQL Server LocalDB or SQL Server Express. Open a practical's folder and run:

```bash
dotnet run
```

## For faculty

- Nothing reaches the public website until its approval is recorded, one item at a time, in
  [website/content-sources.json](website/content-sources.json) and [docs/release](docs/release/).
- Answer keys are not in this repository.

## Run the website locally

Needs Node.js 24.

```bash
cd website
npm ci
npm run build:review
npm run preview:review
```

Then open `http://127.0.0.1:4321/CSharp-DotNet-Programming/`. The review build shows every item, including
drafts, and tells search engines not to index it.
`npm run build` makes the public build, which contains approved content only.

`npm run verify` runs the type check, lint, format check, unit tests, both builds, link checks, browser and
accessibility tests and the publication safeguards.

## Technology

| Area | Used |
|---|---|
| Course practicals | C#, .NET, Windows Forms, ADO.NET (`Microsoft.Data.SqlClient`, `System.Data.OleDb`), SQL Server LocalDB or Express |
| Website | Astro, React islands, Tailwind CSS, MDX, Shiki, Pagefind |
| Quality checks | TypeScript, ESLint, Prettier, Vitest, Playwright, axe-core |

## Known limitations

- The C#, Windows Forms and database checks recorded so far ran with the .NET 8 SDK on Windows 10, not with
  .NET 10, Visual Studio 2026 or Windows 11. A .NET 10 check on Windows is prepared and has not been run.
- The interactive labs are teaching simulations. They do not compile or run your code.
- A static website cannot hide practice answers: anyone can read them with the browser's developer tools. They
  are for self-checking, never for marks.
- Your study record stays in one browser on one device unless you export it.
- Screenshots of some programs may be replaced by a placeholder; run the program to see the form.

## Academic directory

| Folder | What it holds |
|---|---|
| [1_Syllabus](1_Syllabus/) | Structured copy of the official syllabus, `syllabus.json`. The official PDF is not redistributed here. |
| [2_Lecture_Notes](2_Lecture_Notes/) | Unit-wise notes, one Markdown file per topic |
| [3_Projects_Presentations](3_Projects_Presentations/) | Practical programs, mini projects and the capstone |
| [4_Assignments](4_Assignments/) | Unit-wise assignments (none issued yet) |
| [5_QuestionBank](5_QuestionBank/) | Unit-wise question banks and MCQs |
| [6_eBooks_ExtraResources](6_eBooks_ExtraResources/) | Cheat sheets, glossary, exam preparation, faculty material, course-book source |
| [7_Previous_Year_Papers](7_Previous_Year_Papers/) | Previous papers (none distributed) |
| [website](website/) | Source of the learning website |
| [docs](docs/) | Content rules, licensing, coverage and verification records |

## Contributing

Corrections from students and faculty are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md). Do not include
student personal information, examination answers or material you do not have the right to share.

## Licence

**Institution:** Sutex Bank College of Computer Applications & Science (SBCCAS)  
**Institutional context:** Amroli SFI Colleges, Surat  
**Academic Development & Coordination:** Asst. Prof. Hitesh P. Patel  
**Copyright:** © 2026 Sutex Bank College of Computer Applications & Science (SBCCAS)  
**Licences:** original software under the MIT License; original academic content under CC BY-SA 4.0

Developed with AI assistance under the academic direction of Asst. Prof. Hitesh P. Patel, Sutex Bank College of Computer Applications & Science.

The development and coordination credit does not state personal authorship or ownership of the copyright.

| Material | Licence |
|---|---|
| Original software and source code (website, scripts, C# programs, SQL scripts) | [MIT](LICENSE) |
| Original educational content (lessons, question banks, study resources, documentation, diagrams) | [CC BY-SA 4.0 International](LICENSE-CONTENT.txt) |
| SBCCAS name, logo and institutional branding | Not licensed; used with the institution's permission and remains its property |
| Official VNSGU syllabus, Microsoft names and documentation, third-party packages, fonts and assets | Their own terms; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) |

The licences apply to the original work only; they do not make draft academic content approved, and they do not
cover private answer keys, which are never published. Details: [docs/LICENSING.md](docs/LICENSING.md).

## Acknowledgements

The syllabus is published by Veer Narmad South Gujarat University. References in the lessons point mainly to
Microsoft Learn. The website is built with the open-source projects listed under Technology. No endorsement by
any of them is implied.

## Related SBCCAS learning projects

- [Git & GitHub Fundamentals](https://sbccas.github.io/git-github-fundamentals/)
- [C Programming Array Lab](https://c-programming-array-lab.vercel.app/)
- [C Programming Pattern Lab](https://c-programming-pattern-lab.vercel.app/)
