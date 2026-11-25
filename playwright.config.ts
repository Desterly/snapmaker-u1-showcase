import { defineConfig } from '@playwright/test';
process.env.PLAYWRIGHT_BROWSERS_PATH ??= '/tmp/showcase-browsers';
export default defineConfig({
  testDir: 'tests/browser', fullyParallel: false, workers: 1,
  use: { baseURL: 'http://127.0.0.1:4173', browserName: 'chromium', headless: true, screenshot: 'only-on-failure', trace: 'retain-on-failure' },
  webServer: { command: 'node scripts/dev-server.mjs', url: 'http://127.0.0.1:4173', reuseExistingServer: !process.env.CI }
});
