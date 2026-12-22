import { defineConfig, devices } from '@playwright/test';

// BASE_URL=https://... runs the suite against a deployed site instead of a local build.
const remote = process.env.BASE_URL;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  reporter: [['list']],
  use: {
    baseURL: remote ?? 'http://localhost:4322',
    trace: 'off',
  },
  projects: [
    { name: 'phone', use: { ...devices['Pixel 7'], browserName: 'chromium' } },
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
  ],
  webServer: remote
    ? undefined
    : {
        command: 'npx astro preview --port 4322 --ignore-lock',
        url: 'http://localhost:4322',
        reuseExistingServer: true,
      },
});
