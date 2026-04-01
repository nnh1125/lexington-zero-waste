import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { defineConfig, devices } from '@playwright/test';

const dotenvOpts = { quiet: true } as const;
const envFile = path.resolve(__dirname, '.env');
const envLocalFile = path.resolve(__dirname, '.env.local');
const loadDotenvFiles = process.env.GITHUB_ACTIONS !== 'true';
if (loadDotenvFiles) {
  if (fs.existsSync(envFile)) {
    dotenv.config({ path: envFile, ...dotenvOpts });
  }
  if (fs.existsSync(envLocalFile)) {
    dotenv.config({ path: envLocalFile, override: true, ...dotenvOpts });
  }
}

const authFile = path.join(__dirname, 'tests/e2e/auth.json');

const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:3000';

function isLocalPlaywrightHost(url: string): boolean {
  try {
    const { hostname } = new URL(url);
    return hostname === 'localhost' || hostname === '127.0.0.1';
  } catch {
    return false;
  }
}

/** Start `pnpm run dev` only when tests target localhost (default or explicit). */
const startLocalWebServer =
  !process.env.PLAYWRIGHT_BASE_URL || isLocalPlaywrightHost(baseURL);

/** `playwright test --ui` — enable trace + one worker so the Test UI can show actions/snapshots reliably. */
const isUiMode = process.argv.some((arg) => arg === '--ui' || arg.startsWith('--ui='));

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  globalSetup: path.join(__dirname, 'tests/e2e/global-setup.ts'),
  testDir: './tests/e2e',
  fullyParallel: !isUiMode,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : isUiMode ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL,
    trace:
      process.env.CI ? 'on-first-retry' : isUiMode ? 'on' : 'on-first-retry',
  },

  projects: [
    {
      name: 'setup',
      testMatch: /.*\.setup\.ts/,
      /* Clerk sign-in can exceed the default 30s (cold start, network). */
      timeout: 120_000,
    },
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        storageState: authFile,
      },
      dependencies: ['setup'],
      testIgnore: /.*\.setup\.ts/,
    },
  ],

  ...(startLocalWebServer
    ? {
        webServer: {
          command: 'pnpm run dev',
          url: 'http://localhost:3000',
          reuseExistingServer: !process.env.CI,
          timeout: 120_000,
        },
      }
    : {}),
});
