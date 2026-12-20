import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/** WCAG 2.2 contrast checks for the design tokens in src/styles/global.css. */
const css = readFileSync(new URL('../../src/styles/global.css', import.meta.url), 'utf8');
const block = (selector: string) => css.slice(css.indexOf(`${selector} {`), css.indexOf('}', css.indexOf(`${selector} {`)));
const tokens = (sel: string) => Object.fromEntries([...block(sel).matchAll(/--([\w-]+):\s*(#[0-9a-f]{6});/gi)].map((m) => [m[1], m[2]]));

const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const ratio = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

// [foreground, background, minimum ratio]
const PAIRS: [string, string, number][] = [
  ['text', 'bg', 7],
  ['text', 'surface', 7],
  ['text-muted', 'bg', 4.5],
  ['text-muted', 'surface', 4.5],
  ['text-muted', 'surface-2', 4.5],
  ['primary', 'bg', 4.5],
  ['primary', 'surface', 4.5],
  ['primary', 'primary-soft', 4.5],
  ['on-primary', 'primary', 4.5],
  ['secondary', 'secondary-soft', 4.5],
  ['accent', 'accent-soft', 4.5],
  ['accent', 'surface', 4.5],
  ['success', 'success-soft', 4.5],
  ['warning', 'warning-soft', 4.5],
  ['danger', 'danger-soft', 4.5],
  ['text', 'warning-soft', 4.5],
  ['focus', 'bg', 3],
  ['border-strong', 'surface', 1.4],
];

for (const theme of [':root', "[data-theme='dark']"]) {
  describe(`contrast: ${theme === ':root' ? 'light' : 'dark'} theme`, () => {
    const t = tokens(theme);
    it.each(PAIRS)('%s on %s >= %s:1', (fg, bg, min) => {
      expect(t[fg], fg).toBeDefined();
      expect(t[bg], bg).toBeDefined();
      expect(ratio(t[fg], t[bg])).toBeGreaterThanOrEqual(min);
    });
  });
}

describe('contrast: light code tokens', () => {
  const t = tokens(':root');
  const overrides = [...css.matchAll(/--shiki-light:(#[0-9A-F]{6})' i\] \{\s*--shiki-light: (#[0-9a-f]{6}) !important;/g)];
  it('overrides the two marginal github-light-default colours', () => {
    expect(overrides.map((m) => m[1]).sort()).toEqual(['#6E7781', '#8250DF']);
  });
  // A token can sit over the code panel, the page background (scrolled text) or a tinted surface.
  it.each(overrides.map((m) => [m[1], m[2]]))('replacement for %s reaches 4.5:1 on every light surface', (_from, to) => {
    for (const bg of ['surface', 'bg', 'surface-2']) expect(ratio(to, t[bg]), bg).toBeGreaterThanOrEqual(4.5);
  });
});
