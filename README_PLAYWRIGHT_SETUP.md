# 🎭 Playwright Database Setup - Quick Guide

Automate your Supabase SQL file execution with Playwright!

## ✅ What Was Created

**5 new files for Playwright automation:**

1. `scripts/setup-database-playwright.ts` - Standalone automation script
2. `tests/setup-database.spec.ts` - Playwright test suite
3. `playwright.config.ts` - Playwright configuration
4. `.env.playwright.example` - Environment variables template
5. `PLAYWRIGHT_DATABASE_SETUP.md` - Comprehensive documentation

**Updated:**
- `package.json` - Added Playwright dependencies and npm scripts

**Fixed:**
- `src/components/dashboard/DatabaseHealthCheck.tsx` - Corrected import path

---

## 🚀 Quick Start (3 Steps)

### Step 1: Install Dependencies

```bash
npm install
npx playwright install chromium
```

### Step 2: Configure Environment

Create `.env` file:

```env
SUPABASE_PROJECT_ID=wkqltobcxnzohwjlzvgv
SUPABASE_EMAIL=your-email@example.com
SUPABASE_PASSWORD=your-password
```

### Step 3: Run Automation

```bash
npm run db:setup
```

That's it! The script will:
- ✅ Open browser
- ✅ Login to Supabase
- ✅ Execute SQL files
- ✅ Verify results

---

## 📋 Available Commands

| Command | Description | When to Use |
|---------|-------------|-------------|
| `npm run db:setup` | Run automated setup (headless) | Production/CI |
| `npm run test:db:headed` | Run with visible browser | Debugging |
| `npm run test:db:debug` | Step-by-step debugging | Development |
| `npm run test:db` | Run as Playwright test | Testing |

---

## 🎬 What Happens

**Automated Workflow:**

1. **Browser Launch** 🌐
   - Opens Chromium browser
   - Navigates to Supabase Dashboard

2. **Authentication** 🔐
   - Logs in with your credentials
   - Waits for dashboard to load

3. **SQL Execution** 📝
   - Opens SQL Editor for each file:
     - `005_sample_data_quick.sql` (creates sample data)
     - `refresh_views.sql` (refreshes materialized views)
   - Pastes SQL content
   - Clicks "Run" button
   - Waits for completion

4. **Verification** ✅
   - Runs diagnostic check
   - Verifies all tables have data
   - Reports success/failure

**Total Time:** ~2 minutes

---

## 🎯 Example Output

```
🚀 Starting automated database setup...

🌐 Launching browser...
🔐 Logging in to Supabase...
✅ Logged in successfully

📝 Executing: supabase/migrations/005_sample_data_quick.sql
  ⏳ Executing SQL...
✅ Completed: 005_sample_data_quick.sql

📝 Executing: supabase/migrations/refresh_views.sql
  ⏳ Executing SQL...
✅ Completed: refresh_views.sql

🔍 Running diagnostic check...
✅ Database setup complete!
📊 You can now access your dashboard with populated data.
```

---

## 🔧 Customization

### Add More SQL Files

Edit `scripts/setup-database-playwright.ts`:

```typescript
const SQL_FILES = [
  'supabase/migrations/005_sample_data_quick.sql',
  'supabase/migrations/refresh_views.sql',
  'supabase/migrations/user_profile_setup.sql', // Add this
]
```

### Run in Headless Mode (No Browser Window)

Change in script:

```typescript
browser = await chromium.launch({
  headless: true, // Change to true
})
```

Or run with environment variable:

```bash
HEADLESS=true npm run db:setup
```

---

## 🐛 Troubleshooting

### "Browser not found"

```bash
npx playwright install chromium
```

### "Login failed"

Check credentials in `.env`:
- Verify `SUPABASE_EMAIL` is correct
- Verify `SUPABASE_PASSWORD` is correct
- Disable 2FA temporarily if enabled

### "SQL execution timeout"

Increase timeout in script:

```typescript
await page.waitForTimeout(10000) // 10 seconds instead of 5
```

### Import error for DatabaseHealthCheck

Already fixed! The import path is now correct:
```typescript
import { supabase } from '../../services/supabase'
```

---

## 📊 Comparison: Playwright vs Manual

| Method | Setup Time | Execution Time | Repeatable | CI/CD Ready |
|--------|------------|----------------|------------|-------------|
| **Manual** | 0 min | 5 min | ❌ No | ❌ No |
| **Playwright** | 2 min | 2 min | ✅ Yes | ✅ Yes |

**Benefits:**
- ✅ Fully automated - no copy/paste errors
- ✅ Repeatable - same result every time
- ✅ Visual - can watch it work
- ✅ Testable - includes verification
- ✅ CI/CD ready - can run in pipelines

---

## 🎓 How It Works Technically

### 1. Browser Automation

Uses Playwright to control a real Chromium browser:

```typescript
const browser = await chromium.launch()
const page = await browser.newPage()
```

### 2. Login Automation

Fills in login form automatically:

```typescript
await page.fill('input[type="email"]', email)
await page.fill('input[type="password"]', password)
await page.click('button[type="submit"]')
```

### 3. SQL Editor Interaction

Finds Monaco editor and injects SQL:

```typescript
await page.click('.monaco-editor')
await page.evaluate((sql) => {
  const textarea = document.querySelector('.monaco-editor textarea')
  textarea.value = sql
}, sqlContent)
```

### 4. Click Run Button

Simulates user clicking Run:

```typescript
await page.click('button:has-text("Run")')
await page.waitForTimeout(5000)
```

---

## 🔒 Security Best Practices

1. **Never commit `.env` file**
   - Add to `.gitignore`
   - Use `.env.example` for templates

2. **Use environment variables in CI/CD**
   ```bash
   export SUPABASE_EMAIL="..."
   export SUPABASE_PASSWORD="..."
   npm run db:setup
   ```

3. **Consider using Supabase CLI for production**
   - More secure (uses service role key)
   - Faster (direct database connection)
   - More reliable (no UI dependencies)

---

## 🚀 Alternative Methods

### Method 1: Supabase CLI (Recommended for Production)

```bash
supabase db execute -f supabase/migrations/005_sample_data_quick.sql
```

**Pros:** Fast, direct, secure
**Cons:** Requires CLI setup

### Method 2: Direct PostgreSQL

```bash
psql -h db.xyz.supabase.co -U postgres -d postgres -f migration.sql
```

**Pros:** Standard PostgreSQL tool
**Cons:** Need database credentials

### Method 3: Playwright (This Implementation)

```bash
npm run db:setup
```

**Pros:** Visual, automated, no DB credentials needed
**Cons:** Slower, depends on UI

---

## 📚 Files Explained

### `scripts/setup-database-playwright.ts`

Standalone script that:
- Launches browser
- Logs into Supabase
- Executes SQL files sequentially
- Reports progress
- Closes browser

**Run with:** `npm run db:setup`

---

### `tests/setup-database.spec.ts`

Playwright test suite with multiple tests:
- Test 1: Run sample data migration
- Test 2: Refresh views
- Test 3: Run all migrations
- Test 4: Verify database health

**Run with:** `npm run test:db`

---

### `playwright.config.ts`

Configuration for Playwright:
- Timeout: 2 minutes
- Sequential execution (not parallel)
- Screenshots on failure
- Video recording
- Chromium browser

---

### `.env.playwright.example`

Template for environment variables:
```env
SUPABASE_PROJECT_ID=...
SUPABASE_EMAIL=...
SUPABASE_PASSWORD=...
```

Copy to `.env` and fill in your values.

---

## ✅ Success Criteria

After running `npm run db:setup`, you should see:

- ✅ Browser opens and navigates to Supabase
- ✅ Login succeeds automatically
- ✅ SQL files execute without errors
- ✅ Success messages in console
- ✅ Dashboard at `http://localhost:3000/dashboard` shows data
- ✅ Database Health component shows green status

---

## 🎉 Summary

You now have:

1. **Automated database setup** - No more manual copy/paste
2. **Multiple execution methods** - Script, tests, or CLI
3. **Comprehensive documentation** - Know exactly how it works
4. **Error handling** - Catches and reports issues
5. **CI/CD ready** - Can run in automated pipelines

**Next Steps:**

1. Install dependencies: `npm install`
2. Install browser: `npx playwright install chromium`
3. Configure `.env` file
4. Run automation: `npm run db:setup`
5. Verify dashboard has data

**Need Help?**

See the full documentation: `PLAYWRIGHT_DATABASE_SETUP.md`

---

## 📖 Additional Resources

- **Playwright Docs:** https://playwright.dev/
- **Supabase CLI:** https://supabase.com/docs/guides/cli
- **Original Implementation Plan:** `CHART_RENDERING_FIX_SUMMARY.md`

Enjoy your automated database setup! 🎭✨
