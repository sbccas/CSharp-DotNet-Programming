import { readFileSync } from 'node:fs';
import path from 'node:path';
import { existsSync } from 'node:fs';
import { getCollection, type CollectionEntry } from 'astro:content';
import { REVIEW_MODE } from '../config/build-mode.mjs';
import { slugify } from './slug';
import { allTopics } from './syllabus';

export type Practical = CollectionEntry<'practicals'>;

// Builds run from website/; see assessments.ts for why import.meta.url is not used.
const REPO_ROOT = existsSync(path.join(process.cwd(), 'content-sources.json')) ? path.resolve(process.cwd(), '..') : process.cwd();
let cache: Practical[] | null = null;

/** Solved practical programs available to this build (production: approved entries only), in number order. */
export async function getPracticals(): Promise<Practical[]> {
  if (cache) return cache;
  const known = new Set(allTopics().map((t) => t.id));
  const all = await getCollection('practicals');
  for (const p of all) {
    const bad = p.data.topics.filter((t) => !known.has(t));
    if (bad.length) throw new Error(`Practical ${p.data.id}: unknown topic ${bad.join(', ')}`);
    if (!REVIEW_MODE && !['approved', 'published'].includes(p.data.status))
      throw new Error(`Practical ${p.data.id} has status ${p.data.status}; only approved practicals can be in a production build`);
  }
  cache = all.sort((a, b) => a.data.id.localeCompare(b.data.id));
  return cache;
}

export const practicalSlug = (p: Practical): string => `${p.data.id}-${slugify(p.data.title)}`;
export const practicalPath = (p: Practical): string => `practicals/${practicalSlug(p)}/`;

/** Text (or base64 picture) of a file that belongs to the practical. */
export function practicalFile(p: Practical, file: string, encoding: 'utf8' | 'base64' = 'utf8'): string {
  const dir = path.resolve(process.cwd(), path.dirname(p.filePath ?? ''));
  const full = path.resolve(dir, file);
  if (!full.startsWith(path.join(REPO_ROOT, '3_Projects_Presentations', 'Practical_Programs')))
    throw new Error(`Practical ${p.data.id}: ${file} is outside the practicals folder`);
  return readFileSync(full, encoding).replace(/\r\n/g, '\n');
}

export const isMiniProject = (p: Practical): boolean => p.data.id.startsWith('mp-');

export interface FormControl {
  name: string;
  type: string;
  text: string;
  parent: string;
}

/** Controls of the running form, as recorded by the automated check (controls.txt, tab separated). */
export function practicalControls(p: Practical): FormControl[] {
  const dir = path.resolve(process.cwd(), path.dirname(p.filePath ?? ''));
  if (!existsSync(path.join(dir, 'controls.txt'))) return [];
  return practicalFile(p, 'controls.txt')
    .split('\n')
    .filter((line) => line.trim())
    .map((line) => {
      const [name = '', type = '', text = '', parent = ''] = line.split('\t');
      return { name, type, text, parent };
    });
}

export const DIFFICULTY_LABEL = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' } as const;
