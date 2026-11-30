import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests',
  timeout: 90000,
  expect: { timeout: 15000 },
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  use: { baseURL: 'http://localhost:3000', channel: 'msedge', headless: true, viewport: { width: 1440, height: 1050 }, screenshot: 'only-on-failure', trace: 'off' },
});
