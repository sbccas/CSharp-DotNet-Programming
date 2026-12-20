// Markdown plugins for lesson notes (Sätteri processor, Astro 7).
// Notes in 2_Lecture_Notes/ stay plain Markdown that reads well on GitHub;
// these plugins add the website presentation:
//  - ![alt](diagrams/x.svg "Caption") -> inline, theme-aware <figure><svg>
//  - > **Exam tip:** ... blockquotes -> styled callouts
//  - ```lang title="Program.cs" / ```text output -> code titles and output styling
//  - [2.2 Variables](2.02_Variables.md) -> link to that lesson's page when it is part of this build
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { load as yamlLoad } from 'js-yaml';
import { approvedPaths, loadManifest, REPO_ROOT, reviewPaths } from '../../../scripts/lib/content-sources.mjs';
import { REVIEW_MODE } from '../../config/build-mode.mjs';
import { BASE_PATH } from '../../config/deploy.mjs';
import { lessonSlug, slugify } from '../slug.ts';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const CALLOUTS = [
  ['everyday analogy', 'analogy'],
  ['analogy', 'analogy'],
  ['common mistakes', 'danger'],
  ['common mistake', 'danger'],
  ['misconception', 'danger'],
  ['modern .net note', 'secondary'],
  ['exam tip', 'warning'],
  ['exam definition', 'definition'],
  ['remember', 'accent'],
  ['note', 'accent'],
  ['verification', 'verify'],
];

export function calloutKind(text) {
  const t = text.trim().toLowerCase();
  for (const [label, kind] of CALLOUTS) {
    if (t.startsWith(`${label}:`) || t.startsWith(`${label} `) || t === label) return kind;
  }
  return null;
}

/** Inline SVG diagrams referenced as Markdown images. */
export const inlineSvgDiagrams = {
  name: 'lesson-inline-svg',
  image(node, ctx) {
    const url = node.url ?? '';
    if (!url.endsWith('.svg') || /^[a-z]+:|^\//i.test(url) || !ctx.fileURL) return;
    const file = path.resolve(path.dirname(fileURLToPath(ctx.fileURL)), decodeURI(url));
    let svg;
    try {
      svg = readFileSync(file, 'utf8');
    } catch {
      throw new Error(`Diagram not found: ${url} (from ${fileURLToPath(ctx.fileURL)})`);
    }
    svg = svg
      .replace(/<\?xml[^>]*>\s*/, '')
      .replace(/<!--[\s\S]*?-->/g, '')
      .trim();
    const caption = node.title ? `<figcaption>${esc(node.title)}</figcaption>` : '';
    const html = `<figure class="lesson-diagram" data-diagram="${esc(path.basename(url))}">${svg}${caption}</figure>`;
    const parent = ctx.parent(node);
    if (parent && parent.type === 'paragraph' && parent.children.length === 1) ctx.replaceNode(parent, { raw: html });
    else ctx.replaceNode(node, { raw: html });
  },
};

/**
 * Lecture notes start with "# 1.3 Title" and a "> Course 403: ..." metadata line
 * so they read well on GitHub. The lesson page renders the title and metadata from
 * frontmatter, so drop both from the body to avoid a duplicate h1.
 */
export const stripNoteHeader = {
  name: 'lesson-strip-note-header',
  heading(node, ctx) {
    if (node.depth === 1) ctx.removeNode(node);
  },
  blockquote(node, ctx) {
    if (/^Course 403\b/.test(ctx.textContent(node).trim())) ctx.removeNode(node);
  },
};

/** Style labelled blockquotes as lesson callouts. */
export const lessonCallouts = {
  name: 'lesson-callouts',
  element: {
    filter: ['blockquote'],
    visit(node, ctx) {
      const kind = calloutKind(ctx.textContent(node));
      if (kind) ctx.setProperty(node, 'className', ['lesson-callout', `lesson-callout--${kind}`]);
    },
  },
};

/** Shiki transformer: carry fence meta (title="...", output) onto <pre>. */
export const codeMetaTransformer = {
  name: 'lesson-code-meta',
  pre(node) {
    const raw = this.options.meta?.__raw ?? '';
    const title = /title="([^"]+)"/.exec(raw)?.[1];
    if (title) node.properties['data-title'] = title;
    if (/\boutput\b/.test(raw)) node.properties['data-output'] = '';
    else if (this.options.lang !== 'text' && this.options.lang !== 'plaintext') node.properties['data-line-numbers'] = '';
    node.properties['data-lang'] = this.options.lang;
  },
};

/** A relative link from one lecture note to another: "2.02_Variables.md" or "../Unit-1/1.04_x.md#part". */
const NOTE_LINK = /^(?:\.\.\/(?:Unit-[1-5]|Supplementary_OOP)\/)?(?:[1-5]\.\d{2}|S\d)_[A-Za-z0-9_]+\.md(#[A-Za-z0-9-]*)?$/;

/**
 * Website URL for a link between notes, or null when the target lesson is not part of this build
 * (so a published lesson can never link to an unapproved one).
 */
export function noteLinkHref(url, fromFile, review = REVIEW_MODE, manifest = loadManifest()) {
  const m = NOTE_LINK.exec(url);
  if (!m) return undefined;
  const target = path.resolve(path.dirname(fromFile), url.split('#')[0]);
  const relative = path.relative(REPO_ROOT, target).replaceAll('\\', '/');
  const collection = relative.includes('/Supplementary_OOP/') ? 'supplementary' : 'lessons';
  const built = review ? reviewPaths(manifest, collection) : approvedPaths(manifest, collection);
  if (!built.includes(relative)) return null;
  const fm = yamlLoad(/^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(target, 'utf8'))[1]);
  const page =
    collection === 'supplementary'
      ? `oop/${fm.code.toLowerCase()}-${slugify(fm.title)}`
      : `unit-${fm.unit}/${lessonSlug(fm.code, fm.title)}`;
  return `${BASE_PATH.replace(/\/$/, '')}/${page}/${m[1] ?? ''}`;
}

/** Links between lecture notes stay valid on GitHub and become lesson links on the website. */
export const lessonNoteLinks = {
  name: 'lesson-note-links',
  link(node, ctx) {
    if (!ctx.fileURL) return;
    const href = noteLinkHref(node.url ?? '', fileURLToPath(ctx.fileURL));
    if (href === undefined) return;
    if (href === null) ctx.replaceNode(node, { type: 'text', value: ctx.textContent(node) });
    else ctx.setProperty(node, 'url', href);
  },
};
