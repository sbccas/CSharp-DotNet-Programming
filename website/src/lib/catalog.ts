/** Builds the content catalog passed to progress islands: only what exists in THIS build. */
import { LAB_DEFINITIONS } from '../labs/registry';
import { builtAssessments } from './assessments';
import { CAPSTONE_PATH, capstoneDocs } from './capstone';
import { getResources } from './resources';
import { withBase } from './base';
import { isLabBuilt, labPath } from './labs';
import { getLessons, lessonPath } from './lessons';
import { getOopModules, oopPath } from './oop';
import { getPracticals, practicalPath } from './practicals';
import type { Catalog } from './progress/stats';
import { units } from './syllabus';

export async function buildCatalog(): Promise<Catalog> {
  const lessons = (await getLessons()).map((l) => ({
    id: l.data.id,
    code: l.data.code,
    title: l.data.title,
    unit: l.data.unit,
    href: withBase(lessonPath(l)),
  }));
  const practicals = (await getPracticals()).map((p) => ({
    id: p.data.id,
    label: p.data.number,
    title: p.data.title,
    href: withBase(practicalPath(p)),
  }));
  const supplementary = (await getOopModules()).map((m) => ({
    id: m.data.id,
    label: m.data.code,
    title: m.data.title,
    href: withBase(oopPath(m)),
  }));
  const capstone = (await capstoneDocs()).length
    ? [{ id: 'cap-01', label: 'Capstone', title: 'Student Management System', href: withBase(CAPSTONE_PATH) }]
    : [];
  const exam = (await getResources())
    .filter((r) => r.group === 'exam-preparation')
    .map((r) => ({ id: `exam-${String(r.order).padStart(2, '0')}`, label: 'Revision', title: r.title, href: withBase(r.path) }));
  return {
    capstone,
    exam,
    lessons,
    practicals,
    supplementary,
    units: units.map((u) => ({ number: u.number, title: u.officialTitle, topics: u.topics.map((t) => t.id) })),
    labs: LAB_DEFINITIONS.filter((d) => isLabBuilt(d.id)).map((d) => ({
      id: d.id,
      title: d.title,
      href: withBase(labPath(d.id)),
      noun: d.moduleNoun,
      modules: d.modules.map((m) => ({
        slug: m.slug,
        title: m.title,
        href: withBase(labPath(d.id, m.slug)),
        criteria: d.criteria[m.slug],
      })),
    })),
    quizzes: builtAssessments().map((a) => ({
      id: a.slug,
      unit: a.unit,
      title: `Unit ${a.unit} practice quiz`,
      href: withBase(`quiz/${a.slug}/`),
    })),
  };
}
