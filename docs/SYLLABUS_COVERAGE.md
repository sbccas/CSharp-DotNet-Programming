# Syllabus Coverage – Course 403: C#.NET

Generated from `1_Syllabus/syllabus.json` on 2026-12-09 (Phase 0b). Do not edit by hand. Since Phase 1a, `npm run coverage:syllabus` (in `website/`) prints the current topic, status and lab table; rewriting this file automatically is deferred.

Units 3 and 4 were technically accepted when Batch 2 closed (2026-12-13, D-047); they remain Draft.

**Official coverage: 5 units, 64 topics. Published: 0 · Approved: 0 · In review: 0 · Draft: 51 · Planned: 13.** (Unit 3 and 4 rows updated in Batch 2, 2026-12-12; the practical counts include mini projects and every listed topic of a program. Unit 2 rows updated in Phase 2a, 2026-12-11; Unit 1 rows updated in Phase 1b, 2026-12-09; lab column updated in Phase 1c, 2026-12-10: L01 is a draft lab in the local review build only.)

Columns: Notes = `2_Lecture_Notes`, Lesson = website lesson, Lab = interactive lab, Practical = `3_Projects_Presentations/Practical_Programs`, MCQ = `5_QuestionBank`. A dash means nothing exists yet. Clarifications are summarised; full text is in `syllabus.json`.


## Unit 1: C#.NET and the .NET Core (11 topics · Milestone 1)

| Code | Topic ID | Official topic | Planned lab | Notes | Lesson | Practical | MCQ | Status | Clarification |
|---|---|---|---|---|---|---|---|---|---|
| 1.1 | `c403-u1-t01` | Overview of .NET Core | L01 (draft, review build) | draft note | review build only | — | 4 MCQs | draft | .NET Core was renamed .NET from version 5 (2020); current LTS is .NET 10. |
| 1.2 | `c403-u1-t02` | .NET Core Architecture | L01 (draft, review build) | draft note | review build only | — | 4 MCQs | draft |  |
| 1.3 | `c403-u1-t03` | Common Language Runtime | L01 (draft, review build) | draft note | review build only | — | 4 MCQs | draft |  |
| 1.4 | `c403-u1-t04` | Common Type System | L01 (draft, review build) | draft note | review build only | — | 4 MCQs | draft |  |
| 1.5 | `c403-u1-t05` | Common Language Specification | L01 (draft, review build) | draft note | review build only | — | 4 MCQs | draft |  |
| 1.6 | `c403-u1-t06` | Microsoft Intermediate Language | L01 (draft, review build) | draft note | review build only | — | 4 MCQs | draft | Standardised name is Common Intermediate Language (CIL, ECMA-335). |
| 1.7 | `c403-u1-t07` | .NET Core Assemblies and Libraries | L01 (draft, review build) | draft note | review build only | — | 4 MCQs | draft |  |
| 1.8 | `c403-u1-t08` | Namespaces | — | draft note | review build only | — | 4 MCQs | draft |  |
| 1.9 | `c403-u1-t09` | Class Libraries | — | draft note | review build only | Demo (proposed) | 4 MCQs | draft |  |
| 1.10 | `c403-u1-t10` | Introduction of Visual Studio.Net - IDE | — | draft note | review build only | — | 4 MCQs | draft | Visual Studio .NET was the 2002-2003 product name; taught with the faculty-approved Visual Studio version. |
| 1.11 | `c403-u1-t11` | Appsettings.json | — | draft note | review build only | Demo (proposed) | 4 MCQs | draft | Not included in console or Windows Forms templates by default; requires Microsoft.Extensions.Configuration.Json. |

## Unit 2: Programming in C#.Net Core (8 topics · Milestone 2)

| Code | Topic ID | Official topic | Planned lab | Notes | Lesson | Practical | MCQ | Status | Clarification |
|---|---|---|---|---|---|---|---|---|---|
| 2.1 | `c403-u2-t01` | Data Type | L02 | draft note | review build only | 7 draft | 11 draft | draft |  |
| 2.2 | `c403-u2-t02` | Variables | L03 | draft note | review build only | 7 draft | 11 draft | draft |  |
| 2.3 | `c403-u2-t03` | Constants | — | draft note | review build only | 4 draft | 11 draft | draft |  |
| 2.4 | `c403-u2-t04` | Arrays | L04 | draft note | review build only | 14 draft | 11 draft | draft |  |
| 2.5 | `c403-u2-t05` | Control Array | — | draft note | review build only | 3 draft + demo | 11 draft | draft | Visual Basic 6 concept with no direct C# equivalent; emulated with Control[] or List<T> and a shared event handler. |
| 2.6 | `c403-u2-t06` | Collections | L05 | draft note | review build only | 7 draft | 11 draft | draft |  |
| 2.7 | `c403-u2-t07` | Functions | L06 | draft note | review build only | 14 draft | 11 draft | draft | C# terminology is 'methods'. |
| 2.8 | `c403-u2-t08` | Control Flow statements | L07 | draft note | review build only | 23 draft | 11 draft | draft |  |

## Unit 3: WinForms Standard Controls with Properties, Events and Methods (19 topics · Milestone 3)

| Code | Topic ID | Official topic | Planned lab | Notes | Lesson | Practical | MCQ | Status | Clarification |
|---|---|---|---|---|---|---|---|---|---|
| 3.1 | `c403-u3-t01` | Form | L08 (draft, review build) | draft note | review build only | 2 draft + demo | 5 draft | draft |  |
| 3.2 | `c403-u3-t02` | Textbox | L08 (draft, review build) | draft note | review build only | 13 draft + demo | 5 draft | draft | API name: TextBox. |
| 3.3 | `c403-u3-t03` | Label | L08 (draft, review build) | draft note | review build only | 3 draft + demo | 5 draft | draft |  |
| 3.4 | `c403-u3-t04` | Button | L08 (draft, review build) | draft note | review build only | 16 draft + demo | 5 draft | draft |  |
| 3.5 | `c403-u3-t05` | Listbox | L08 (draft, review build) | draft note | review build only | 3 draft + demo | 5 draft | draft | API name: ListBox. |
| 3.6 | `c403-u3-t06` | Combobox | L08 (draft, review build) | draft note | review build only | 3 draft + demo | 5 draft | draft | API name: ComboBox. |
| 3.7 | `c403-u3-t07` | Checkbox | L08 (draft, review build) | draft note | review build only | 3 draft + demo | 5 draft | draft | API name: CheckBox. |
| 3.8 | `c403-u3-t08` | Picturebox | L08 (draft, review build) | draft note | review build only | 2 draft + demo | 5 draft | draft | API name: PictureBox. |
| 3.9 | `c403-u3-t09` | Radiobutton | L08 (draft, review build) | draft note | review build only | 4 draft + demo | 5 draft | draft | API name: RadioButton. |
| 3.10 | `c403-u3-t10` | Linklabel | L08 (draft, review build) | draft note | review build only | 1 draft + demo | 5 draft | draft | API name: LinkLabel. |
| 3.11 | `c403-u3-t11` | Scrollbar | L08 (draft, review build) | draft note | review build only | 1 draft + demo | 5 draft | draft | Two controls: HScrollBar and VScrollBar. |
| 3.12 | `c403-u3-t12` | Timer | L08 (draft, review build) | draft note | review build only | 3 draft + demo | 5 draft | draft | System.Windows.Forms.Timer. |
| 3.13 | `c403-u3-t13` | Panel | L08 (draft, review build) | draft note | review build only | 3 draft + demo | 5 draft | draft |  |
| 3.14 | `c403-u3-t14` | Listview | L08 (draft, review build) | draft note | review build only | 4 draft + demo | 5 draft | draft | API name: ListView. |
| 3.15 | `c403-u3-t15` | Treeview | L08 (draft, review build) | draft note | review build only | 1 draft + demo | 5 draft | draft | API name: TreeView. |
| 3.16 | `c403-u3-t16` | Toolbar | L08 (draft, review build) | draft note | review build only | 1 draft + demo | 5 draft | draft | ToolBar was removed in .NET Core 3.1; in .NET 10 the type exists only for binary compatibility and cannot be instantiated (WFDEV006). Modern replacement: ToolStrip (topic 4.7). |
| 3.17 | `c403-u3-t17` | StatusBar | L08 (draft, review build) | draft note | review build only | 2 draft + demo | 5 draft | draft | Removed in .NET Core 3.1; cannot be instantiated in .NET 10 (WFDEV006). Modern replacement: StatusStrip (topic 4.8). |
| 3.18 | `c403-u3-t18` | Implementation of User Controls | L08 (draft, review build) | draft note | review build only | 1 draft + demo | 5 draft | draft |  |
| 3.19 | `c403-u3-t19` | Messagebox and Inputbox | L08 (draft, review build) | draft note | review build only | 1 draft + demo | 5 draft | draft | API name: MessageBox. C# has no InputBox class; use Microsoft.VisualBasic.Interaction.InputBox or a custom dialog form. |

## Unit 4: Built-In Dialog Boxes, Containers and Menus (13 topics · Milestone 4)

| Code | Topic ID | Official topic | Planned lab | Notes | Lesson | Practical | MCQ | Status | Clarification |
|---|---|---|---|---|---|---|---|---|---|
| 4.1 | `c403-u4-t01` | OpenFileDialog | L09 (draft, review build) | draft note | review build only | 6 draft + demo | 7 draft | draft |  |
| 4.2 | `c403-u4-t02` | SaveFileDialog | L09 (draft, review build) | draft note | review build only | 4 draft + demo | 7 draft | draft |  |
| 4.3 | `c403-u4-t03` | FontDialog | L09 (draft, review build) | draft note | review build only | 3 draft + demo | 7 draft | draft |  |
| 4.4 | `c403-u4-t04` | ColorDialog | L09 (draft, review build) | draft note | review build only | 8 draft + demo | 7 draft | draft |  |
| 4.5 | `c403-u4-t05` | PrintDialog | L09 (draft, review build) | draft note | review build only | 1 draft + demo | 7 draft | draft | Used together with PrintDocument. |
| 4.6 | `c403-u4-t06` | MenuStrip | L09 (draft, review build) | draft note | review build only | 8 draft + demo | 7 draft | draft | Replaced MainMenu. |
| 4.7 | `c403-u4-t07` | ToolStrip | L09 (draft, review build) | draft note | review build only | 3 draft + demo | 7 draft | draft |  |
| 4.8 | `c403-u4-t08` | StatusStrip | L09 (draft, review build) | draft note | review build only | 5 draft + demo | 7 draft | draft |  |
| 4.9 | `c403-u4-t09` | FlowLayoutPanel | L09 (draft, review build) | draft note | review build only | 2 draft + demo | 7 draft | draft |  |
| 4.10 | `c403-u4-t10` | GroupBoxPanel | L09 (draft, review build) | draft note | review build only | 2 draft + demo | 7 draft | draft | No control of this name exists; taught as GroupBox and Panel. |
| 4.11 | `c403-u4-t11` | SplitContainer | L09 (draft, review build) | draft note | review build only | 2 draft + demo | 7 draft | draft |  |
| 4.12 | `c403-u4-t12` | TabControl | L09 (draft, review build) | draft note | review build only | 3 draft + demo | 7 draft | draft |  |
| 4.13 | `c403-u4-t13` | TableLayoutPanel | L09 (draft, review build) | draft note | review build only | 4 draft + demo | 7 draft | draft |  |

## Unit 5: Database Programming with ADO.NET (13 topics · Milestone 5)

| Code | Topic ID | Official topic | Planned lab | Notes | Lesson | Practical | MCQ | Status | Clarification |
|---|---|---|---|---|---|---|---|---|---|
| 5.1 | `c403-u5-t01` | ADO.NET Architecture | L10 | — | — | — | — | planned |  |
| 5.2 | `c403-u5-t02` | ADO.NET Components | L10 | — | — | — | — | planned |  |
| 5.3 | `c403-u5-t03` | Connection Object | L10 | — | — | — | — | planned |  |
| 5.4 | `c403-u5-t04` | Command Object | L10 | — | — | — | — | planned |  |
| 5.5 | `c403-u5-t05` | DataReader Object | L10 | — | — | — | — | planned |  |
| 5.6 | `c403-u5-t06` | DataAdepter Object | L10 | — | — | — | — | planned | Official spelling preserved; API name: DataAdapter. |
| 5.7 | `c403-u5-t07` | SQL Server .NET Data Provider | — | — | — | — | — | planned | System.Data.SqlClient is deprecated; use Microsoft.Data.SqlClient. |
| 5.8 | `c403-u5-t08` | OLEDB .NET Data Provider | — | — | — | — | — | planned | System.Data.OleDb NuGet package, Windows only; Access requires a matching 32/64-bit ACE driver. |
| 5.9 | `c403-u5-t09` | DataSet Object | L10 | — | — | — | — | planned |  |
| 5.10 | `c403-u5-t10` | DataGrid Object | L10 | — | — | — | — | planned | DataGrid cannot be instantiated in .NET 10 (WFDEV006); practicals use DataGridView. |
| 5.11 | `c403-u5-t11` | Design time data binding | — | — | — | — | — | planned |  |
| 5.12 | `c403-u5-t12` | Runtime data binding | — | — | — | — | — | planned |  |
| 5.13 | `c403-u5-t13` | Working with Stored Procedures | — | — | — | — | — | planned |  |

> Unit 2: the Batch 1 deliverables were technically accepted on 2026-12-12 (D-045). Academic status stays **Draft**.

## Supplementary content (not counted in official coverage)

| ID | Title | Placement | Supports | Status |
|---|---|---|---|---|
| `c403-supp-oop` | Supplementary: Object-Oriented Programming Refresher – Supports CO1 | End of Unit 2 | CO1 | draft: 9 modules, 9 diagrams (Batch 1), review build only |

## Validation

`syllabus.json` was compared line by line with text extracted from `1_Syllabus/Syllabus 403 CSharp Dot NET.pdf` (pdftotext, whitespace collapsed): 5 of 5 unit titles and 64 of 64 topic codes and titles match; 0 mismatches; no codes in the PDF missing from the JSON; 64 unique codes and 64 unique IDs. Faculty verification of the transcription is still pending (P-01).

## Website representation (Phase 1a)

All 64 official topics are rendered from `1_Syllabus/syllabus.json` on `/syllabus/` and on the five unit pages,
each with its official code, title, clarification note (where present), status pill and a stable anchor equal to
its topic ID (for example `/unit-3/#c403-u3-t05`). Supplementary `c403-supp-oop` (draft since Batch 1; modules under `/oop/` in the review build) is shown separately on
`/syllabus/#supplementary` and is not counted. No lesson pages exist, so no topic links to an empty page.

Checked by `npm run validate:syllabus` (structure, 11/8/19/13/13 = 64), unit tests in
`website/tests/unit/syllabus.test.ts`, and the browser test "syllabus lists all 64 official topics, each
planned". `npm run coverage:syllabus` prints the full topic, status and planned-lab table.

| Status | Official topics | Supplementary |
|---|---|---|
| Planned | 64 | 1 |
| Draft / In review / Approved / Published | 0 | 0 |
