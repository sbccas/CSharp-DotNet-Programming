/**
 * Content collections. Academic content lives in the numbered folders at the
 * repository root and is never copied into website/. Only files listed in
 * website/content-sources.json can be loaded:
 *  - production build: entries with approved: true only;
 *  - local review build (LAB_BUILD_MODE=review): every listed entry, so faculty
 *    can read draft lessons as real pages. Review output is noindex and local.
 */
import { defineCollection } from 'astro:content';
import { pathToFileURL } from 'node:url';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { approvedPaths, loadManifest, REPO_ROOT, reviewPaths, validateManifest } from '../scripts/lib/content-sources.mjs';
import { REVIEW_MODE } from './config/build-mode.mjs';

const manifest = loadManifest();
const problems = validateManifest(manifest);
if (problems.length) throw new Error(`content-sources.json is invalid:\n- ${problems.join('\n- ')}`);

const status = z.enum(['planned', 'draft', 'in-review', 'approved', 'published']);

function gatedLoader(collection: string) {
  const paths = REVIEW_MODE ? reviewPaths(manifest, collection) : approvedPaths(manifest, collection);
  if (paths.length === 0) return () => [];
  // A file URL, not a plain path: Astro reads a Windows path such as "D:\..." as a URL
  // with scheme "d:" and the glob loader then fails ("The URL must be of scheme file").
  return glob({ base: pathToFileURL(`${REPO_ROOT}/`), pattern: paths });
}

export const lessonSchema = z
  .object({
    id: z.string().regex(/^c403-u[1-5]-t\d{2}$|^c403-supp-[a-z0-9-]+$/),
    code: z.string().regex(/^[1-5]\.\d{1,2}$/),
    unit: z.number().int().min(1).max(5),
    title: z.string().min(3),
    description: z.string().min(40).max(220),
    status,
    experiences: z.array(z.enum(['S', 'W', 'R', 'VS'])).default([]),
    labs: z.array(z.string().regex(/^L\d{2}$/)).default([]),
    difficulty: z.enum(['beginner', 'intermediate', 'advanced']),
    estimatedMinutes: z.number().int().positive(),
    codeVerification: z.enum(['verified', 'verified-compat', 'partly-verified', 'not-verified', 'no-code']),
    authors: z.array(z.string()).min(1),
    reviewedBy: z.string().nullable().default(null),
    reviewedOn: z.coerce.date().nullable().default(null),
    updated: z.coerce.date(),
  })
  .refine((d) => d.code.startsWith(`${d.unit}.`), { message: 'code must belong to unit' })
  .refine((d) => !['approved', 'published'].includes(d.status) || (d.reviewedBy && d.reviewedOn), {
    message: 'approved or published lessons need reviewedBy and reviewedOn',
  });

const lessons = defineCollection({ loader: gatedLoader('lessons'), schema: lessonSchema });

const practicals = defineCollection({
  loader: gatedLoader('practicals'),
  // practical.yaml of one solved program (docs/CONTENT_GUIDELINES.md section 6).
  schema: z.object({
    // p3-07 is a unit practical; mp-02 is a mini project.
    id: z.string().regex(/^(p[1-5]|mp)-\d{2}$/),
    number: z.string().regex(/^(P[1-5]|MP)\.\d{2}$/),
    title: z.string().min(3),
    unit: z.number().int().min(1).max(5),
    topics: z.array(z.string().regex(/^c403-u[1-5]-t\d{2}$/)).min(1),
    difficulty: z.enum(['beginner', 'intermediate', 'advanced']),
    projectType: z.enum(['console', 'winforms']),
    problem: z.string().min(20),
    objectives: z.array(z.string()).min(2),
    requirements: z.array(z.string()).min(1).optional(),
    approach: z.array(z.string()).min(2),
    explanation: z.string().min(80),
    commonMistakes: z.array(z.string()).min(1),
    variations: z.array(z.string()).min(1),
    sourceFiles: z.array(z.string()).min(1),
    databaseSetup: z.string().optional(),
    harness: z.string().optional(),
    picture: z.string().optional(),
    runs: z.array(z.object({ input: z.string().optional(), expectedOutputFile: z.string() })).min(1),
    status,
  }),
});

/** Supplementary OOP module: never an official topic, so it has its own collection, ids and codes. */
const supplementary = defineCollection({
  loader: gatedLoader('supplementary'),
  schema: z.object({
    id: z.string().regex(/^oop-\d{2}$/),
    code: z.string().regex(/^S\d{1,2}$/),
    title: z.string().min(3),
    description: z.string().min(40).max(220),
    supplementary: z.literal(true),
    status,
    estimatedMinutes: z.number().int().positive(),
    codeVerification: z.enum(['verified', 'verified-compat', 'partly-verified', 'not-verified', 'no-code']),
    authors: z.array(z.string()).min(1),
    reviewedBy: z.string().nullable().default(null),
    reviewedOn: z.coerce.date().nullable().default(null),
    updated: z.coerce.date(),
  }),
});

const questions = defineCollection({
  loader: gatedLoader('questions'),
  schema: z.object({
    title: z.string().min(3),
    unit: z.number().int().min(1).max(5),
    status,
    containsAnswers: z.literal(false, { message: 'Question banks with answers must not be published.' }),
  }),
});

/** Guides of the capstone project (Markdown without front matter; the first heading is the title). */
const projects = defineCollection({ loader: gatedLoader('projects'), schema: z.object({}) });

/** Cheat sheets, examination preparation and Faculty Corner documents. */
const resources = defineCollection({
  loader: gatedLoader('resources'),
  schema: z.object({
    group: z.enum(['cheat-sheets', 'exam-preparation', 'faculty']),
    order: z.number().int().positive(),
    title: z.string().min(3),
    summary: z.string().min(20).max(160),
    units: z.array(z.number().int().min(1).max(5)).min(1),
  }),
});

/** The one canonical glossary. */
const glossary = defineCollection({
  loader: gatedLoader('glossary'),
  schema: z.object({
    status,
    terms: z.array(z.object({ term: z.string().min(2), topic: z.string().regex(/^c403-u[1-5]-t\d{2}$/), definition: z.string().min(20) })),
  }),
});

/** Cover text of the course book; the chapters come from the other collections. */
const ebook = defineCollection({
  loader: gatedLoader('ebook'),
  schema: z.object({ title: z.string().min(3), status, edition: z.string().min(3) }),
});

export const collections = {
  ebook,
  lessons,
  practicals,
  questions,
  supplementary,
  projects,
  resources,
  glossary,
};
