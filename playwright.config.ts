// Checks the site on every screen shape: npm run test:layout
// It builds the site with drafts, so every section has something in it.
import { defineConfig, devices } from '@playwright/test';

// Layout is the same at any pixel density, and drawing at 1x is much faster.
const plain = { deviceScaleFactor: 1 };

export default defineConfig({
  testDir: 'tests',
  testMatch: '*.spec.ts',
  fullyParallel: true,
  workers: '75%',
  // GitHub's computers are slow at times. A test that needs its retry is listed as flaky.
  retries: process.env.CI ? 1 : 0,
  reporter: 'line',
  use: { baseURL: 'http://localhost:4331' },
  webServer: {
    command: 'npx astro preview --port 4331 --outDir dist-drafts',
    port: 4331,
    reuseExistingServer: true,
  },
  projects: [
    { name: 'iphone', use: { ...devices['iPhone 15'], ...plain } },
    { name: 'iphone-sideways', use: { ...devices['iPhone 15 landscape'], ...plain } },
    { name: 'ipad', use: { ...devices['iPad (gen 11)'], ...plain } },
    { name: 'ipad-sideways', use: { ...devices['iPad (gen 11) landscape'], ...plain } },
    { name: 'android', use: { ...devices['Pixel 7'], ...plain } },
    {
      name: 'laptop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'laptop-firefox',
      use: { ...devices['Desktop Firefox'], viewport: { width: 1280, height: 720 } },
    },
  ],
});
