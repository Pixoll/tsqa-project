import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './workouts_udec_frontend/tests',
  timeout: 30000,
  retries: 1,
  use: {
    baseURL: 'http://localhost:5173',
    headless: true,
    screenshot: 'only-on-failure',
    trace: 'on-first-retry'
  }
});
