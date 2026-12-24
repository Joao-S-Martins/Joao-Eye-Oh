// Checks the photo stories on every screen shape: npm run test:layout
// (build first; it tests what's in dist/).
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests',
  testMatch: '*.spec.ts',
  fullyParallel: true,
  workers: '50%',
  reporter: 'line',
  use: { baseURL: 'http://localhost:4331' },
  webServer: { command: 'npx astro preview --port 4331', port: 4331, reuseExistingServer: true },
  projects: [
    { name: 'iphone', use: devices['iPhone 15'] },
    { name: 'iphone-sideways', use: devices['iPhone 15 landscape'] },
    { name: 'ipad', use: devices['iPad (gen 11)'] },
    { name: 'ipad-sideways', use: devices['iPad (gen 11) landscape'] },
    { name: 'android', use: devices['Pixel 7'] },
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
