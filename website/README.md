# website/

Application root for the C# .NET Learning Lab website: Astro 7 static site with React islands, TypeScript,
Tailwind CSS 4, MDX and Pagefind search. Served under the base path `/CSharp-DotNet-Programming/`.

Status: Phase 1a foundation and Phase 1b lesson framework, built and tested locally. **Not deployed.** See
`../docs/PHASE_1A_COMPLETION_REPORT.md` and `../docs/PHASE_1B_COMPLETION_REPORT.md`.

## Requirements

- Node.js 24 LTS (see `.nvmrc`; `engine-strict` rejects other major versions)
- npm 11 (bundled with Node 24)

## Commands (run inside `website/`)

| Command                                 | What it does                                                                                                                                                                        |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm ci`                                | Install the exact versions from `package-lock.json`                                                                                                                                 |
| `npm run dev`                           | Development server at http://localhost:4321/CSharp-DotNet-Programming/                                                                                                              |
| `npm run build`                         | Validate syllabus and content sources, build to `dist/`, index search, check the output                                                                                             |
| `node scripts/serve-dist.mjs`           | Serve `dist/` like GitHub Pages at http://127.0.0.1:4321/CSharp-DotNet-Programming/                                                                                                 |
| `npm run check`                         | Astro and TypeScript type check                                                                                                                                                     |
| `npm run lint` / `npm run format:check` | ESLint / Prettier                                                                                                                                                                   |
| `npm test`                              | Unit tests (Vitest)                                                                                                                                                                 |
| `npm run links`                         | Internal link check of `dist/` (after a build)                                                                                                                                      |
| `npm run test:e2e`                      | Playwright smoke, search, navigation and axe accessibility tests against `dist/`                                                                                                    |
| `npm run coverage:syllabus`             | Print the topic coverage table                                                                                                                                                      |
| `npm run build:review`                  | Local review build of all listed lessons, drafts included, to `dist-review/` (noindex)                                                                                              |
| `npm run preview:review`                | Serve `dist-review/` at http://127.0.0.1:4321/CSharp-DotNet-Programming/review/ (Lab L01: `labs/l01/`)                                                                              |
| `npm run test:e2e:review`               | Playwright lesson, navigation and axe tests against `dist-review/`                                                                                                                  |
| `npm run test:safeguards`               | Plants prohibited assets in copies of `dist/` and `dist-review/` and checks that `check-dist` rejects each one                                                                      |
| `npm run check:tracked`                 | Repository publication guard: checks every Git-tracked file for restricted paths, PDFs, secrets, e-mail addresses, local paths and answer data (SKIPPED outside a Git working copy) |
| `npm run verify:code`                   | Compile and run the C# examples in the notes and demos (needs a .NET 10 SDK)                                                                                                        |
| `npm run verify:code:strict`            | Same, but fails instead of reporting SKIPPED when no .NET 10 SDK is installed                                                                                                       |
| `npm run verify:code:compat`            | Unit 2 compatibility run with an installed .NET 8 SDK (not the .NET 10 baseline)                                                                                                    |
| `npm run screenshots:unit2`             | Phase 2a screenshots into `docs/screenshots/phase-2a/`                                                                                                                              |
| `npm run links:external`                | Check external links in the lecture notes and lab references (needs network)                                                                                                        |
| `npm run lab:l01:capture`               | Rebuild the Lab L01 examples with a .NET 10 SDK and rewrite `src/labs/l01/captured/`                                                                                                |
| `npm run verify:lab`                    | Rebuild the Lab L01 examples and compare with the captures (SKIPPED without .NET 10)                                                                                                |
| `npm run verify:lab:strict`             | Same, but fails instead of reporting SKIPPED when no .NET 10 SDK is installed                                                                                                       |
| `npm run screenshots:lab`               | Screenshots of Lab L01 from `dist-review/` into `docs/screenshots/phase-1c/`                                                                                                        |
| `npm run screenshots:progress`          | Phase 1d screenshots (progress, My Learning, quiz, Passport) into `docs/screenshots/phase-1d/`                                                                                      |
| `npm run verify`                        | Everything above in order, except `verify:code*`, `verify:lab*`, `lab:l01:capture`, `screenshots:*` and `links:external`                                                            |

Search works only on a built site (`npm run build`, then serve `dist/`); in `npm run dev` the search dialog says so.

Browser tests need Chromium: run `npx playwright install chromium` once, or set `PW_CHROME_PATH` to an
installed Chrome (for example `C:\Program Files\Google\Chrome\Application\chrome.exe`).

## Where things live

| Path                                                   | Contents                                                                                             |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| `src/pages/`                                           | Routes: home, syllabus, `[unit]` (unit-1 … unit-5), labs, practicals, about, 404, robots.txt, `dev/` |
| `src/layouts/`                                         | `BaseLayout` (SEO, header, footer, search scope), `LessonLayout`                                     |
| `src/components/layout/`, `ui/`, `lesson/`, `islands/` | Site chrome, small UI parts, lesson framework, React islands                                         |
| `src/lib/`                                             | Syllabus loader and validation, status lifecycle, base-path helpers                                  |
| `src/data/`                                            | Site constants, the ten planned labs                                                                 |
| `src/content.config.ts`                                | Content collections gated by `content-sources.json`                                                  |
| `content-sources.json`                                 | Website publication allowlist (Unit 1 and Unit 2 notes listed, none approved)                        |
| `src/lib/markdown/`                                    | Markdown plugins that turn lecture notes into lesson pages (diagrams, callouts, code titles)         |
| `src/config/build-mode.mjs`                            | Production vs local review build switch (`LAB_BUILD_MODE=review`)                                    |
| `scripts/`                                             | Validation, output guard, link check, local server, screenshots, OG image                            |
| `tests/unit/`, `tests/e2e/`, `tests/e2e-review/`       | Vitest, Playwright (production build) and Playwright (review build) tests                            |

## Publishing content (later phases)

Academic content stays in the numbered folders at the repository root. A file reaches the website only when it
is listed in `content-sources.json` with `approved: true`, `approvedBy` and `approvedOn`, and passes the
collection schema. Unapproved entries are rendered only by the local review build. The development page
`/dev/lesson-framework-sample/` (review build only) is a component demo, not course material.

## Reviewing draft lessons locally

```text
npm ci
npm run build:review
npm run preview:review
```

Open http://127.0.0.1:4321/CSharp-DotNet-Programming/review/ for the list of lessons. Every page carries a
"Local review build" banner and a draft notice, is marked noindex, and is never deployed.

On Windows, `Start-ReviewSite.ps1` in the repository folder does all of this in one step (checks Node.js,
installs packages locally if missing, builds, serves on 127.0.0.1 only and opens the browser):
`powershell -NoProfile -ExecutionPolicy Bypass -File .\Start-ReviewSite.ps1` (add `-CheckOnly` for a self-test).
See `docs/FACULTY_REVIEW_GUIDE.md`.
