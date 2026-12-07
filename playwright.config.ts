import { defineConfig, devices } from '@playwright/test';

const loopbackBypass = ['127.0.0.1', 'localhost'];
const currentNoProxy = (process.env.NO_PROXY || process.env.no_proxy || '')
  .split(',')
  .map((item) => item.trim())
  .filter(Boolean);
for (const host of loopbackBypass) {
  if (!currentNoProxy.includes(host)) {
    currentNoProxy.push(host);
  }
}
process.env.NO_PROXY = currentNoProxy.join(',');
process.env.no_proxy = currentNoProxy.join(',');

const PORT = 3000;
const BASE_URL = `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [['list']],
  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'desktop-chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'mobile-chromium',
      use: { ...devices['Pixel 7'] },
    },
  ],
  webServer: {
    command: 'npm run start',
    url: `${BASE_URL}/api/health`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
