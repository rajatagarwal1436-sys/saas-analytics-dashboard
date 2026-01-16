import { test, expect } from '@playwright/test'
import { readFileSync } from 'fs'
import { join } from 'path'

/**
 * Automated Database Setup using Playwright
 *
 * This test automates the Supabase SQL Editor to run all setup migrations.
 *
 * Prerequisites:
 * 1. Set environment variables in .env.test:
 *    - SUPABASE_PROJECT_URL (e.g., https://app.supabase.com/project/your-project-id)
 *    - SUPABASE_EMAIL
 *    - SUPABASE_PASSWORD
 *
 * 2. Install Playwright:
 *    npm install -D @playwright/test
 *    npx playwright install
 *
 * 3. Run this test:
 *    npx playwright test tests/setup-database.spec.ts
 */

// Configuration
const SUPABASE_PROJECT_URL = process.env.SUPABASE_PROJECT_URL || 'https://app.supabase.com/project/wkqltobcxnzohwjlzvgv'
const SUPABASE_EMAIL = process.env.SUPABASE_EMAIL || 'your-email@example.com'
const SUPABASE_PASSWORD = process.env.SUPABASE_PASSWORD || 'your-password'

// SQL files to execute in order
const SQL_FILES = [
  'supabase/migrations/005_sample_data_quick.sql',
  'supabase/migrations/refresh_views.sql',
  // Note: user_profile_setup.sql requires authentication in the app, handle separately
]

test.describe('Database Setup Automation', () => {
  test.beforeEach(async ({ page }) => {
    // Set longer timeout for database operations
    test.setTimeout(120000) // 2 minutes

    // Navigate to Supabase
    await page.goto(SUPABASE_PROJECT_URL)

    // Wait for page to load
    await page.waitForLoadState('networkidle')
  })

  test('should run sample data migration', async ({ page }) => {
    // Navigate to SQL Editor
    await navigateToSQLEditor(page)

    // Read SQL file
    const sqlContent = readFileSync(
      join(__dirname, '..', SQL_FILES[0]),
      'utf-8'
    )

    // Execute SQL
    await executeSQLInEditor(page, sqlContent, '005_sample_data_quick')

    // Verify success
    await expect(page.getByText(/sample data generation complete/i)).toBeVisible()
  })

  test('should refresh materialized views', async ({ page }) => {
    // Navigate to SQL Editor
    await navigateToSQLEditor(page)

    // Read SQL file
    const sqlContent = readFileSync(
      join(__dirname, '..', SQL_FILES[1]),
      'utf-8'
    )

    // Execute SQL
    await executeSQLInEditor(page, sqlContent, 'refresh_views')

    // Verify success
    await expect(page.getByText(/materialized views refreshed/i)).toBeVisible()
  })

  test('should run all setup migrations in sequence', async ({ page }) => {
    for (const sqlFile of SQL_FILES) {
      console.log(`\n📝 Executing: ${sqlFile}`)

      // Navigate to SQL Editor
      await navigateToSQLEditor(page)

      // Read SQL file
      const sqlContent = readFileSync(
        join(__dirname, '..', sqlFile),
        'utf-8'
      )

      // Execute SQL
      const fileName = sqlFile.split('/').pop()?.replace('.sql', '') || 'query'
      await executeSQLInEditor(page, sqlContent, fileName)

      // Wait for completion
      await page.waitForTimeout(2000)

      console.log(`✅ Completed: ${sqlFile}`)
    }
  })

  test('should verify database health after setup', async ({ page }) => {
    // Navigate to SQL Editor
    await navigateToSQLEditor(page)

    // Read diagnostic SQL
    const diagnosticSQL = readFileSync(
      join(__dirname, '..', 'supabase/migrations/diagnostic_check_database_state.sql'),
      'utf-8'
    )

    // Execute diagnostic
    await executeSQLInEditor(page, diagnosticSQL, 'diagnostic_check')

    // Verify all tables have data
    await expect(page.getByText(/companies.*[1-9]/i)).toBeVisible()
    await expect(page.getByText(/subscriptions.*[1-9]/i)).toBeVisible()
    await expect(page.getByText(/features.*[1-9]/i)).toBeVisible()
  })
})

/**
 * Helper function to navigate to SQL Editor in Supabase Dashboard
 */
async function navigateToSQLEditor(page: any) {
  // Look for SQL Editor link in sidebar
  const sqlEditorLink = page.getByRole('link', { name: /sql editor/i })

  if (await sqlEditorLink.isVisible()) {
    await sqlEditorLink.click()
  } else {
    // Alternative: Use URL navigation
    const projectId = SUPABASE_PROJECT_URL.split('/').pop()
    await page.goto(`https://app.supabase.com/project/${projectId}/sql/new`)
  }

  // Wait for editor to load
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(1000)
}

/**
 * Helper function to execute SQL in the Supabase SQL Editor
 */
async function executeSQLInEditor(page: any, sqlContent: string, queryName: string) {
  // Find the SQL editor (CodeMirror or Monaco editor)
  // Supabase uses Monaco editor - find the textarea or contenteditable div

  // Try to find the editor
  const editor = page.locator('.monaco-editor textarea').first()

  if (await editor.isVisible()) {
    // Clear existing content
    await editor.click()
    await page.keyboard.press('Control+A')
    await page.keyboard.press('Delete')

    // Type SQL content (for very long SQL, use clipboard)
    if (sqlContent.length > 1000) {
      // Use clipboard for large content
      await page.evaluate((sql) => {
        navigator.clipboard.writeText(sql)
      }, sqlContent)
      await page.keyboard.press('Control+V')
    } else {
      await editor.fill(sqlContent)
    }

    // Wait a moment for editor to update
    await page.waitForTimeout(500)

    // Find and click the Run button
    const runButton = page.getByRole('button', { name: /run/i }).first()
    await runButton.click()

    // Wait for query execution
    await page.waitForTimeout(3000)

    // Check for errors
    const errorElement = page.locator('[class*="error"]').first()
    if (await errorElement.isVisible()) {
      const errorText = await errorElement.textContent()
      throw new Error(`SQL execution failed: ${errorText}`)
    }

    console.log(`✅ Successfully executed: ${queryName}`)
  } else {
    throw new Error('SQL Editor not found')
  }
}

/**
 * Alternative: Direct SQL execution using Supabase REST API
 * This approach is faster but requires service role key
 */
test.describe('Database Setup via API (Alternative)', () => {
  test.skip('should execute SQL via Supabase API', async ({ request }) => {
    const SUPABASE_URL = process.env.VITE_SUPABASE_URL
    const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY // Keep this secret!

    if (!SUPABASE_SERVICE_KEY) {
      test.skip()
      return
    }

    const sqlContent = readFileSync(
      join(__dirname, '..', 'supabase/migrations/005_sample_data_quick.sql'),
      'utf-8'
    )

    // Execute SQL via REST API
    const response = await request.post(`${SUPABASE_URL}/rest/v1/rpc/exec_sql`, {
      headers: {
        'apikey': SUPABASE_SERVICE_KEY,
        'Authorization': `Bearer ${SUPABASE_SERVICE_KEY}`,
        'Content-Type': 'application/json',
      },
      data: {
        query: sqlContent
      }
    })

    expect(response.ok()).toBeTruthy()
  })
})
