# Licensing and Publication Controls

Status: **Owner-confirmed rights-holder authorisation recorded 2026-12-15 (D-059; was approved in principle, D-007).
Licence files are added locally. Nothing is published**: licensing does not override the academic approval gates, and
the repository must not be made public until every release gate is closed (`RELEASE_PROCEDURE.md`).

## 1. Proposed licence scope

| Material | Proposed licence |
|---|---|
| Website source code (`website/`, scripts, workflows) | MIT |
| Original C# practical programs (`3_Projects_Presentations/Practical_Programs/`, projects) | MIT |
| Original educational content (notes, lessons, assignments, question banks, MCQs, diagrams) | CC BY-SA 4.0 |
| Third-party material (books, documentation excerpts, images) | Its original licence; included only with permission or a compatible licence |
| SBCCAS name, logo and institutional branding | Not licensed; all rights reserved by the institution |
| Official VNSGU syllabus PDF | University document; redistribution to be confirmed (pending check P-07) |

When authorised: add `LICENSE` (MIT) and `LICENSE-CONTENT.md` (CC BY-SA 4.0 notice) at the root,
and a per-folder notice where licences differ.

## 1a. Implemented 2026-12-15 (owner decision F, D-059)

| File | Content |
|---|---|
| `LICENSE` | MIT licence, standard text, for original software and source code |
| `LICENSE-CONTENT.txt` | CC BY-SA 4.0 International: scope notice plus the unchanged official legal code (retrieved 2026-12-15) |
| `THIRD_PARTY_NOTICES.md` | Separate audit of third-party dependencies, fonts, trademarks and institutional material |

**Which licence applies to what**

| Material | Licence |
|---|---|
| `website/` source, scripts, workflows (`.github/`), `docs/tools/`, `Start-ReviewSite.ps1` | MIT |
| C# programs: `3_Projects_Presentations/` (practical programs, mini projects, Student Management System code and SQL scripts) | MIT |
| Lessons, notes, written explanations, question banks (questions only), study resources, glossary, cheat sheets, model papers, course-book source, documentation, original diagrams | CC BY-SA 4.0 |
| Code snippets inside lessons | MIT (they are the same programs as the practicals); the surrounding text is CC BY-SA 4.0 |
| SBCCAS name, logo, institutional branding (permission confirmed by the owner, D-058) | Not licensed; remains the institution's |
| Official VNSGU syllabus, university documents | Not licensed by this project; not distributed |
| Third-party packages, fonts, Microsoft names and documentation | Their own licences; see `THIRD_PARTY_NOTICES.md` |
| Private answer keys and unapproved practice answers | Not licensed for distribution; private (Decision G) |

**Copyright holder and attribution (2026-12-20, D-065 and D-066, owner-confirmed).** The copyright holder is
"Sutex Bank College of Computer Applications & Science (SBCCAS)". No legal ownership document has been independently examined. Approved attribution:

> © 2026 Sutex Bank College of Computer Applications & Science (SBCCAS), Amroli SFI Colleges, Surat.
> Academic Development & Coordination: Asst. Prof. Hitesh P. Patel.
> Original software: MIT License. Original academic content: CC BY-SA 4.0.

The development credit does not establish exclusive personal authorship or copyright ownership. Asset provenance
(L-3) is **pending**; see [ASSET_PROVENANCE_REGISTER.md](ASSET_PROVENANCE_REGISTER.md). The licences do not claim rights
over third-party material and do not grant any right in the institution's branding.

## 2. Control 1 – Repository publication control

Prevents restricted files from being committed or pushed, because the whole repository may become public.

- `.gitignore` blocks: OS/sync metadata, build output, secrets (`.env*`, local appsettings), database files,
  `**/_private/`, `**/answer-keys/`, `*.answers.*`, `student-data/`, `local-reports/`,
  `6_eBooks_ExtraResources/third-party/`, and files pending review.
- Faculty-only material is kept in a `_private/` folder or outside the repository.
- Implemented (Phase 1e.1, W-056): `npm run check:tracked` checks every tracked file for restricted paths,
  PDFs, Office files outside `Slides/`, large files, build output, secrets, e-mail addresses, local paths and
  answer data. It runs in `npm run verify` and in CI. Images are not inspected: screenshots of quiz pages must
  be reviewed by hand (see `PUBLIC_REPOSITORY_AUDIT.md`, R-1).
- Before the first push: a manual audit of every tracked file against the register below.

## 3. Control 2 – Website publication control

- Only files listed in `website/content-sources.json` with `approved: true` and a licence entry are copied
  into the built site; a post-build check fails if anything else appears in `dist/`.
- Lessons and notes are published only when their academic status is `approved`.

## 4. Never publish

Unauthorised third-party eBooks · confidential examination answer keys · student personal information ·
real database credentials · private faculty documents · unauthorised examination papers.

## 5. Publication register (files currently in the workspace)

| File | Origin | In Git? | On website? | Notes |
|---|---|---|---|---|
| `1_Syllabus/Syllabus 403 CSharp Dot NET.pdf` | VNSGU official syllabus | **No – ignored pending P-07** (D-018) | No | Kept locally as the authority document |
| `1_Syllabus/syllabus.json` | Transcribed by project | Yes | Yes | Faculty verification pending (P-01) |
| `7_Previous_Year_Papers/BCA Old Papers QR.pdf` | BCA e-library QR link (not Course 403) | **No – ignored pending review** | No | Must not be presented as a C#.NET paper |
| `PROJECT_BLUEPRINT.md`, `docs/**` | Project documents | Yes | No | Internal documentation |
