import { describe, expect, it } from 'vitest';
import { joinBase, stripBase } from '../../src/lib/base';

const BASE = '/CSharp-DotNet-Programming/';

describe('joinBase', () => {
  it('joins paths under the project base', () => {
    expect(joinBase(BASE)).toBe(BASE);
    expect(joinBase(BASE, 'syllabus/')).toBe('/CSharp-DotNet-Programming/syllabus/');
    expect(joinBase(BASE, '/unit-1/')).toBe('/CSharp-DotNet-Programming/unit-1/');
  });
  it('tolerates a base without trailing slash', () => {
    expect(joinBase('/CSharp-DotNet-Programming', 'labs/')).toBe('/CSharp-DotNet-Programming/labs/');
  });
});

describe('stripBase', () => {
  it('returns site-relative paths', () => {
    expect(stripBase(BASE, '/CSharp-DotNet-Programming/')).toBe('/');
    expect(stripBase(BASE, '/CSharp-DotNet-Programming')).toBe('/');
    expect(stripBase(BASE, '/CSharp-DotNet-Programming/unit-3/')).toBe('/unit-3/');
  });
});
