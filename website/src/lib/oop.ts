import { getCollection, type CollectionEntry } from 'astro:content';
import { REVIEW_MODE } from '../config/build-mode.mjs';
import { slugify } from './slug';

export type OopModule = CollectionEntry<'supplementary'>;

let cache: OopModule[] | null = null;

/** Supplementary OOP modules available to this build, in order. They are never counted as official topics. */
export async function getOopModules(): Promise<OopModule[]> {
  if (cache) return cache;
  const all = await getCollection('supplementary');
  for (const m of all)
    if (!REVIEW_MODE && !['approved', 'published'].includes(m.data.status))
      throw new Error(`Supplementary module ${m.data.id} has status ${m.data.status}; only approved modules can be in a production build`);
  cache = all.sort((a, b) => a.data.id.localeCompare(b.data.id));
  return cache;
}

export const oopPath = (m: OopModule): string => `oop/${m.data.code.toLowerCase()}-${slugify(m.data.title)}/`;
