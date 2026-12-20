import { defineConfig, devices } from '@playwright/test';

/**
 * Tests for the LOCAL REVIEW build (npm run build:review -> dist-review/), which
 * renders draft and in-review lessons for faculty review. Never deployed.
 * Set PW_CHROME_PATH to use an installed Chrome instead of Playwright's Chromium.
 */
const executablePath = process.env.PW_CHROME_PATH || undefined;
const PORT = 4322;

export default defineConfig({
  testDir: 'tests/e2e-review',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never', outputFolder: 'playwright-report-review' }]] : 'list',
  use: {
    baseURL: `http://127.0.0.1:${PORT}/CSharp-DotNet-Programming/`,
    trace: 'retain-on-failure',
    launchOptions: { executablePath },
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 }, launchOptions: { executablePath } } },
    { name: 'wide', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 }, launchOptions: { executablePath } } },
    { name: 'mobile', use: { ...devices['Pixel 7'], viewport: { width: 360, height: 780 }, launchOptions: { executablePath } } },
  ],
  webServer: {
    command: `node scripts/serve-dist.mjs --review ${PORT}`,
    url: `http://127.0.0.1:${PORT}/CSharp-DotNet-Programming/`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
