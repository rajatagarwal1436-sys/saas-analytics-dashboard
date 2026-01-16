# Quick Start Guide

Get the SaaS Analytics Dashboard running in 10 minutes.

## Prerequisites

- Node.js 18+ installed
- Supabase account (free tier works)
- Basic terminal knowledge

## Step 1: Supabase Setup (5 minutes)

### 1.1 Create Project
1. Go to [supabase.com](https://supabase.com) and sign in
2. Click "New Project"
3. Choose a name and password
4. Wait for project creation

### 1.2 Run Migrations
1. Go to SQL Editor in your Supabase dashboard
2. Copy and paste each migration file in order:
   - `supabase/migrations/001_initial_schema.sql` → Run
   - `supabase/migrations/002_triggers_functions.sql` → Run
   - `supabase/migrations/003_views.sql` → Run
   - `supabase/migrations/004_rls_policies.sql` → Run
   - `supabase/migrations/005_sample_data.sql` → Run

3. Verify success: You should see ~10,000+ rows in usage_events table

### 1.3 Get API Keys
1. Go to Project Settings → API
2. Copy your Project URL
3. Copy your anon/public key

## Step 2: Frontend Setup (2 minutes)

### 2.1 Install Dependencies
```bash
cd saas-analytics-dashboard
npm install
```

### 2.2 Configure Environment
Update `.env` file with your Supabase credentials:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

## Step 3: Run Application (1 minute)

```bash
npm run dev
```

Open browser to [http://localhost:3000](http://localhost:3000)

## Step 4: Create Account (1 minute)

1. Click "Sign up"
2. Enter your details (use any email, even fake for testing)
3. You'll be logged in automatically

## Step 5: Make Yourself Admin (1 minute)

1. Go to Supabase dashboard → Table Editor → profiles
2. Find your profile row
3. Change `role` from "user" to "admin"
4. Refresh the dashboard

## 🎉 Done!

You should now see:
- ✅ Dashboard with metrics (MRR, ARR, Churn, Active Users)
- ✅ 4 charts with sample data
- ✅ MRR breakdown table
- ✅ Real-time activity feed (live updates)
- ✅ Working search functionality

## Troubleshooting

### Issue: "Missing Supabase environment variables"
**Fix:** Check your `.env` file exists and has correct values

### Issue: No data showing
**Fix:** Make sure you ran migration `005_sample_data.sql`

### Issue: "Error fetching profile"
**Fix:** Sign out and sign up again. Check profiles table in Supabase.

### Issue: Charts are empty
**Fix:** Refresh materialized views:
```sql
SELECT refresh_analytics_views();
```

### Issue: Real-time not working
**Fix:** Enable realtime in Supabase dashboard:
- Go to Database → Replication
- Enable for `activity_feed` and `usage_events` tables

## What's Next?

### Explore Features
- Search for companies, features, users
- Watch real-time activity feed update
- Check out the charts and metrics
- View MRR breakdown by company

### Add More Data
Run in SQL Editor:
```sql
-- Add more sample usage events
INSERT INTO usage_events (company_id, feature_id, event_type, event_data)
SELECT
  (SELECT id FROM companies ORDER BY random() LIMIT 1),
  (SELECT id FROM features ORDER BY random() LIMIT 1),
  'feature_used'::event_type,
  '{}'::jsonb
FROM generate_series(1, 1000);

-- Refresh views
SELECT refresh_analytics_views();
```

### Deploy to Production
Follow `DEPLOYMENT.md` for complete deployment guide.

## Useful Commands

```bash
# Development
npm run dev          # Start dev server
npm run build        # Build for production
npm run preview      # Preview production build

# Database
# Run in Supabase SQL Editor:
SELECT refresh_analytics_views();  # Refresh materialized views
```

## Getting Help

1. Check `README.md` for detailed documentation
2. Check `IMPLEMENTATION_SUMMARY.md` for technical details
3. Review `DEPLOYMENT.md` for deployment help
4. Check Supabase docs: [supabase.com/docs](https://supabase.com/docs)

## Next Steps

- [ ] Customize the dashboard for your needs
- [ ] Add more metrics and charts
- [ ] Deploy to production
- [ ] Invite team members
- [ ] Set up custom domain

---

**Need help?** Open an issue on GitHub or check the documentation files.
