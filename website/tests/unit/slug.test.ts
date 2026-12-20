import { describe, expect, it } from 'vitest';
import syllabus from '../../../1_Syllabus/syllabus.json';
import { codeKey, lessonSlug, slugify } from '../../src/lib/slug';

describe('lesson slugs', () => {
  it('builds readable, stable URLs from code and official title', () => {
    expect(lessonSlug('1.3', 'Common Language Runtime')).toBe('1-3-common-language-runtime');
    expect(lessonSlug('1.10', 'Introduction of Visual Studio.Net - IDE')).toBe('1-10-introduction-of-visual-studio-net-ide');
    expect(lessonSlug('1.11', 'Appsettings.json')).toBe('1-11-appsettings-json');
    expect(slugify('C#.NET and the .NET Core')).toBe('c-sharp-net-and-the-net-core');
  });

  it('gives every official topic a unique slug', () => {
    const slugs = syllabus.units.flatMap((u) => u.topics.map((t) => `${u.number}/${lessonSlug(t.code, t.officialTitle)}`));
    expect(new Set(slugs).size).toBe(64);
    for (const s of slugs) expect(s).toMatch(/^\d\/\d-\d{1,2}-[a-z0-9-]+$/);
  });

  it('sorts topic codes numerically', () => {
    const codes = ['1.10', '1.2', '1.11', '1.1'];
    expect(codes.sort((a, b) => codeKey(a) - codeKey(b))).toEqual(['1.1', '1.2', '1.10', '1.11']);
  });
});
