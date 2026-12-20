/**
 * The interactive labs that have pages (L01 to L10): identity, modules and completion criteria,
 * for the catalog, lesson links and lab layout. Whether a lab is BUILT is decided separately by
 * content-sources.json (src/lib/labs.ts). This file imports only light metadata, never a lab's
 * simulation code.
 */
import { execCriteria } from './exec/completion';
import { L01_CRITERIA } from './l01/completion';
import { MODULES as L01_MODULES, LAB_TITLE as L01_TITLE } from './l01/modules';
import { L02_TEXT, LAB_TITLE as L02_TITLE, TOPICS as L02_TOPICS } from './l02/meta';
import { L03_TEXT, LAB_TITLE as L03_TITLE, TOPICS as L03_TOPICS } from './l03/meta';
import { L04_TEXT, LAB_TITLE as L04_TITLE, TOPICS as L04_TOPICS } from './l04/meta';
import { L05_TEXT, LAB_TITLE as L05_TITLE, TOPICS as L05_TOPICS } from './l05/meta';
import { L06_TEXT, LAB_TITLE as L06_TITLE, TOPICS as L06_TOPICS } from './l06/meta';
import { L07_TEXT, LAB_TITLE as L07_TITLE, TOPICS as L07_TOPICS } from './l07/meta';
import { L08_TEXT, LAB_TITLE as L08_TITLE } from './l08/meta';
import { L09_TEXT, LAB_TITLE as L09_TITLE } from './l09/meta';
import { L10_CRITERIA, LAB_TITLE as L10_TITLE, SCENARIOS as L10_SCENARIOS } from './l10/model';
import { winformsCriteria, type WinFormsText } from './winforms/completion';
import type { ScenarioText } from './exec/types';

export interface LabPageModule {
  slug: string;
  title: string;
  short: string;
  summary: string;
  /** Stable topic ids from 1_Syllabus/syllabus.json. */
  topics: string[];
}

export interface LabDefinition {
  id: string;
  title: string;
  unit: number;
  /** 'captured': replays real compiler/runtime captures (L01). 'model': educational execution model checked against real runs (L02 to L07).
   * 'winforms': browser model of controls checked against compiled Windows Forms programs (L08 and L09). 'database': browser model of ADO.NET operations checked against SQL Server (L10). */
  kind: 'captured' | 'model' | 'winforms' | 'database';
  /** Word used for a module in this lab ("module" or "scenario"). */
  moduleNoun: 'module' | 'scenario';
  modules: LabPageModule[];
  criteria: Record<string, { id: string; label: string }[]>;
}

const modelLab = (id: string, title: string, texts: ScenarioText[], topics: string[]): LabDefinition => ({
  id,
  title,
  unit: 2,
  kind: 'model',
  moduleNoun: 'scenario',
  modules: texts.map((t) => ({ slug: t.slug, title: t.title, short: t.short, summary: t.summary, topics })),
  criteria: execCriteria(texts),
});

const winformsLab = (id: string, title: string, unit: number, texts: WinFormsText[]): LabDefinition => ({
  id,
  title,
  unit,
  kind: 'winforms',
  moduleNoun: 'scenario',
  modules: texts.map(({ slug, title, short, summary, topics }) => ({ slug, title, short, summary, topics })),
  criteria: winformsCriteria(texts),
});

export const LAB_DEFINITIONS: LabDefinition[] = [
  { id: 'L01', title: L01_TITLE, unit: 1, kind: 'captured', moduleNoun: 'module', modules: L01_MODULES, criteria: L01_CRITERIA },
  modelLab('L02', L02_TITLE, L02_TEXT, L02_TOPICS),
  modelLab('L03', L03_TITLE, L03_TEXT, L03_TOPICS),
  modelLab('L04', L04_TITLE, L04_TEXT, L04_TOPICS),
  modelLab('L05', L05_TITLE, L05_TEXT, L05_TOPICS),
  modelLab('L06', L06_TITLE, L06_TEXT, L06_TOPICS),
  modelLab('L07', L07_TITLE, L07_TEXT, L07_TOPICS),
  winformsLab('L08', L08_TITLE, 3, L08_TEXT),
  winformsLab('L09', L09_TITLE, 4, L09_TEXT),
  {
    id: 'L10',
    title: L10_TITLE,
    unit: 5,
    kind: 'database',
    moduleNoun: 'scenario',
    modules: L10_SCENARIOS.map(({ slug, title, short, summary, topics }) => ({ slug, title, short, summary, topics })),
    criteria: L10_CRITERIA,
  },
];

export const labDefinition = (id: string): LabDefinition => {
  const d = LAB_DEFINITIONS.find((l) => l.id === id);
  if (!d) throw new Error(`Unknown lab ${id}`);
  return d;
};

/** Every completion criterion of a lab, in order. */
export const labRequired = (id: string): string[] => {
  const d = labDefinition(id);
  return d.modules.flatMap((m) => d.criteria[m.slug].map((c) => c.id));
};
