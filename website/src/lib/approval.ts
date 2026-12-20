import manifestJson from '../../content-sources.json';
import type { Manifest } from '../../scripts/lib/content-sources.mjs';

/**
 * What faculty have approved, read from content-sources.json, so "draft" wording disappears only together with a
 * recorded approval (docs/tools/apply-approval.mjs). A release export keeps only approved entries in the manifest.
 */
const manifest = manifestJson as unknown as Manifest;
const every = (list: { approved?: boolean }[]) => list.length > 0 && list.every((e) => e.approved === true);

export const collectionApproved = (name: string): boolean => every(manifest.entries.filter((e) => e.collection === name));
export const labApproved = (id: string): boolean => manifest.labs?.find((l) => l.id === id)?.approved === true;
export const labsApproved = every(manifest.labs ?? []);
export const assessmentApproved = (id: string): boolean => manifest.assessments?.find((a) => a.id === id)?.approved === true;
export const assessmentsApproved = every(manifest.assessments ?? []);
export const everythingApproved = every([...manifest.entries, ...(manifest.labs ?? []), ...(manifest.assessments ?? [])]);
