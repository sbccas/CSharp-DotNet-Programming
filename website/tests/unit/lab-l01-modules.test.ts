import { describe, expect, it } from 'vitest';
import { labVisible, loadManifest, validateManifest } from '../../scripts/lib/content-sources.mjs';
import { buildClrTour, CLR_COMPONENTS, CLR_LINKS } from '../../src/labs/l01/clr';
import { clsAlternative, filterCts, parseWarnings, sizeText } from '../../src/labs/l01/cts';
import { ctsReport, examples, type ExampleId } from '../../src/labs/l01/data';
import { ilToLine, lineToIl, ownMethods } from '../../src/labs/l01/il';
import { differences, LANGUAGES, summarize } from '../../src/labs/l01/languages';
import { labModulesForTopic, MODULES } from '../../src/labs/l01/modules';
import { explainOpcode } from '../../src/labs/l01/opcodes';
import { REF } from '../../src/labs/l01/references';
import { recorded } from './approvals';

const ALL = Object.keys(examples) as ExampleId[];

describe('captured evidence', () => {
  it('every example records how it was captured and has output', () => {
    for (const id of ALL) {
      const ex = examples[id];
      expect(ex.capturedWith.sdk).toMatch(/^10\.0\.\d+$/);
      expect(ex.build.targetFramework).toBe('net10.0');
      expect(ex.build.configuration).toBe('Release');
      expect(ex.output.length).toBeGreaterThan(0);
      expect(ex.assemblies.length).toBeGreaterThan(0);
    }
  });
  it('native listings contain no raw memory addresses', () => {
    for (const id of ALL) {
      const n = examples[id].native;
      if (n) expect(n.listing).not.toMatch(/0x[0-9A-Fa-f]{9,}/);
    }
  });
  it('has an explanation for every opcode in the captured IL', () => {
    const ops = new Set(ALL.flatMap((id) => ownMethods(examples[id]).flatMap((m) => (m.method.il ?? []).map((i) => i.opcode))));
    const missing = [...ops].filter((o) => !explainOpcode(o));
    expect(missing).toEqual([]);
  });
});

describe('source and IL synchronisation', () => {
  const main = ownMethods(examples.method).find((m) => m.method.name === 'Main')!;
  it('maps each IL instruction to its source line', () => {
    const map = ilToLine(main.method);
    expect(map.get('IL_0000')).toBe(13);
    expect(map.get('IL_001a')).toBe(14);
  });
  it('maps a source line back to its IL instructions', () => {
    expect(lineToIl(main.method, 13)).toEqual(['IL_0000', 'IL_0002', 'IL_0003', 'IL_0008']);
    expect(lineToIl(main.method, 3)).toEqual([]);
  });
  it('lineToIl and ilToLine agree for every method of every example', () => {
    for (const id of ALL)
      for (const m of ownMethods(examples[id])) {
        const map = ilToLine(m.method);
        for (const [off, line] of map) if (line !== null) expect(lineToIl(m.method, line)).toContain(off);
      }
  });
});

describe('CTS and CLS', () => {
  it('captured 17 built-in types, two of them reference types', () => {
    expect(ctsReport.types).toHaveLength(17);
    expect(filterCts(ctsReport.types, 'reference').map((r) => r.keyword)).toEqual(['string', 'object']);
    expect(filterCts(ctsReport.types, 'value')).toHaveLength(15);
  });
  it('finds exactly the non-CLS-compliant types and has a documented alternative for each', () => {
    const non = filterCts(ctsReport.types, 'not-cls');
    expect(non.map((r) => r.keyword)).toEqual(['sbyte', 'ushort', 'uint', 'ulong', 'nuint']);
    for (const r of non) expect(clsAlternative(r.type)).toBeTruthy();
  });
  it('describes sizes', () => {
    const t = (k: string) => ctsReport.types.find((r) => r.keyword === k)!;
    expect(sizeText(t('int'))).toBe('4 bytes');
    expect(sizeText(t('bool'))).toBe('1 byte');
    expect(sizeText(t('nint'))).toMatch(/platform-dependent/);
  });
  it('parses the captured compiler warnings to lines', () => {
    const w = parseWarnings(examples.cls.build.warnings);
    expect(w.map((x) => [x.code, x.line])).toEqual([
      ['CS3005', 11],
      ['CS3001', 17],
    ]);
    const lines = examples.cls.files[0].text.split('\n');
    expect(lines[10]).toContain('Marks');
    expect(lines[16]).toContain('uint');
  });
});

describe('multi-language view', () => {
  it('summarises the three captured languages', () => {
    const [cs, vb, fs] = LANGUAGES.map((l) => summarize(l.id));
    expect(cs.addOpcodes).toEqual(['ldarg.0', 'ldarg.1', 'add', 'ret']);
    expect(vb.addOpcodes).toEqual(['ldarg.0', 'ldarg.1', 'add.ovf', 'ret']);
    expect(cs.entryCallsAdd && vb.entryCallsAdd).toBe(true);
    expect(fs.entryCallsAdd).toBe(false);
    expect(vb.references).toContain('Microsoft.VisualBasic.Core');
    expect(fs.references).toContain('FSharp.Core');
  });
  it('derives the differences from the captures', () => {
    const d = differences().join(' ');
    expect(d).toContain('add.ovf');
    expect(d).toContain('inlined');
    expect(d).toContain('Total = 42');
  });
});

describe('CLR explorer', () => {
  it('tour visits every component once, in run order', () => {
    const tour = buildClrTour();
    expect(tour.map((s) => s.state.component)).toEqual(['host', 'loader', 'types', 'jit', 'execution', 'memory', 'gc', 'exceptions']);
    expect(new Set(tour.map((s) => s.id)).size).toBe(tour.length);
  });
  it('links only refer to known components and every component has references', () => {
    const ids = new Set(CLR_COMPONENTS.map((c) => c.id));
    for (const l of CLR_LINKS) expect(ids.has(l.from) && ids.has(l.to)).toBe(true);
    for (const c of CLR_COMPONENTS) expect(c.references.length).toBeGreaterThan(0);
  });
});

describe('modules, topics and references', () => {
  it('has five modules with unique slugs and valid Unit 1 topic ids', () => {
    expect(MODULES.map((m) => m.slug)).toEqual(['compilation', 'clr', 'cts-cls', 'languages', 'assembly-il']);
    for (const m of MODULES) for (const t of m.topics) expect(t).toMatch(/^c403-u1-t0[1-7]$/);
  });
  it('every L01 topic (1.1 to 1.7) has at least one module', () => {
    for (let i = 1; i <= 7; i++) expect(labModulesForTopic(`c403-u1-t0${i}`).length).toBeGreaterThan(0);
    expect(labModulesForTopic('c403-u1-t11')).toEqual([]);
  });
  it('references are Microsoft Learn or Ecma over https', () => {
    for (const r of Object.values(REF)) expect(r.url).toMatch(/^https:\/\/(learn\.microsoft\.com|ecma-international\.org)\//);
  });
});

describe('lab publication control', () => {
  it('the repository manifest lists L01 to L10, approved only on record', () => {
    const m = loadManifest();
    expect(validateManifest(m)).toEqual([]);
    expect(m.labs!.map((l) => l.id)).toEqual(['L01', 'L02', 'L03', 'L04', 'L05', 'L06', 'L07', 'L08', 'L09', 'L10']);
    for (const { id, approved } of m.labs!) {
      expect(approved, id).toBe(recorded(id));
      expect(labVisible(m, id, false)).toBe(recorded(id));
      expect(labVisible(m, id, true)).toBe(true);
    }
  });
  it('rejects invalid lab entries', () => {
    const base = { version: 1, collections: {}, entries: [] };
    expect(validateManifest({ ...base, labs: [{ id: 'X1', approved: false }] }, () => true)).toEqual([
      'labs[0] (X1): id must look like L01',
    ]);
    expect(validateManifest({ ...base, labs: [{ id: 'L01', approved: true }] }, () => true)[0]).toMatch(/approvedBy/);
    expect(
      validateManifest(
        {
          ...base,
          labs: [
            { id: 'L01', approved: false },
            { id: 'L01', approved: false },
          ],
        },
        () => true,
      )[0],
    ).toMatch(/duplicate/);
    expect(
      validateManifest({ ...base, labs: [{ id: 'L01', approved: true, approvedBy: 'Faculty', approvedOn: '2027-01-10' }] }, () => true),
    ).toEqual([]);
  });
  it('an approved lab is built in production', () => {
    const m = {
      version: 1,
      collections: {},
      entries: [],
      labs: [{ id: 'L01', approved: true, approvedBy: 'Faculty', approvedOn: '2027-01-10' }],
    };
    expect(labVisible(m, 'L01', false)).toBe(true);
  });
});

describe('Lab L01 completion criteria (Phase 1d)', async () => {
  const { L01_CRITERIA, L01_REQUIRED } = await import('../../src/labs/l01/completion');
  const { CRITERION_ID } = await import('../../src/lib/progress/schema');
  const { MODULES } = await import('../../src/labs/l01/modules');
  it('every module has at least one action-based criterion with a valid, unique id', () => {
    for (const m of MODULES) expect(L01_CRITERIA[m.slug].length).toBeGreaterThan(0);
    for (const id of L01_REQUIRED) {
      expect(id).toMatch(CRITERION_ID);
      expect(id.split(':')[0]).toBeOneOf(MODULES.map((m) => m.slug));
    }
    expect(new Set(L01_REQUIRED).size).toBe(L01_REQUIRED.length);
  });
  it('covers the final journey step, all 8 CLR components, both CLS warnings, 3 languages and both IL sync directions', () => {
    expect(L01_CRITERIA.compilation.map((c) => c.id)).toEqual(['compilation:journey-end']);
    expect(L01_CRITERIA.clr).toHaveLength(8);
    expect(L01_CRITERIA['cts-cls'].map((c) => c.id)).toEqual(['cts-cls:warning-cs3005', 'cts-cls:warning-cs3001']);
    expect(L01_CRITERIA.languages).toHaveLength(3);
    expect(L01_CRITERIA['assembly-il']).toHaveLength(2);
    expect(L01_REQUIRED).toHaveLength(16);
  });
});
