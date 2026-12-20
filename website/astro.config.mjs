// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { satteri } from '@astrojs/markdown-satteri';
import {
  codeMetaTransformer,
  inlineSvgDiagrams,
  lessonCallouts,
  lessonNoteLinks,
  stripNoteHeader,
} from './src/lib/markdown/lesson-plugins.mjs';
import { SITE_ORIGIN, BASE_PATH } from './src/config/deploy.mjs';
import { OUT_DIR, REVIEW_MODE } from './src/config/build-mode.mjs';
import { assessmentVisible, collectionVisible, labVisible, loadManifest } from './scripts/lib/content-sources.mjs';
import { recordBundledPackages } from './scripts/lib/bundled-packages.mjs';

// Pages that must never be offered to search engines (development samples, error page).
const NOINDEX = ['/dev/', '/404', '/quiz/'];

/**
 * Gated routes (Phase 1d). Lab and quiz pages live in src/routes/, not src/pages/, and are added
 * only to builds where content-sources.json makes them visible. A page that is not part of the
 * build is never compiled, so none of its components, data or scripts can reach the output
 * (a page in src/pages/ whose getStaticPaths returns [] still had its island scripts emitted).
 */
/** @returns {import('astro').AstroIntegration} */
function gatedRoutes() {
  const manifest = loadManifest();
  return {
    name: 'c403-gated-routes',
    hooks: {
      'astro:config:setup': ({ injectRoute }) => {
        if (labVisible(manifest, 'L01', REVIEW_MODE)) {
          injectRoute({ pattern: '/labs/[lab]', entrypoint: './src/routes/labs/[lab]/index.astro' });
          injectRoute({ pattern: '/labs/[lab]/[module]', entrypoint: './src/routes/labs/[lab]/[module].astro' });
        }
        // Execution-model and Windows Forms labs: each lab has its own static route, so one lab can be
        // approved for production without the other labs' pages or simulation code.
        for (const id of ['L02', 'L03', 'L04', 'L05', 'L06', 'L07', 'L08', 'L09', 'L10']) {
          if (!labVisible(manifest, id, REVIEW_MODE)) continue;
          const dir = id.toLowerCase();
          injectRoute({ pattern: `/labs/${dir}`, entrypoint: `./src/routes/labs/${dir}/index.astro` });
          injectRoute({ pattern: `/labs/${dir}/[scenario]`, entrypoint: `./src/routes/labs/${dir}/[scenario].astro` });
        }
        if (collectionVisible(manifest, 'practicals', REVIEW_MODE))
          injectRoute({ pattern: '/practicals/[practical]', entrypoint: './src/routes/practicals/[practical].astro' });
        if (collectionVisible(manifest, 'questions', REVIEW_MODE))
          injectRoute({ pattern: '/question-bank/[unit]', entrypoint: './src/routes/question-bank/[unit].astro' });
        if (collectionVisible(manifest, 'supplementary', REVIEW_MODE)) {
          injectRoute({ pattern: '/oop', entrypoint: './src/routes/oop/index.astro' });
          injectRoute({ pattern: '/oop/[module]', entrypoint: './src/routes/oop/[module].astro' });
        }
        if (collectionVisible(manifest, 'projects', REVIEW_MODE)) {
          injectRoute({ pattern: '/projects/student-management-system', entrypoint: './src/routes/projects/sms/index.astro' });
          injectRoute({ pattern: '/projects/student-management-system/[doc]', entrypoint: './src/routes/projects/sms/[doc].astro' });
        }
        const resources = collectionVisible(manifest, 'resources', REVIEW_MODE);
        const glossary = collectionVisible(manifest, 'glossary', REVIEW_MODE);
        if (resources || glossary) {
          injectRoute({ pattern: '/resources', entrypoint: './src/routes/resources/index.astro' });
          injectRoute({ pattern: '/resources/roadmap', entrypoint: './src/routes/resources/roadmap.astro' });
        }
        if (resources) {
          injectRoute({ pattern: '/resources/[group]', entrypoint: './src/routes/resources/[group]/index.astro' });
          injectRoute({ pattern: '/resources/[group]/[doc]', entrypoint: './src/routes/resources/[group]/[doc].astro' });
        }
        if (collectionVisible(manifest, 'ebook', REVIEW_MODE))
          injectRoute({ pattern: '/resources/ebook', entrypoint: './src/routes/resources/ebook.astro' });
        if (glossary) injectRoute({ pattern: '/resources/glossary', entrypoint: './src/routes/resources/glossary.astro' });
        if ((manifest.assessments ?? []).some((a) => assessmentVisible(manifest, a.id, REVIEW_MODE))) {
          injectRoute({ pattern: '/quiz', entrypoint: './src/routes/quiz/index.astro' });
          injectRoute({ pattern: '/quiz/[quiz]', entrypoint: './src/routes/quiz/[quiz].astro' });
        }
      },
    },
  };
}

export default defineConfig({
  site: SITE_ORIGIN,
  base: BASE_PATH,
  trailingSlash: 'always',
  outDir: `./${OUT_DIR}`,
  build: { format: 'directory' },
  integrations: [
    gatedRoutes(),
    react(),
    mdx(),
    // The local review build never gets a sitemap.
    ...(REVIEW_MODE
      ? []
      : [
          sitemap({
            filter: (page) => !NOINDEX.some((p) => new URL(page).pathname.startsWith(BASE_PATH.replace(/\/$/, '') + p)),
          }),
        ]),
  ],
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light-default', dark: 'github-dark-default' },
      defaultColor: false,
      transformers: [codeMetaTransformer],
    },
    processor: satteri({ mdastPlugins: [stripNoteHeader, inlineSvgDiagrams, lessonNoteLinks], hastPlugins: [lessonCallouts] }),
  },
  vite: {
    plugins: [tailwindcss(), recordBundledPackages(`./.astro/bundled-${OUT_DIR}.json`)],
    server: { fs: { allow: ['..'] } },
  },
});
