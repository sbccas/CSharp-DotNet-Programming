import { describe, expect, it } from 'vitest';
import { L08_TEXT } from '../../src/labs/l08/meta';
import { winformsRequired } from '../../src/labs/winforms/completion';
import { L09_TEXT } from '../../src/labs/l09/meta';
import { L08 } from '../../src/labs/winforms/l08';
import { L09 } from '../../src/labs/winforms/l09';
import { act, clean, generateCode, initialState, literal, replay, setProp, validIdentifier } from '../../src/labs/winforms/model';

const scenario = (slug: string) => L08.find((s) => s.slug === slug)!;
const labs = [
  { id: 'L08', scenarios: L08, texts: L08_TEXT },
  { id: 'L09', scenarios: L09, texts: L09_TEXT },
];

describe('Windows Forms lab model', () => {
  it('escapes text so that it stays inside a C# string literal', () => {
    expect(literal('a"b\\c\nd')).toBe('"a\\"b\\\\c\\nd"');
    expect(literal('x y\u0000')).toBe('"x\\u2028y\\u0000"');
    const s = scenario('button');
    const code = generateCode(s, setProp(s, initialState(s), 'Text', '"); Environment.Exit(1); //').values);
    expect(code).toContain('btnSave.Text = "\\"); Environment.Exit(1); //";');
  });

  it('accepts only identifiers as control names', () => {
    for (const ok of ['btnSave', '_x1']) expect(validIdentifier(ok)).toBe(true);
    for (const bad of ['', '1a', 'a b', 'class', 'x;y', 'a'.repeat(31)]) expect(validIdentifier(bad)).toBe(false);
    const s = scenario('button');
    expect(generateCode(s, initialState(s).values, 'x; y')).toContain('private Button btnSave');
    expect(generateCode(s, initialState(s).values, 'btnGo')).toContain('btnGo.Click += btnGo_Click;');
  });

  it('bounds numbers and ignores unacceptable input', () => {
    const width = scenario('button').props.find((p) => p.name === 'Width')!;
    expect(clean(width, 9999)).toBe(320);
    expect(clean(width, '1e9')).toBeUndefined();
    const s = scenario('button');
    const state = initialState(s);
    expect(setProp(s, state, 'Width', 'abc')).toBe(state);
    expect(setProp(s, state, 'Nope', 1)).toBe(state);
    expect(setProp(s, state, 'Text', 'Save')).toBe(state);
  });

  it('gives a disabled button no Click event', () => {
    const s = scenario('button');
    const state = setProp(s, initialState(s), 'Enabled', false);
    expect(act(s, state, 'click').log.filter((l) => l.event === 'Click')).toHaveLength(0);
  });

  it('keeps the scroll bar value inside Maximum', () => {
    const s = scenario('scrollbar');
    const state = replay(s, ['set:Value=80', 'set:Maximum=50']);
    expect(state.values.Value).toBe(50);
    expect(state.log.map((l) => l.event)).toEqual(['ValueChanged', 'ValueChanged']);
  });

  it('refuses dialog answers while no dialog is open', () => {
    const s = scenario('messagebox-inputbox');
    const state = initialState(s);
    expect(act(s, state, 'answer', 'Yes')).toBe(state);
    expect(act(s, act(s, state, 'click'), 'answer', 'Yes').result).toBe('DialogResult: Yes');
  });
});

describe.each(labs)('$id demonstrations', ({ id, scenarios, texts }) => {
  it('match the lab metadata, one per official topic, in order', () => {
    expect(scenarios.map((s) => s.slug)).toEqual(texts.map((t) => t.slug));
    expect(scenarios.map((s) => s.topic)).toEqual(texts.map((t) => t.topics[0]));
    if (id === 'L09') expect(new Set(texts.flatMap((t) => t.topics)).size).toBe(13);
    if (id === 'L08') expect(scenarios.map((s) => s.topic)).toEqual(texts.map((_, i) => `c403-u3-t${String(i + 1).padStart(2, '0')}`));
  });

  it('can all be completed: an event can be raised and the prediction has an answer', () => {
    for (const s of scenarios) {
      expect(s.predict.options[s.predict.answer], s.slug).toBeDefined();
      expect(
        s.checks.some((ops) => replay(s, ops).log.length > 0),
        s.slug,
      ).toBe(true);
    }
    expect(winformsRequired(texts).length).toBeGreaterThanOrEqual(texts.length * 2);
  });

  it('generate code with a handler for every listed event', () => {
    for (const s of scenarios) {
      const code = generateCode(s, initialState(s).values);
      for (const e of Object.keys(s.events)) expect(code, `${s.slug} ${e}`).toContain(`.${e} += `);
      expect(code, s.slug).not.toContain('{c}');
      expect(code, s.slug).not.toContain('{v}');
    }
  });
});
