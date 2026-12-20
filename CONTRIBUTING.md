# Contributing to C# .NET Learning Lab

Thank you for helping improve the course. Faculty members, students and external contributors are welcome.
All changes go through a pull request and faculty review before they are published.

> Status: the website is built and runs locally; it is not live yet. Changes are reviewed by faculty before they
> are published.

## What goes where

| You want to add or fix… | Put it in | Format |
|---|---|---|
| Theory notes for a topic | `2_Lecture_Notes/Unit-N/<code>_<Title>.md` (e.g. `1.03_Common_Language_Runtime.md`) | Markdown |
| A solved practical program | `3_Projects_Presentations/Practical_Programs/Unit-N/P<N>.<NN>_<Title>/` | `.csproj`, `Program.cs`, `practical.yaml`, `expected-output.txt` |
| A mini-project or application | `3_Projects_Presentations/Mini_Projects/` or `Student_Management_System/` | Visual Studio project + guide |
| An assignment | `4_Assignments/Unit-N/` | Markdown (questions only, no solutions) |
| Question bank questions | `5_QuestionBank/Unit-N/Unit-N_Question_Bank.md` | Markdown |
| MCQs for website quizzes | `5_QuestionBank/Unit-N/mcq.yaml` | YAML (schema in `docs/CONTENT_GUIDELINES.md`) |
| Interactive lesson page | `website/src/content/lessons/unit-N/` | MDX |
| A reference link | `6_eBooks_ExtraResources/` | Markdown list of links |

Never duplicate the same text in two places. Lessons import notes; they do not copy them.

## Naming

- Topic codes use the official numbering, zero-padded in file names: `1.03`, `3.16`.
- Use the official topic title in headings, exactly as in `1_Syllabus/syllabus.json`.
- Folders and files: `Unit-1`, `P2.04_Array_Operations`, no spaces.

## Rules for content

- Follow the 12-section lesson template and code rules in `docs/CONTENT_GUIDELINES.md`.
- Target the approved SDK (planned .NET 10). Say whether code is a complete program or a fragment.
- Every program has verified expected output. Windows Forms programs need genuine screenshots taken from the running app.
- Do not add third-party books, paid material, answer keys for examinations, student personal data, real passwords or connection strings.
- Mark supplementary material (outside the 64 official topics) clearly as Supplementary.

## Pull request checklist

- [ ] Content is in the correct folder and follows the naming rules.
- [ ] Topic IDs and codes match `syllabus.json`.
- [ ] Code builds with the pinned SDK; expected output verified.
- [ ] No restricted or third-party material (see `docs/LICENSING.md`).
- [ ] `status` set correctly (draft or in-review); only faculty set approved.
- [ ] Spelling, grammar and terminology checked.

## Review and approval

1. Contributor opens a pull request.
2. CI checks structure, schemas, topic codes, links and code (once implemented).
3. Subject faculty reviews academic accuracy using the review checklist.
4. Project owner approves and merges. Publication follows the approved deployment process.

## Licence of contributions

**Institution:** Sutex Bank College of Computer Applications & Science (SBCCAS)  
**Institutional context:** Amroli SFI Colleges, Surat  
**Academic Development & Coordination:** Asst. Prof. Hitesh P. Patel  
**Copyright:** © 2026 Sutex Bank College of Computer Applications & Science (SBCCAS)  
**Licences:** original software under the MIT License; original academic content under CC BY-SA 4.0

By contributing you agree that your work is licensed on the same terms as the project (see `docs/LICENSING.md`):
code contributions under the MIT licence (`LICENSE`), educational content under CC BY-SA 4.0
(`LICENSE-CONTENT.txt`). Contribute only material you have the right to share. Do not add third-party text, images,
e-books, university documents, institutional logos or answer keys; add any third-party dependency to
`THIRD_PARTY_NOTICES.md` in the same pull request.
