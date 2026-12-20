import manifestJson from '../../content-sources.json';
import { labVisible, type Manifest } from '../../scripts/lib/content-sources.mjs';
import { REVIEW_MODE } from '../config/build-mode.mjs';

// Imported (not read from disk) so the bundled page code does not depend on its own location.
const manifest = manifestJson as unknown as Manifest;

/**
 * True when this build may contain the lab's pages: every listed lab in the local
 * review build, only approved labs (content-sources.json "labs") in production.
 */
export const isLabBuilt = (id: string): boolean => labVisible(manifest, id, REVIEW_MODE);

/** Site path of a lab and of one of its modules. */
export const labPath = (id: string, module?: string): string => `labs/${id.toLowerCase()}/${module ? `${module}/` : ''}`;
