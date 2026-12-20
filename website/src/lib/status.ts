/** Publication lifecycle shared by topics, lessons, labs and practicals. */
export const STATUSES = ['planned', 'draft', 'in-review', 'approved', 'published'] as const;
export type Status = (typeof STATUSES)[number];

export const STATUS_LABEL: Record<Status, string> = {
  planned: 'Planned',
  draft: 'Draft',
  'in-review': 'In review',
  approved: 'Approved',
  published: 'Published',
};

/** Only published material is shown to learners as available. */
export function isAvailable(status: Status): boolean {
  return status === 'published';
}

export function isStatus(value: unknown): value is Status {
  return typeof value === 'string' && (STATUSES as readonly string[]).includes(value);
}

export type StatusSummary = Record<Status, number> & { total: number };

export function summarize(statuses: Status[]): StatusSummary {
  const s = { planned: 0, draft: 0, 'in-review': 0, approved: 0, published: 0, total: 0 };
  for (const st of statuses) {
    s[st] += 1;
    s.total += 1;
  }
  return s;
}

/** Honest one-line summary of lesson availability, e.g. "11 lessons in draft, awaiting faculty review". */
export function describeProgress(s: StatusSummary): string {
  const parts: string[] = [];
  if (s.published) parts.push(`${s.published} published`);
  if (s.approved) parts.push(`${s.approved} approved, not yet published`);
  if (s['in-review']) parts.push(`${s['in-review']} in faculty review`);
  if (s.draft) parts.push(`${s.draft} in draft`);
  if (s.planned) parts.push(`${s.planned} planned`);
  if (!s.published && !s.approved && !s['in-review'] && !s.draft) return 'Lessons planned · not yet published';
  return `Lessons: ${parts.join(', ')}`;
}
