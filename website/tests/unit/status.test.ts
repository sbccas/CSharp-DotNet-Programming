import { describe, expect, it } from 'vitest';
import { isAvailable, isStatus, STATUSES, summarize } from '../../src/lib/status';

describe('status lifecycle', () => {
  it('has five ordered stages', () => {
    expect(STATUSES).toEqual(['planned', 'draft', 'in-review', 'approved', 'published']);
  });
  it('treats only published material as available', () => {
    expect(STATUSES.filter(isAvailable)).toEqual(['published']);
  });
  it('validates and summarises', () => {
    expect(isStatus('draft')).toBe(true);
    expect(isStatus('done')).toBe(false);
    expect(summarize(['planned', 'planned', 'published'])).toMatchObject({ planned: 2, published: 1, total: 3 });
  });
});
