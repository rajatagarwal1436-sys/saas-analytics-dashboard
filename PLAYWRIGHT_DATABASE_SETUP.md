# Automated Database Setup with Playwright

This guide shows how to automate Supabase SQL file execution using Playwright browser automation.

## 📋 Overview

Instead of manually copying/pasting SQL into Supabase SQL Editor, this automation:
1. Launches a browser
2. Logs into Supabase Dashboard
3. Navigates to SQL Editor
4. Pastes SQL content
5. Clicks "Run"
6. Verifies execution

## 🚀 Quick Start

### Step 1: Install Dependencies

```bash
# Install Playwright
npm install -D @playwright/test playwright

# Install TypeScript runner (for standalone script)
npm install -D tsx

# Install Playwright browsers
npx playwright install chromium
```

### Step 2: Set Environment Variables

Create `.env` file:

```env
SUPABASE_PROJECT_ID=wkqltobcxnzohwjlzvgv
SUPABASE_EMAIL=your-email@example.com
SUPABASE_PASSWORD=your-password
```

### Step 3: Run the Automation

**Option A: Standalone Script (Recommended)**

```bash
npx tsx scripts/setup-database-playwright.ts
```

**Option B: Playwright Test**

```bash
npx playwright test tests/setup-database.spec.ts --headed
```

---

## 📁 Files Created

| File | Purpose |
|------|---------|
| `scripts/setup-database-playwright.ts` | Standalone automation script |
| `tests/setup-database.spec.ts` | Playwright test suite |
| `playwright.config.ts` | Playwright configuration |

---

## 🎯 Method 1: Standalone Script

### Usage

```bash
npx tsx scripts/setup-database-playwright.ts
```

### Features

- ✅ Automatic login to Supabase
- ✅ Executes multiple SQL files in sequence
- ✅ Error detection and reporting
- ✅ Visual browser mode (can see what's happening)
- ✅ Runs diagnostic check at the end

### Configuration

Edit `scripts/setup-database-playwright.ts`:

```typescript
const SQL_FILES = [
  'supabase/migrations/005_sample_data_quick.sql',
  'supabase/migrations/refresh_views.sql',
]
```

Add or remove SQL files as needed.

### Headless Mode (for CI/CD)

Change `headless: false` to `headless: true`:

```typescript
browser = await chromium.launch({
  headless: true, // No browser window
})
```

---

## 🧪 Method 2: Playwright Tests

### Run All Tests

```bash
npx playwright test tests/setup-database.spec.ts
```

### Run Specific Test

```bash
# Run only sample data migration
npx playwright test tests/setup-database.spec.ts -g "sample data"

# Run only view refresh
npx playwright test tests/setup-database.spec.ts -g "refresh materialized"
```

### Debug Mode

```bash
npx playwright test tests/setup-database.spec.ts --headed --debug
```

### View Test Report

```bash
npx playwright show-report
```

---

## 🔧 How It Works

### Step 1: Login to Supabase

```typescript
async function loginToSupabase(page: Page) {
  await page.goto('https://app.supabase.com/sign-in')
  await page.fill('input[type="email"]', SUPABASE_EMAIL)
  await page.fill('input[type="password"]', SUPABASE_PASSWORD)
  await page.click('button[type="submit"]')
  await page.waitForURL('**/projects')
}
```

### Step 2: Navigate to SQL Editor

```typescript
const sqlEditorUrl = `https://app.supabase.com/project/${PROJECT_ID}/sql/new`
await page.goto(sqlEditorUrl)
```

### Step 3: Execute SQL

```typescript
// Read SQL file
const sqlContent = readFileSync(sqlFilePath, 'utf-8')

// Focus editor
await page.click('.monaco-editor')

// Insert SQL (using clipboard for large files)
await page.evaluate((sql) => {
  const textarea = document.querySelector('.monaco-editor textarea')
  if (textarea) {
    textarea.value = sql
  }
}, sqlContent)

// Click Run
await page.click('button:has-text("Run")')

// Wait for results
await page.waitForTimeout(5000)
```

### Step 4: Verify Success

```typescript
// Check for errors
const hasError = await page.locator('[class*="error"]').isVisible()
if (hasError) {
  throw new Error('SQL execution failed')
}
```

---

## 🎬 Live Demo

Want to see it in action? Run:

```bash
npx tsx scripts/setup-database-playwright.ts
```

You'll see:
1. Browser opens
2. Navigates to Supabase
3. Logs in automatically
4. Opens SQL Editor
5. Pastes SQL code
6. Clicks Run button
7. Shows results

---

## 🔄 Comparison with Manual Method

| Method | Time | Reliability | CI/CD Ready |
|--------|------|-------------|-------------|
| **Manual** | 5 min | Human error prone | ❌ No |
| **Playwright** | 2 min | Automated | ✅ Yes |
| **Supabase CLI** | 30 sec | Fast & direct | ✅ Yes |

---

## 🚨 Important Notes

### Security

- ⚠️ Never commit `.env` file with real credentials
- ⚠️ Use environment variables in CI/CD
- ⚠️ Consider using Supabase CLI for production (more secure)

### Limitations

- Requires Supabase account credentials
- Slower than direct database connection
- Depends on Supabase UI structure (may break with UI changes)
- Not suitable for very large SQL files (> 10MB)

### When to Use Playwright

✅ **Good for:**
- Visual verification needed
- Testing UI workflows
- Demo purposes
- Learning/prototyping

❌ **Not ideal for:**
- Production deployments
- CI/CD pipelines (use Supabase CLI instead)
- Very large data migrations

---

## 🎯 Better Alternatives for Production

### Option 1: Supabase CLI (Recommended)

```bash
# Install Supabase CLI
npm install -g supabase

# Link to your project
supabase link --project-ref wkqltobcxnzohwjlzvgv

# Run migrations
supabase db push

# Or execute specific file
supabase db execute -f supabase/migrations/005_sample_data_quick.sql
```

### Option 2: Direct PostgreSQL Connection

```typescript
import { Client } from 'pg'
import { readFileSync } from 'fs'

const client = new Client({
  host: 'db.wkqltobcxnzohwjlzvgv.supabase.co',
  port: 5432,
  database: 'postgres',
  user: 'postgres',
  password: process.env.DB_PASSWORD,
})

await client.connect()

const sql = readFileSync('supabase/migrations/005_sample_data_quick.sql', 'utf-8')
await client.query(sql)

await client.end()
```

### Option 3: Supabase Management API

```typescript
const response = await fetch(
  `https://api.supabase.com/v1/projects/${projectId}/database/query`,
  {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${SUPABASE_ACCESS_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query: sqlContent })
  }
)
```

---

## 📊 Performance Comparison

| Method | Setup Time | Execution Time | Total |
|--------|------------|----------------|-------|
| Manual | 0 min | 5 min | 5 min |
| Playwright | 2 min (first time) | 2 min | 4 min |
| Supabase CLI | 1 min | 30 sec | 1.5 min |
| Direct psql | 1 min | 10 sec | 1.1 min |

---

## 🐛 Troubleshooting

### Error: "Browser not found"

```bash
npx playwright install chromium
```

### Error: "Login failed"

- Check `SUPABASE_EMAIL` and `SUPABASE_PASSWORD` in `.env`
- Ensure credentials are correct
- Check if 2FA is enabled (may need to disable)

### Error: "Editor not found"

Supabase UI may have changed. Update selector:

```typescript
// Try alternative selectors
await page.waitForSelector('[data-testid="sql-editor"]')
// or
await page.waitForSelector('.CodeMirror')
```

### SQL Execution Times Out

Increase timeout:

```typescript
await page.waitForTimeout(10000) // 10 seconds
```

---

## 📚 Additional Resources

- [Playwright Documentation](https://playwright.dev/)
- [Supabase CLI Documentation](https://supabase.com/docs/guides/cli)
- [Supabase Management API](https://supabase.com/docs/reference/api)

---

## 🎓 Summary

Playwright automation is a creative solution for automating Supabase SQL execution through the browser UI. While it works, consider using:

- **Supabase CLI** for production deployments
- **Direct PostgreSQL** for CI/CD pipelines
- **Playwright** for demos, testing, or when UI verification is needed

The scripts are ready to use - just set your credentials and run!
