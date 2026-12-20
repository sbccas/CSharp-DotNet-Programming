// Build modes.
//  - production (default): only content approved in content-sources.json is built;
//    this is the build that could one day be deployed.
//  - review (LAB_BUILD_MODE=review, via `npm run build:review`): local-only build for
//    faculty review. It also renders listed draft / in-review lessons and the
//    development samples, marks every page noindex and writes to dist-review/.
export const REVIEW_MODE = process.env.LAB_BUILD_MODE === 'review';
export const OUT_DIR = REVIEW_MODE ? 'dist-review' : 'dist';
