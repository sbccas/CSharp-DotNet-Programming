# Asset provenance register

Course 403 C#.NET learning lab. Prepared 2026-12-20 by Claude (AI assistant), finalised the same day after decisions L-1 and L-2 (D-065, D-066).
**L-3 is PENDING** (D-067): nothing in this register approves an asset.

This register records the evidence found in the repository. It is **not** a legal opinion and does not confirm
ownership. Nothing here extends MIT or CC BY-SA 4.0 to third-party, university or institutional material.

## 1. Evidence used and its limits

| Evidence | What it shows | What it does not show |
|---|---|---|
| Git history: all 499 tracked SVG, PNG and WebP files were added in commits with a Claude co-author trailer | An AI assistant took part in the commit that added each file | Which tool drew or captured a particular file |
| Capture and generator scripts in the repository | How screenshots and the social card can be reproduced | That each stored file came from the present script |
| Embedded C2PA content credentials (85 files: 11 Unit 1 diagrams, `favicon.svg`, `og-image.png`, 73 Phase 1a to 1c screenshots) | The manifest says Claude provided the file and "may have created or modified" it; origin confidence "unknown" | Authorship. It is a handling record |
| Visual check of contact sheets of all tracked PNG and WebP files (working repository) | No third-party photograph, logo file or personal document was noticed | Small text in website screenshots was not read at full size |
| SVG scan | No embedded raster image and no external image link | Resemblance to someone else's drawing (no reverse image search was run) |

Classes: **AI** = original AI-generated material · **PG** = original programmatically generated · **SS** = original
screenshot captured from the project · **3P** = third-party material with documented licence · **UNI** = university or
institutional material needing separate permission · **UNK** = unknown provenance requiring review.

## 2. Register

"Project licence" means the scope recorded in `docs/LICENSING.md` (D-059): MIT for code, CC BY-SA 4.0 for academic
content. Where it applies, the required attribution is "© 2026 Sutex Bank College of Computer Applications & Science
(SBCCAS), Amroli SFI Colleges, Surat. Academic Development & Coordination: Asst. Prof. Hitesh P. Patel" plus the
licence name (D-065, D-066). It applies to eligible original material only.

| ID | Resource (count) | Source paths | Creation method and evidence | Class | Licence and attribution | Open issue |
|---|---|---|---|---|---|---|
| P01 | Academic and lesson architecture diagrams, SVG (75) | `2_Lecture_Notes/Unit-1..5/diagrams/` (11, 10, 19, 13, 13), `Supplementary_OOP/diagrams/` (9) | SVG code written with Claude; commit trailers; C2PA on the 11 Unit 1 files | AI | CC BY-SA 4.0; project attribution | Faculty check of technical accuracy; owner confirms L-3 |
| P02 | Architecture diagrams in documents (text) | `docs/ARCHITECTURE.md`, `3_Projects_Presentations/Student_Management_System/docs/ARCHITECTURE.md` | Text diagrams written in the documents | AI | CC BY-SA 4.0 | None |
| P03 | Interactive lab illustrations (L01 to L10) | `website/src/components/labs/`, `website/src/labs/` | Drawn at run time by project code (HTML, CSS, SVG); no image files | PG (code written with Claude) | MIT for code, CC BY-SA 4.0 for explanatory text | L08 and L09 imitate Windows controls; they are labelled as simulations |
| P04 | Windows Forms lesson figures (51 PNG) | `2_Lecture_Notes/Unit-2..5/images/` (1, 22, 15, 13) | Captured from the project's own forms by `Practical_Programs/_harness/HarnessKit.cs` and demo harnesses (`DrawToBitmap`, `PrintWindow`) | SS | Project licence for the form design | Shows Microsoft Windows window frames, message boxes and the Font and Colour common dialogs; no rights in those are claimed |
| P05 | Practical, mini project and capstone screenshots (96 PNG: 88 + 3 + 5) | `3_Projects_Presentations/**/form.png`, `Student_Management_System/docs/screenshots/` | Same harness; `npm run verify:winforms -- --write` stores them | SS | As P04 | As P04 |
| P06 | Database screenshots (part of P04 and P05) | Unit 5 figures and practical forms; capstone screenshots | Project forms showing the seeded sample data. No database tool (for example SSMS) is shown | SS | As P04 | Sample names are invented (observation B1-2); e-mail addresses use `example.com` |
| P07 | Generated sample picture (1 PNG, plus pictures drawn inside forms) | `Mini_Projects/MP.03_File_and_Image_Viewer/picture.png` | Drawn in code by the program (`new Bitmap`, `Graphics`) | PG | Project licence | None |
| P08 | Website screenshots, development evidence (267 WebP; 264 in Candidate 3) | `docs/screenshots/` | Playwright captures of the local build by `website/scripts/capture-*.mjs` | SS | Project documentation; contain draft academic content | Three quiz-answer screenshots are withheld from the candidate. Show the bundled fonts (P12) and the institution name (P15) |
| P09 | Launch screenshots (5 PNG) | `docs/launch/screenshots/` | Captured from the website; capture script not identified | SS | As P08 | None beyond P12, P15 |
| P10 | Repository banner, social preview, posters, status images, icons, project mark, screenshot placeholder | `docs/launch/final/` | Drawn by the stored generator `docs/launch/final/generate.mjs` (HTML and SVG rendered with Chromium; bundled open fonts; QR codes by the `qrcode` package). Placeholder drawn with Pillow. Earlier banner and preview are kept in `docs/assets/original/` | PG (current); UNK creation tool (originals) | CC BY-SA 4.0; project attribution is drawn in the image | Originals: creation tool not recorded; private only |
| P11 | Favicon, logo component, Open Graph card, touch icon, home page illustration | `website/public/favicon.svg`, `website/src/components/ui/Logo.astro`, `website/public/og-image.png`, `apple-touch-icon.png`, `hero-art.svg` | Favicon and mark are SVG written with Claude ("original artwork, not an institutional logo"); the favicon file carries an Anthropic C2PA manifest. The other three are drawn by `docs/launch/final/generate.mjs` | AI (favicon); PG (the rest) | Project licence | The mark uses the letters "C#"; C# is a Microsoft trademark and no endorsement is claimed. C2PA records handling, not ownership |
| P12 | Fonts: Inter, JetBrains Mono | npm packages `@fontsource-variable/*`; copied into the built site, not into Git | Third party | 3P | SIL OFL 1.1 | **The built site carries the font files but no licence text.** Resolve before deployment |
| P13 | Icons: Lucide (`lucide-react`) | `website/src/components/**` | Library icons. The one inline header icon was replaced by the Lucide `Menu` icon on 2026-12-20; `ThemeToggle` and other components already used the library | 3P | ISC (MIT for Feather-derived icons) | Notices ship on the `licences/` page |
| P14 | Student eBook illustrations | `website/scripts/build-ebook.mjs`; output git-ignored in `6_eBooks_ExtraResources/eBook/output/` | No separate artwork: reuses P01, P04, P05 and the fonts | As the reused items | As the reused items; the PDF embeds fonts | Recheck if the PDF is ever distributed |
| P15 | Institution and university names (text in pages, banner, cards, screenshots) | Throughout | SBCCAS and VNSGU names. No institutional logo file is tracked | UNI | Not licensed. Branding permission is an owner statement (D-058); no document seen | VNSGU name use has no separate recorded permission |
| P16 | Syllabus transcription; syllabus PDF | `1_Syllabus/syllabus.json`; PDF is git-ignored | Topic titles transcribed from the university document | UNI | Not licensed by this project | Confirm redistribution of the wording (P-07) and verify it (F-D) |
| P17 | Creative Commons legal code and MIT text | `LICENSE-CONTENT.txt`, `LICENSE` | Standard licence texts | 3P | Their own terms | None |

No slide deck, video, audio or committed font file exists. `3_Projects_Presentations/Slides/` holds no assets.

Regeneration record (W-110): banner, social preview and Open Graph card were replaced to carry the attribution approved
in D-066. The originals are preserved unchanged in `docs/assets/original/`. No academic asset was removed or replaced.

## 3. Publication eligibility by class

"Eligible" means: the evidence found is consistent with release under the project licence **once the owner accepts L-3**.
It is not an approval. Academic items also need faculty approval before they are published.

| ID | Group | Attribution requirement | Supporting evidence | Publication eligibility | Unresolved permission or evidence |
|---|---|---|---|---|---|
| **Original programmatic diagrams and figures** ||||||
| P01 | Lesson diagrams | Project attribution | SVG source, commit history, C2PA (Unit 1) | Eligible after L-3 and faculty check | Owner confirms nothing was traced |
| P02 | Text diagrams | Project attribution | Source in documents | Eligible after L-3 | None |
| P03 | Lab illustrations | Project attribution | Component source code | Eligible after L-3 and faculty check | Windows control imitations stay labelled as simulations |
| P07 | Sample picture | Project attribution | Drawing code | Eligible after L-3 | None |
| P11 | Project mark and card | Project attribution | SVG source and generator | Eligible after L-3 | Use of the letters "C#" (Microsoft trademark; no endorsement claimed) |
| P10 | Launch artwork (current) | Drawn in image | Stored generator | Eligible after L-3 | None for current files; keep originals private or confirm their creation method |
| **Original project screenshots** ||||||
| P04, P05, P06 | Windows Forms and database screenshots | Project attribution; no rights claimed in Windows frames and dialogs | Harness source and capture script | Eligible after L-3 | Owner accepts Microsoft window chrome and common dialogs in screenshots |
| P08 | Website evidence screenshots | Project attribution | Capture scripts | Repository only, after L-3; not needed by students. Three answer screenshots stay withheld | Show bundled fonts and institution name; contain draft content |
| P09 | Launch screenshots | Project attribution | None for the capture step | Retake from a stored script before launch (recommended) | Capture method not recorded |
| **AI-assisted assets** ||||||
| P01, P03, P10, P11 | Code and drawings written with Claude | The project already declares AI assistance | Commit trailers, C2PA | As above | Copyright status of AI-assisted material is a legal question this register does not answer |
| **Third-party resources** ||||||
| P12 | Inter, JetBrains Mono fonts | SIL OFL 1.1 notice and licence text must ship with the font files | Package licences; `licences/` page | Eligible: texts ship with the site and the build checks them (2026-12-20) | None for the site |
| P13 | Lucide icons and bundled libraries | ISC or MIT notices must ship with the bundle | Package licences; `licences/` page | Eligible: notices ship and the build checks them | Pagefind WebAssembly Rust libraries not individually reviewed |
| P17 | Licence texts | Their own | Standard texts | Eligible | None |
| **Institutional and university assets** ||||||
| P15 | SBCCAS and VNSGU names | Not licensed | Owner statement (D-058) | SBCCAS name: owner-confirmed permission. VNSGU name: factual course reference, no recorded permission | VNSGU name use |
| P16 | Syllabus wording and PDF | Not licensed by this project | University document | PDF: **not eligible** (git-ignored). Topic titles: owner decision | P-07 redistribution; F-D verification |
| P14 | Student eBook PDF | As its parts; embeds fonts | Build script | Not eligible until its parts are | As P01, P04, P05, P12 |

## 4. Resources whose provenance cannot be established

| Resource | What is missing | Recommendation (nothing is changed by this register) |
|---|---|---|
| None for the header icon any more (replaced 2026-12-20) | | |
| Earlier banner, social preview (`docs/assets/original/`) (P10) | Creation tool | Keep as private history; use the regenerated files |
| Launch screenshots (P09) | Capture script | Retake with a stored script before any launch |

No other tracked resource was found whose source cannot be tied to project code or a commit. This rests on the
evidence in section 1 and no reverse image search.

## 5. Unresolved items for the owner

1. Accept or reject that no diagram, screenshot or picture was taken or traced from an outside source (L-3).
2. Font and icon licence texts now ship with the site (done 2026-12-20; see `THIRD_PARTY_NOTICES.md`).
3. Decide on the recommendations in section 4.
4. Decide whether the embedded content credentials stay in the files. They are consistent with the project's
   declaration of AI assistance.
5. Confirm the university name and syllabus wording use (P15, P16).

## 6. Follow-up of 2026-12-20

- **Banner and social preview.** The current files are original artwork drawn by the stored generator
  `docs/launch/final/generate.mjs`; this is the documented replacement. The earlier files carry no
  metadata and no generator was stored, so their creation tool stays unestablished. They are private history only.
- **Project screenshots and Microsoft interface.** The Windows Forms figures show the project's own programs inside
  Windows window frames and, in a few, standard dialogs. Microsoft's
  [Use of Microsoft Copyrighted Content](https://www.microsoft.com/en-us/legal/intellectualproperty/copyright/permissions)
  page permits screenshots in documentation, tutorial books and websites on conditions that include no alteration
  beyond resizing, no partial screenshots and the statement "Used with permission from Microsoft". Whether those
  conditions apply to pictures of one's own program is not settled by this register. **Owner decision needed**;
  nothing was added or changed. Diagrams, including the labelled Visual Studio schematic (d1-10), are drawings, not
  screenshots.
- **Content credentials.** A C2PA manifest is a handling record, not proof of authorship or copyright. Diagrams
  d1-01, d1-02 and d1-03 were edited on 2026-12-20; their manifests were left in place and no longer match the file
  contents. The unedited files are in Git history (commit `817c273`).
- **Limits for AI-assisted material.** Repository history shows how files were produced. It cannot prove that no
  output resembles existing work, and no reverse image search was made. L-3 stays pending.

## 7. Unit 1 closure follow-up, 2026-12-20

- **Banner and social preview:** recorded as project-generated (stored generator). Superseded files stay private.
- **Screenshots of project-written Windows Forms programs.** The form contents are the project's own; the window frame
  and any standard dialog are Windows interface. The stored harness captures whole windows and forms.
- Microsoft's page allows screenshots of its products in documentation and tutorial books on conditions: the screenshot
  is not altered except by resizing, no portions are used, it is not put in a product user interface, it has no
  third-party content or identifiable person, the four general requirements are met and the statement "Used with
  permission from Microsoft" is included. Screenshots of pre-release products and start-up or splash screens are not allowed.
- The page does not say how it applies to a picture of one's own program. **No permission is claimed or added.**
- **Proposal:** before release, the owner either (a) confirms the conditions are met and approves adding the required
  statement to the book and site, or (b) excludes the screenshots (the lessons keep their code and drawn diagrams).
  Cropping them to the client area is not proposed, because portions are not allowed.
- **Figure 1.4** (d1-04) was also edited for J-01; its content credential no longer matches the file.

## 8. Release readiness decisions, 2026-12-20

- **Categories used.** PG original programmatic; AI AI-assisted original; SS screenshots of the project's own work;
  3P third party; UNI institutional or university; UNK unknown.
- **Screenshots of the project's Windows Forms programs (P04, P05, P06).** Unresolved. Microsoft's conditions for
  screenshots include the statement "Used with permission from Microsoft", and it is not established that those
  conditions apply to, or are met by, pictures of one's own program. The statement is **not** added. The release
  export therefore replaces these pictures with an original placeholder unless the owner chooses to keep them
  (`--include-winforms-screenshots`). Code and explanations are unaffected.
- **Excluded from the release export:** development screenshots (`docs/screenshots/`, three show quiz answers),
  launch screenshots, superseded assets (`docs/assets/`), the syllabus PDF and every other PDF.
- **Content credentials** are kept. Three Unit 1 diagrams were edited after their manifests were made, so those
  manifests no longer match. A manifest is not proof of authorship or ownership.
- **Third-party additions:** Noto Sans Math (SIL OFL 1.1, course book only) and the notices for the Rust libraries
  inside the Pagefind WebAssembly files, which now ship on the licences page. This resolves the open item in P13.

## 9. Owner decision on C2, 2026-12-20 (D-073)

Approved with conditions: the owner accepts the documented original project assets on their own review and
knowledge. The release holds only assets whose originality this register supports: drawings with their source in the
repository and pictures drawn by stored code. Windows Forms screenshots are replaced by placeholders. Launch
screenshots, development screenshots and superseded images are excluded. Originals stay private. No reverse image
search was made. This resolves C2 (L-3) subject to those exclusions.
