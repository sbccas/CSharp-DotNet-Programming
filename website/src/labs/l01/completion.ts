/**
 * Lab L01 completion criteria (Phase 1d). Opening a module never completes it: each criterion
 * is an action the student performs. A module is complete when all its criteria are met; the
 * lab is complete when all five modules are complete. Documented in docs/PROGRESS_AND_QUIZ.md.
 */
import { CLR_COMPONENTS } from './clr';
import { parseWarnings } from './cts';
import { examples } from './data';
import { LANGUAGES } from './languages';
import { MODULES } from './modules';

export interface LabCriterion {
  id: string;
  label: string;
}

const clsWarnings = parseWarnings(examples.cls.build.warnings);

export const L01_CRITERIA: Record<string, LabCriterion[]> = {
  compilation: [{ id: 'compilation:journey-end', label: 'Follow a program to the last step of its journey' }],
  clr: CLR_COMPONENTS.map((c) => ({ id: `clr:component-${c.id}`, label: `View the ${c.name} component` })),
  'cts-cls': clsWarnings.map((w) => ({ id: `cts-cls:warning-${w.code.toLowerCase()}`, label: `Select compiler warning ${w.code}` })),
  languages: LANGUAGES.map((l) => ({ id: `languages:language-${l.id}`, label: `View the ${l.label} program` })),
  'assembly-il': [
    { id: 'assembly-il:source-to-il', label: 'Select a source line to see its CIL' },
    { id: 'assembly-il:il-to-source', label: 'Select a CIL instruction to see its source line' },
  ],
};

export const L01_REQUIRED: string[] = MODULES.flatMap((m) => L01_CRITERIA[m.slug].map((c) => c.id));

export const clsCriterion = (code: string): string => `cts-cls:warning-${code.toLowerCase()}`;
