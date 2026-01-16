import { defineConfig, devices } from '@playwright/test'

/**
 * Playwright Configuration for Database Setup Tests
 *
 * See https://playwright.dev/docs/test-configuration
 */

export default defineConfig({
  testDir: './tests',

  // Maximum time one test can run
  timeout: 120 * 1000, // 2 minutes for database operations

  // Run tests in files in parallel
  fullyParallel: false,

  // Fail the build on CI if you accidentally left test.only
  forbidOnly: !!process.env.CI,

  // Retry on CI only
  retries: process.env.CI ? 2 : 0,

  // Opt out of parallel tests on CI
  workers: 1, // Database setup should be sequential

  // Reporter to use
  reporter: [
    ['html'],
    ['list'],
  ],

  use: {
    // Base URL for navigation
    baseURL: 'https://app.supabase.com',

    // Screenshot on failure
    screenshot: 'only-on-failure',

    // Video on first retry
    video: 'retain-on-failure',

    // Trace on first retry
    trace: 'on-first-retry',

    // Slow down operations for visibility
    actionTimeout: 30000,
    navigationTimeout: 30000,
  },

  // Configure projects for major browsers
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
})
