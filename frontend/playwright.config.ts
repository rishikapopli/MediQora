import { defineConfig } from '@playwright/test'

/* Browser tests run the real site against a stubbed backend (see e2e/stub.ts), so they need no database or keys.
   One-time setup on a new computer: npx playwright install chromium */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  use: { baseURL: 'http://127.0.0.1:5180', trace: 'retain-on-failure' },
  webServer: { command: 'npx vite --port 5180 --strictPort --host 127.0.0.1 --bypass-lock', url: 'http://127.0.0.1:5180', reuseExistingServer: !process.env.CI },
})
