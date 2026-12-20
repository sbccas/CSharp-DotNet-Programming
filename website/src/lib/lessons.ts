import { getCollection, type CollectionEntry } from 'astro:content';
import { REVIEW_MODE } from '../config/build-mode.mjs';
import { codeKey, lessonSlug } from './slug';
import { getUnit } from './syllabus';

export type Lesson = CollectionEntry<'lessons'>;

export interface LessonLink {
  id: string;
  code: string;
  title: string;
  href: string;
  status: Lesson['data']['status'];
}

let cache: Lesson[] | null = null;

/**
 * All lessons available to this build, sorted by topic code. In the production
 * build a lesson that is not approved or published is a configuration error
 * (it should never have been approved in content-sources.json).
 */
export async function getLessons(): Promise<Lesson[]> {
  if (cache) return cache;
  const all = await getCollection('lessons');
  for (const l of all) {
    const topic = getUnit(l.data.unit)?.topics.find((t) => t.id === l.data.id);
    if (!topic) throw new Error(`Lesson ${l.id} refers to unknown topic ${l.data.id}`);
    if (topic.code !== l.data.code || topic.officialTitle !== l.data.title)
      throw new Error(`Lesson ${l.id}: code/title must match syllabus.json (${topic.code} ${topic.officialTitle})`);
    if (!REVIEW_MODE && !['approved', 'published'].includes(l.data.status))
      throw new Error(`Lesson ${l.id} has status ${l.data.status}; only approved or published lessons can be in a production build`);
  }
  cache = all.sort((a, b) => codeKey(a.data.code) - codeKey(b.data.code));
  return cache;
}

export function lessonPath(l: Lesson): string {
  return `unit-${l.data.unit}/${lessonSlug(l.data.code, l.data.title)}/`;
}

export async function lessonLinksByTopic(): Promise<Map<string, LessonLink>> {
  const map = new Map<string, LessonLink>();
  for (const l of await getLessons()) {
    map.set(l.data.id, { id: l.data.id, code: l.data.code, title: l.data.title, href: lessonPath(l), status: l.data.status });
  }
  return map;
}
