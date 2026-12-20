import { defineConfig, devices } from '@playwright/test';
import { released } from './tests/e2e/release-state';

/**
 * Browser smoke and accessibility tests against the production build served
 * under the real base path (astro preview). Set PW_CHROME_PATH to use an
 * installed Chrome instead of Playwright's downloaded Chromium.
 */
const executablePath = process.env.PW_CHROME_PATH || undefined;
const PORT = 4321;

export default defineConfig({
  testDir: 'tests/e2e',
  // Gating specs describe the unpublished state.
  testIgnore: released ? ['**/*-gating.spec.ts'] : [],
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://127.0.0.1:${PORT}/CSharp-DotNet-Programming/`,
    trace: 'retain-on-failure',
    launchOptions: { executablePath },
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 }, launchOptions: { executablePath } } },
    { name: 'mobile', use: { ...devices['Pixel 7'], viewport: { width: 360, height: 780 }, launchOptions: { executablePath } } },
  ],
  webServer: {
    command: `node scripts/serve-dist.mjs ${PORT}`,
    url: `http://127.0.0.1:${PORT}/CSharp-DotNet-Programming/`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
