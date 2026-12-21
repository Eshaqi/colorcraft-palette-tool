import { defineConfig, devices } from '@playwright/test';

// The site lives at /colorcraft-palette-tool/ on GitHub Pages. Tests run against the real
// production build served under that same path, so a wrong base path fails here
// instead of in production.
const basePath = process.env.BASE_PATH ?? '/colorcraft-palette-tool/';
const port = 4173;
const siteUrl = `http://localhost:${port}${basePath}`;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI
    ? [['github'], ['html', { open: 'never' }]]
    : [['list']],
  use: {
    baseURL: siteUrl,
    trace: 'on-first-retry',
    // Keeps tests predictable: no cached files from the PWA service worker.
    serviceWorkers: 'block',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    // In CI the workflow has already built the site, so only serve it.
    // On your machine, build first so the tests never use a stale build.
    command: process.env.CI
      ? `npm run preview -- --port ${port} --strictPort`
      : `npm run build && npm run preview -- --port ${port} --strictPort`,
    url: siteUrl,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: { BASE_PATH: basePath },
  },
});
