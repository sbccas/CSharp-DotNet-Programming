import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { getCollection, type CollectionEntry } from 'astro:content';

// Builds run from website/; see assessments.ts for why import.meta.url is not used.
const REPO_ROOT = existsSync(path.join(process.cwd(), 'content-sources.json')) ? path.resolve(process.cwd(), '..') : process.cwd();
const ROOT = path.join(REPO_ROOT, '3_Projects_Presentations', 'Student_Management_System');

export const CAPSTONE_PATH = 'projects/student-management-system/';
/** Reading order of the guides; the file name without .md is the key. */
const ORDER = ['INSTALL', 'ARCHITECTURE', 'DATA_DICTIONARY', 'WALKTHROUGH', 'TESTING', 'EXERCISES'];

export interface CapstoneDoc {
  slug: string;
  title: string;
  entry: CollectionEntry<'projects'>;
}

/** Guides available to this build (production: approved entries only). */
export async function capstoneDocs(): Promise<CapstoneDoc[]> {
  const docs = (await getCollection('projects')).map((entry) => {
    const name = path.basename(entry.filePath ?? '', '.md');
    const title = /^# (.+)$/m.exec(entry.body ?? '')?.[1];
    if (!title || !ORDER.includes(name)) throw new Error(`Capstone guide ${name} needs a title and a place in the reading order`);
    return { slug: name.toLowerCase().replaceAll('_', '-'), title: title.trim(), entry, order: ORDER.indexOf(name) };
  });
  return docs.sort((a, b) => a.order - b.order);
}

/** Program source and SQL scripts of the capstone, read from the academic folder. */
export function capstoneSources(): { name: string; lang: 'csharp' | 'xml' | 'sql'; code: string }[] {
  return ['database', 'App'].flatMap((folder) =>
    readdirSync(path.join(ROOT, folder))
      .filter((f) => /\.(sql|cs|csproj)$/.test(f))
      .sort()
      .map((f) => ({
        name: `${folder}/${f}`,
        lang: f.endsWith('.sql') ? ('sql' as const) : f.endsWith('.cs') ? ('csharp' as const) : ('xml' as const),
        code: readFileSync(path.join(ROOT, folder, f), 'utf8')
          .replace(/\r\n/g, '\n')
          .trimEnd(),
      })),
  );
}
