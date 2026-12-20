export const WEBSITE_DIR: string;
export const REPO_ROOT: string;
export const MANIFEST_PATH: string;
export const FORBIDDEN_SEGMENTS: string[];
export const FORBIDDEN_PATTERNS: RegExp[];
export interface ManifestEntry {
  collection: string;
  path: string;
  approved: boolean;
  approvedBy?: string;
  approvedOn?: string;
}
export interface Manifest {
  version: number;
  collections: Record<string, { root: string; extensions: string[] }>;
  entries: ManifestEntry[];
  labs?: LabEntry[];
  assessments?: AssessmentEntry[];
}
export interface AssessmentEntry {
  id: string;
  questions: string;
  answers: string;
  approved: boolean;
  approvedBy?: string;
  approvedOn?: string;
}
export interface LabEntry {
  id: string;
  approved: boolean;
  approvedBy?: string;
  approvedOn?: string;
}
export function loadManifest(file?: string): Manifest;
export function validateManifest(m: unknown, exists?: (p: string) => boolean): string[];
export function approvedPaths(m: Manifest, collection: string): string[];
export function reviewPaths(m: Manifest, collection: string): string[];
export function labVisible(m: Manifest, id: string, review: boolean): boolean;
export function assessmentVisible(m: Manifest, id: string, review: boolean): boolean;
export function collectionVisible(m: Manifest, collection: string, review: boolean): boolean;
