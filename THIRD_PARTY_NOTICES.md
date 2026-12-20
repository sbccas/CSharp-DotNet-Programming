# Third-party notices

This file lists material in or used by the C# .NET Learning Lab that is **not** covered by the project's own
licences (MIT for original code, see [LICENSE](LICENSE); CC BY-SA 4.0 for original educational content, see
[LICENSE-CONTENT.txt](LICENSE-CONTENT.txt)). The project claims no ownership of, and grants no rights in, the
items below. Audited 2026-12-15 from `website/package.json`, the installed package metadata and the tracked files.
The licence column is what each package declares; it has not been independently verified against upstream.

## Material delivered with the website

Inventory: `website/licences/third-party.json`. Full licence texts: `website/licences/texts/` (copied from the installed,
locked package versions) and the website page `licences/`. The build fails if a bundled package, font or search file has no
entry, or if the notices page does not carry each text. Checked 2026-12-20.

| Component | Version | Licence | Delivered as |
|---|---|---|---|
| Inter font (`@fontsource-variable/inter`) | 5.3.1 | OFL-1.1 | WOFF2 font files |
| JetBrains Mono font (`@fontsource-variable/jetbrains-mono`) | 5.3.1 | OFL-1.1 | WOFF2 font files |
| Lucide icons (`lucide-react`) | 1.89.0 | ISC, with MIT for icons derived from Feather | Icons in pages and scripts |
| React (`react`) | 19.3.1 | MIT | Browser scripts |
| React DOM (`react-dom`) | 19.3.1 | MIT | Browser scripts |
| Scheduler (`scheduler`) | 0.28.0 | MIT | Browser scripts |
| Astro React integration (`@astrojs/react`) | 7.1.9 | MIT | Browser scripts |
| Astro browser runtime (`astro`) | 7.4.14 | MIT (includes parts from SvelteKit and Vite, MIT) | Small inline scripts in pages |
| Babel helper functions (`@babel/types`) | 7.29.18 | MIT | Helper code added to inline scripts by the build tool; licence text taken from the Babel project package |
| Rolldown runtime helpers (`rolldown`) | 1.3.4 | MIT (includes parts from Rollup and esbuild, MIT) | Module helper script |
| Tailwind CSS (`tailwindcss`) | 4.3.5 | MIT | Base styles in the style sheet |
| Pagefind search (`pagefind`) | 1.6.0 | MIT | Search script, worker and WebAssembly (production build only) |

The project's licences do not apply to these items.

**Used at build time only** (no code delivered): `@astrojs/mdx`, `@astrojs/sitemap`, `@astrojs/markdown-satteri`,
`@tailwindcss/vite`. Code highlighting colours come from the GitHub themes bundled with the highlighter; only colour values
appear in pages.

**Pagefind WebAssembly.** The WebAssembly is compiled from Rust libraries whose licence texts are not in the npm
package. Their texts are kept in `website/licences/vendor/pagefind-wasm.txt` and appear on the website page `licences/`
under "Pagefind search". The list is the whole dependency graph of `pagefind_web` in the v1.6.0 `Cargo.lock`, plus the
Rust standard library. It is a deliberate superset, because the released binary does not name every crate it contains.
Pagefind's unused interface files are removed from the build.

**Student course book (PDF).** It embeds Inter, JetBrains Mono and Noto Sans Math (`@fontsource/noto-sans-math` 5.3.1),
all under OFL-1.1, which permits embedding in documents. The front matter carries their copyright and licence notice.
No Microsoft system font is embedded (checked in the generated PDF on 2026-12-20).

## Development and test tooling (not shipped to readers)

MIT: eslint, @eslint/js, typescript-eslint, eslint-plugin-astro, astro-eslint-parser, prettier,
prettier-plugin-astro, vitest, js-yaml, pagefind, globals, @astrojs/check and the `@types/*` packages.
Apache-2.0: @playwright/test, typescript. **MPL-2.0: @axe-core/playwright** (test-only; used unmodified).

## .NET and Microsoft material

- C#, .NET, Visual Studio, Windows, SQL Server and related names are trademarks of Microsoft Corporation.
  This project is not affiliated with or endorsed by Microsoft.
- The sample programs depend on Microsoft packages (for example `Microsoft.Data.SqlClient`) that are restored
  from NuGet at build time under their own licences. They are not redistributed here.
- Lessons link to Microsoft Learn pages; the linked documentation belongs to Microsoft and is not reproduced.

## University and institutional material

- The official VNSGU syllabus PDF is a university document. It is **not** in the repository (git-ignored);
  `1_Syllabus/syllabus.json` is the project's own transcription of topic titles, to be verified by faculty.
- The SBCCAS name, logo and institutional branding are used with the owner-confirmed written permission of the
  institution (decision record D-058). They are **not** licensed under MIT or CC BY-SA and remain the institution's.
- Previous-year papers and third-party e-books are not included and must not be added without written permission.

## Images and diagrams

Diagrams (`**/diagrams/*.svg`) and Windows Forms screenshots (`**/images/*`, `docs/screenshots/`) were produced
by the project from its own programs and drawings. Project owner: confirm that no image was taken from an
external source (open item L-3 in `docs/OWNER_DECISIONS_AND_PUBLICATION_CANDIDATE_3_REPORT.md`).

## Open items

- L-1 **Closed 2026-12-20** (owner-confirmed): the copyright holder is Sutex Bank College of Computer Applications & Science (SBCCAS). No legal
  ownership document has been independently examined.
- L-2 **Closed 2026-12-20** (owner-confirmed): attribution wording is recorded in `docs/LICENSING.md`.
