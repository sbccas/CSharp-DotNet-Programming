# Content Guidelines – C# .NET Learning Lab

Status: **Approved rules (Phase 0b).** Applies to all notes, lessons, practicals, assignments and questions.

## 1. Syllabus fidelity

- `1_Syllabus/syllabus.json` is the authority for codes, titles and stable IDs. It mirrors the official PDF.
- Use official topic titles exactly, including official spellings ("Textbox", "Listbox", "DataAdepter",
  "Introduction of Visual Studio.Net - IDE", "GroupBoxPanel", "DataGrid Object").
- Modern API names and corrections go in a **Modern .NET note** under the heading, never in the heading.
- Exactly 5 units and 64 official topics. Never merge, split, renumber or rename topics without approval.
- Supplementary material (e.g. *Supplementary: Object-Oriented Programming Refresher – Supports CO1*) is
  labelled Supplementary, uses IDs `c403-supp-*`, and is excluded from official coverage counts.

## 2. Academic status

| Status | Meaning | Who sets it |
|---|---|---|
| planned | Listed, no content | Anyone |
| draft | Content written, not reviewed | Author |
| in-review | Submitted for faculty review | Author |
| approved | Faculty signed off | Subject faculty |
| published | Live on the public website | Project owner after deployment |

Placeholder pages ("Coming soon") are never treated as content.

## 3. Lesson template (12 sections)

1. Learning objectives · 2. Concept introduction (simple language, everyday analogy) · 3. Visual explanation ·
4. Technical explanation (exam-ready definitions) · 5. Syntax and examples · 6. Step-by-step execution ·
7. Expected output · 8. Common mistakes · 9. Practical application · 10. Practice exercises (beginner,
intermediate, challenge) · 11. Quick revision · 12. Knowledge check.

Leave out sections that do not fit the topic; never show an empty section.

### Lesson frontmatter

```yaml
---
id: c403-u1-t03            # stable ID from syllabus.json
code: "1.3"
unit: 1
title: Common Language Runtime   # official title
note: 2_Lecture_Notes/Unit-1/1.03_Common_Language_Runtime.md
experiences: [S, W]         # S simulation, W walkthrough, R run locally, VS Visual Studio
labs: [L01]
difficulty: beginner
estimatedMinutes: 20
status: draft
reviewedBy: null
reviewedOn: null
---
```

### Note file header (2_Lecture_Notes)

```markdown
# 1.3 Common Language Runtime
> Course 403: C#.NET · Unit 1: C#.NET and the .NET Core · Topic ID: c403-u1-t03 · Status: draft
```

## 4. Writing style

- Short sentences, plain English, define every new term at first use.
- Indian classroom context is welcome in examples (college, canteen, marks, library).
- One idea per paragraph; use tables for comparisons (e.g. CTS vs CLS).
- Exam orientation: mark definitions students should learn as "Exam definition".

## 5. C# code rules

- Target the pinned SDK (planned .NET 10, C# 14). State project type (Console App / Windows Forms App / Class Library).
- Beginners first: explicit types, `static void Main(string[] args)` where it aids understanding, classic
  `for` loops, simple string concatenation before interpolation. Introduce top-level statements, `var`,
  interpolation, pattern matching, collection expressions, etc. progressively, each with a short note.
- Meaningful names, consistent 4-space indentation, comments that explain why.
- Label each block **Complete program** or **Fragment**.
- Every program has expected output verified by running it; Windows Forms output shown with genuine screenshots.
- No secrets: database examples use LocalDB with integrated security.
- Parameterised SQL only; never build SQL by concatenating user input.

## 6. Practical program package

Folder: `3_Projects_Presentations/Practical_Programs/Unit-N/P<N>.<NN>_<Title>/`

```yaml
# practical.yaml
id: p2-04
number: "P2.04"
title: Array operations
unit: 2
topics: [c403-u2-t04]
difficulty: beginner        # beginner | intermediate | advanced
projectType: console        # console | winforms | classlib
problem: >-
  Read 5 integers into an array and print their sum and largest value.
objective: Use a one-dimensional array with a for loop.
tools: [.NET 10 SDK, Visual Studio 2026 or VS Code]
algorithm:
  - Declare an int array of size 5.
  - Read each value.
  - Track sum and maximum.
tests:
  - input: "12 7 30 4 19"
    expectedOutputFile: expected-output.txt
viva:
  - q: What is the index of the first element of an array?
    a: 0
extensions:
  - Also print the smallest value.
status: draft
```

Since Batch 1 (Phase 2c) the files in the repository use this final form of the format: `objectives`, `approach`,
`explanation`, `commonMistakes`, `variations`, `sourceFiles` and `runs` (each run has an optional `input` and an
`expectedOutputFile`). `website/src/lib/practicals.ts` is the authoritative reader and
`npm run verify:practicals` compiles and runs every program and compares the recorded output.

## 7. Quiz (MCQ) schema – `5_QuestionBank/Unit-N/mcq.yaml`

```yaml
- id: u1-q001
  topic: c403-u1-t03
  type: single            # single | multiple | true-false | output | error-spotting
  difficulty: easy        # easy | moderate | challenging
  question: Which component converts IL to native code at run time?
  code: |                 # optional: C# statements shown below the question (since Batch 1)
    Console.WriteLine(1);
  options: [CLR loader, JIT compiler, Roslyn, CLS]
  answer: 1
  explanation: The JIT compiler in the CLR compiles IL to native code when a method first runs.
```

Practice MCQs only. Examination answer keys and confidential papers are never stored in the repository.

Since Phase 1b the committed `mcq.yaml` holds questions without answers (`containsAnswers: false`); the
`answer` and `explanation` fields shown above live in separate files: the restricted faculty key in
`_private/` (never used by the website) and, since Phase 1d, the self-assessment practice answers in
`practice/` (git-ignored, local review build only until P-18). See
[PROGRESS_AND_QUIZ.md](PROGRESS_AND_QUIZ.md) section 7.

## 8. Assignments and question banks

- `4_Assignments/Unit-N/Unit-N_Assignment.md`: questions only; categories conceptual, programming,
  debugging, application development, practical demonstration.
- `5_QuestionBank/Unit-N/Unit-N_Question_Bank.md`: glossary, short answers (2–3 marks), long answers
  (5–7 marks), viva questions, each tagged with topic codes. Unit 2 (Batch 1) has short, descriptive, programming,
  output-prediction (E) and debugging (F) sections, each question tagged with topic and difficulty. Questions E and F
  and the MCQs that show code are executed by `npm run verify:questions`; their answers are only in `_private/`.
- Output-prediction and "which line fails" answers must come from a real run, never from memory.

## 9. Visuals

SVG diagrams with title and description; consistent colours from DESIGN_SYSTEM.md; every diagram has a
text explanation nearby. Screenshots are genuine and dated; no AI-generated images presented as screenshots.

## 10. Copyright

Write original explanations. Quote at most a sentence from any source, with attribution. Do not copy text,
figures or exercises from reference books. Link to official Microsoft documentation instead of copying it.

## 11. Review checklist (faculty)

- [ ] Topic ID, code and official title correct
- [ ] Technically accurate for the pinned .NET version; clarifications present where needed
- [ ] Suitable for VNSGU examination answers
- [ ] Code compiles/runs; output verified; screenshots genuine
- [ ] Diagrams correct and labelled
- [ ] Readable on mobile
- [ ] No restricted material
- [ ] Status changed to approved, with reviewer and date

## 12. Lecture note format used by the website (Phase 1b)

Lecture notes are rendered directly as lesson pages, so a few Markdown conventions matter:

- **Frontmatter** (required): `id`, `code`, `unit`, `title` (official), `description` (40–220 characters),
  `status`, `experiences`, `labs`, `difficulty`, `estimatedMinutes`, `codeVerification`
  (`verified` | `verified-compat` | `partly-verified` | `not-verified` | `no-code`;
  `verified-compat` means run with an older SDK than the .NET 10 reference baseline, and the page says so), `authors`, `reviewedBy`, `reviewedOn`, `updated`.
  The note `status` must equal the topic status in `syllabus.json`. The topic-level lesson fields replace the
  separate MDX lesson file planned in section 3.
- **Header:** exactly one `# 1.3 Title` heading and the `> Course 403: …` metadata line (shown on GitHub; the
  website takes both from frontmatter).
- **Diagrams:** `![Alt text](diagrams/d1-03-name.svg "Figure 1.3: Caption")`. SVGs need `role="img"`,
  `<title>`, `<desc>` and colours from CSS variables with light fallbacks.
- **Callouts:** a blockquote that starts with a bold label: `> **Exam tip:** …`. Labels: Everyday analogy,
  Analogy, Common mistake(s), Misconception, Modern .NET note, Exam tip, Exam definition, Remember, Note,
  Verification.
- **Code:** ` ```csharp title="Program.cs" verify ` for a complete program that the verification script must
  compile and run, followed by ` ```text output ` with the real output (` ```text output sample ` when it
  depends on the machine). Code copied from a demo project uses `from="<demo>/<file>"`; its output block uses
  `demo="<demo>"`. Fragments say "(fragment)" in the title. Never type output by hand: run
  `npm run verify:code -- --write` to copy real output into the note, then review the diff.
- **Links between lessons:** link the other note file, e.g. `[2.2 Variables](2.02_Variables.md)` or
  `[1.4 Common Type System](../Unit-1/1.04_Common_Type_System.md)`. The link works on GitHub; the website turns it
  into the lesson URL, or into plain text when the target lesson is not part of that build.
- **Windows Forms examples** are demo projects with an automated runtime harness (`verify.json` with
  `"windowsForms": true`); compilation and runtime results are reported separately.
