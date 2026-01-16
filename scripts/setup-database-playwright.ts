/**
 * Automated Database Setup Script using Playwright
 *
 * This script automates the Supabase SQL Editor to run setup migrations.
 *
 * Usage:
 *   npx tsx scripts/setup-database-playwright.ts
 *
 * Prerequisites:
 *   1. npm install -D playwright tsx
 *   2. npx playwright install chromium
 *   3. Set environment variables in .env:
 *      SUPABASE_PROJECT_ID=your-project-id
 *      SUPABASE_EMAIL=your-email@example.com
 *      SUPABASE_PASSWORD=your-password
 */

import { chromium, Browser, Page } from 'playwright'
import { readFileSync } from 'fs'
import { join } from 'path'
import * as dotenv from 'dotenv'

// Load environment variables
dotenv.config()

const SUPABASE_PROJECT_ID = process.env.SUPABASE_PROJECT_ID || 'wkqltobcxnzohwjlzvgv'
const SUPABASE_EMAIL = process.env.SUPABASE_EMAIL
const SUPABASE_PASSWORD = process.env.SUPABASE_PASSWORD

const SQL_FILES = [
  'supabase/migrations/005_sample_data_quick.sql',
  'supabase/migrations/refresh_views.sql',
]

async function main() {
  console.log('🚀 Starting automated database setup...\n')

  if (!SUPABASE_EMAIL || !SUPABASE_PASSWORD) {
    console.error('❌ Error: SUPABASE_EMAIL and SUPABASE_PASSWORD environment variables are required')
    process.exit(1)
  }

  let browser: Browser | null = null

  try {
    // Launch browser
    console.log('🌐 Launching browser...')
    browser = await chromium.launch({
      headless: false, // Set to true for CI/CD
      slowMo: 100, // Slow down for visibility
    })

    const context = await browser.newContext()
    const page = await context.newPage()

    // Login to Supabase
    console.log('🔐 Logging in to Supabase...')
    await loginToSupabase(page)

    // Execute each SQL file
    for (const sqlFile of SQL_FILES) {
      console.log(`\n📝 Executing: ${sqlFile}`)
      await executeSQLFile(page, sqlFile)
      console.log(`✅ Completed: ${sqlFile}`)
    }

    // Run diagnostic check
    console.log('\n🔍 Running diagnostic check...')
    await executeSQLFile(page, 'supabase/migrations/diagnostic_check_database_state.sql')

    console.log('\n✅ Database setup complete!')
    console.log('📊 You can now access your dashboard with populated data.\n')

    // Keep browser open for a moment to see results
    await page.waitForTimeout(5000)

  } catch (error) {
    console.error('❌ Error during setup:', error)
    process.exit(1)
  } finally {
    if (browser) {
      await browser.close()
    }
  }
}

async function loginToSupabase(page: Page) {
  // Navigate to Supabase login
  await page.goto('https://app.supabase.com/sign-in')

  // Wait for login form
  await page.waitForSelector('input[type="email"]')

  // Fill in credentials
  await page.fill('input[type="email"]', SUPABASE_EMAIL!)
  await page.fill('input[type="password"]', SUPABASE_PASSWORD!)

  // Click sign in
  await page.click('button[type="submit"]')

  // Wait for dashboard to load
  await page.waitForURL('**/projects', { timeout: 30000 })

  console.log('✅ Logged in successfully')
}

async function executeSQLFile(page: Page, sqlFilePath: string) {
  // Navigate to SQL Editor
  const sqlEditorUrl = `https://app.supabase.com/project/${SUPABASE_PROJECT_ID}/sql/new`
  await page.goto(sqlEditorUrl)

  // Wait for editor to load
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(2000)

  // Read SQL file
  const sqlContent = readFileSync(join(process.cwd(), sqlFilePath), 'utf-8')

  // Find the Monaco editor
  const editorSelector = '.monaco-editor'
  await page.waitForSelector(editorSelector)

  // Click into the editor to focus it
  await page.click(editorSelector)

  // Clear any existing content
  await page.keyboard.press('Control+A')
  await page.keyboard.press('Delete')

  // Insert SQL content
  // For large files, use clipboard
  await page.evaluate((sql) => {
    const textarea = document.querySelector('.monaco-editor textarea') as HTMLTextAreaElement
    if (textarea) {
      textarea.value = sql
      // Trigger input event
      textarea.dispatchEvent(new Event('input', { bubbles: true }))
    }
  }, sqlContent)

  await page.waitForTimeout(1000)

  // Find and click Run button
  const runButton = page.locator('button:has-text("Run")').first()
  await runButton.click()

  // Wait for execution
  console.log('  ⏳ Executing SQL...')
  await page.waitForTimeout(5000)

  // Check for errors
  const errorLocator = page.locator('[class*="error"], [class*="Error"]').first()
  const hasError = await errorLocator.isVisible().catch(() => false)

  if (hasError) {
    const errorText = await errorLocator.textContent()
    throw new Error(`SQL execution failed: ${errorText}`)
  }

  // Look for success indicators
  const resultsLocator = page.locator('[class*="results"], [class*="success"]').first()
  await resultsLocator.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {
    console.log('  ⚠️  Could not verify results, but no errors detected')
  })
}

// Run the script
main().catch(console.error)
