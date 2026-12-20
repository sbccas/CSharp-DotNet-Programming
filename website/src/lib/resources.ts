/** Study resources (cheat sheets, exam preparation, faculty corner) and the canonical glossary. */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { getCollection, type CollectionEntry } from 'astro:content';
import manifestJson from '../../content-sources.json';
import { collectionVisible, type Manifest } from '../../scripts/lib/content-sources.mjs';
import { REVIEW_MODE } from '../config/build-mode.mjs';
import { slugify } from './slug';

const manifest = manifestJson as unknown as Manifest;
/** Whether this build has a Study section at all (production: only approved entries). */
export const studyBuilt = (): boolean =>
  collectionVisible(manifest, 'resources', REVIEW_MODE) || collectionVisible(manifest, 'glossary', REVIEW_MODE);

export const GROUPS = {
  'cheat-sheets': { title: 'Cheat sheets', summary: 'Printable one-page quick references.' },
  'exam-preparation': { title: 'Examination preparation', summary: 'Revision order, practice papers and practical preparation.' },
  faculty: { title: 'Faculty Corner', summary: 'Public teaching resources. No answer keys and no private material.' },
} as const;
export type GroupId = keyof typeof GROUPS;

export interface Resource {
  group: GroupId;
  slug: string;
  path: string;
  title: string;
  summary: string;
  order: number;
  units: number[];
  entry: CollectionEntry<'resources'>;
}

export async function getResources(): Promise<Resource[]> {
  return (await getCollection('resources'))
    .map((entry) => {
      const slug = slugify(entry.data.title);
      return {
        group: entry.data.group,
        slug,
        path: `resources/${entry.data.group}/${slug}/`,
        title: entry.data.title,
        summary: entry.data.summary,
        order: entry.data.order,
        units: entry.data.units,
        entry,
      };
    })
    .sort((a, b) => a.group.localeCompare(b.group) || a.order - b.order);
}

export interface GlossaryTerm {
  term: string;
  topic: string;
  unit: number;
  definition: string;
  anchor: string;
}

export async function getGlossary(): Promise<GlossaryTerm[]> {
  const docs = await getCollection('glossary');
  return docs
    .flatMap((d) => d.data.terms)
    .map((t) => ({ ...t, unit: Number(t.topic.charAt(6)), anchor: `term-${slugify(t.term)}` }))
    .sort((a, b) => a.term.localeCompare(b.term, 'en'));
}

// Builds run from website/; see assessments.ts for why import.meta.url is not used.
const REPO_ROOT = existsSync(path.join(process.cwd(), 'content-sources.json')) ? path.resolve(process.cwd(), '..') : process.cwd();

/** Numbers of written and multiple-choice questions in a unit's committed question bank (no answers are read). */
export function bankCounts(unit: number): { written: { name: string; count: number }[]; mcq: { topic: string; difficulty: string }[] } {
  const dir = path.join(REPO_ROOT, '5_QuestionBank', `Unit-${unit}`);
  const read = (f: string) => (existsSync(path.join(dir, f)) ? readFileSync(path.join(dir, f), 'utf8').replace(/\r\n/g, '\n') : '');
  const written = read(`Unit-${unit}_Question_Bank.md`)
    .split(/^## /m)
    .slice(1)
    .filter((s) => /^[A-Z]\. /.test(s) && !/^[A-Z]\. Multiple-choice/.test(s))
    .map((s) => ({
      name: s.slice(3, s.indexOf('\n')).replace(/ questions| \(.*\)/g, ''),
      count: s.match(/^(\d+\. |### [A-Z]\d+)/gm)?.length ?? 0,
    }));
  const mcq = [...read('mcq.yaml').matchAll(/^ +topic: (\S+)\n +type: \S+\n +difficulty: (\w+)/gm)].map((m) => ({
    topic: m[1]!,
    difficulty: m[2]!,
  }));
  return { written, mcq };
}
