import { defineConfig, devices } from '@playwright/test';

const API_PORT = 5055;
const CLIENT_PORT = 5174;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://localhost:${CLIENT_PORT}`,
    locale: 'en-GB',
    timezoneId: 'Asia/Karachi',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'api', testMatch: 'api.spec.js', use: { baseURL: `http://localhost:${API_PORT}` } },
    { name: 'desktop', testIgnore: 'api.spec.js', use: { ...devices['Desktop Chrome'] } },
    {
      name: 'tablet',
      testIgnore: 'api.spec.js',
      use: { ...devices['Desktop Chrome'], viewport: { width: 820, height: 1180 }, hasTouch: true },
    },
    { name: 'mobile', testIgnore: 'api.spec.js', use: { ...devices['Pixel 7'] } },
  ],
  webServer: [
    {
      command: 'node src/server.js',
      cwd: '../server',
      url: `http://localhost:${API_PORT}/api/health`,
      reuseExistingServer: false,
      env: {
        PORT: String(API_PORT),
        NODE_ENV: 'test',
        MONGO_URI: process.env.E2E_MONGO_URI || 'mongodb://127.0.0.1:27017/todo_e2e',
        JWT_SECRET: 'e2e-secret',
        CLIENT_URL: `http://localhost:${CLIENT_PORT}`,
      },
    },
    {
      command: `npx vite --port ${CLIENT_PORT} --strictPort`,
      url: `http://localhost:${CLIENT_PORT}`,
      reuseExistingServer: false,
      env: { API_PROXY_TARGET: `http://localhost:${API_PORT}` },
    },
  ],
});
