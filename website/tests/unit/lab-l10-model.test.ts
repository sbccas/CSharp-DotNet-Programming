import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { REPO_ROOT } from '../../scripts/lib/content-sources.mjs';
import { cleanInput, L10_CRITERIA, L10_REQUIRED, SCENARIOS, scenario, STUDENTS } from '../../src/labs/l10/model';
import { getUnit } from '../../src/lib/syllabus';

const run = (slug: string, choice: string, value = 0) => scenario(slug).trace({ choice, value }).at(-1)!.state;

describe('Lab L10 model', () => {
  it('has fifteen scenarios with unique slugs, two criteria each and official topics', () => {
    expect(SCENARIOS).toHaveLength(15);
    expect(new Set(SCENARIOS.map((s) => s.slug)).size).toBe(15);
    expect(L10_REQUIRED).toHaveLength(30);
    expect(Object.keys(L10_CRITERIA)).toHaveLength(15);
    const official = new Set(getUnit(5)!.topics.map((t) => t.id));
    for (const s of SCENARIOS) for (const t of s.topics) expect(official.has(t), `${s.slug} ${t}`).toBe(true);
  });

  it.each(SCENARIOS)('$slug: every trace is deterministic, points at real code lines and keeps step ids unique', (s) => {
    for (const c of s.choices) {
      const input = cleanInput(s, c.id, s.number?.def ?? 0);
      const code = s.code(input);
      const steps = s.trace(input);
      expect(steps).toEqual(s.trace(input));
      expect(new Set(steps.map((x) => x.id)).size).toBe(steps.length);
      for (const step of steps) expect(step.state.line).toBeGreaterThanOrEqual(-1);
      for (const step of steps) expect(step.state.line, `${s.slug} ${step.title}`).toBeLessThan(code.length);
      expect(steps.at(-1)!.state.result.length).toBeGreaterThan(0);
    }
    expect(s.predict.options[s.predict.answer]).toBeDefined();
  });

  it('bounds inputs and ignores unknown choices', () => {
    const s = scenario('update');
    expect(cleanInput(s, "102'; DROP TABLE", 9999)).toEqual({ choice: '102', value: 150 });
    expect(cleanInput(s, '999', Number.NaN)).toEqual({ choice: '999', value: 72 });
  });

  it('never changes the shared sample data', () => {
    const before = JSON.stringify(STUDENTS);
    run('insert', 'Sara Rana', 201);
    run('update', '102', 80);
    run('delete', '106');
    expect(JSON.stringify(STUDENTS)).toBe(before);
  });

  it('separates memory from the database and restores balances on rollback', () => {
    expect(run('adapter-dataset', 'no-update').database.rows[1]![3]).toBe('64.00');
    expect(run('adapter-dataset', 'update').database.rows[1]![3]).toBe('70.00');
    expect(run('datatable', 'accept').database).toEqual(STUDENTS);
    expect(run('transaction', 'fail', 100).database.rows).toEqual([
      ['1', '500.00'],
      ['2', '0.00'],
    ]);
    expect(run('transaction', 'ok', 100).database.rows).toEqual([
      ['1', '400.00'],
      ['2', '100.00'],
    ]);
  });

  it('uses the same sample rows as the practice database script', () => {
    const sql = readFileSync(path.join(REPO_ROOT, '3_Projects_Presentations/Practical_Programs/Unit-5/_database/school-setup.sql'), 'utf8');
    for (const [roll, name] of STUDENTS.rows) expect(sql).toMatch(new RegExp(`${roll},\\s*N?'${name}'`));
  });

  it('has a real database comparison with no failure', () => {
    const report = readFileSync(path.join(REPO_ROOT, 'docs', 'verification', 'lab-l10-net8.md'), 'utf8');
    for (const s of SCENARIOS) expect(report).toContain(`| ${s.slug} (`);
    expect(report).not.toMatch(/\| FAIL \|/);
  });
});
