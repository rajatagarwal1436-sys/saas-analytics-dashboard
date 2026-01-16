# Dashboard Data Setup Guide

This guide will help you populate the dashboard with sample data so all charts render correctly.

## Overview

The dashboard requires data in several database tables to function properly:
- **Companies** - Organizations using your SaaS
- **Subscription Tiers** - Pricing plans
- **Subscriptions** - Active subscriptions
- **Features** - Product features
- **Usage Events** - Feature usage tracking
- **Materialized Views** - Pre-computed analytics

## Quick Start (Recommended)

Follow these steps to get your dashboard fully populated with data in under 5 minutes:

### Step 1: Check Current Database State

1. Open your Supabase Dashboard (https://app.supabase.com)
2. Navigate to **SQL Editor**
3. Create a new query
4. Copy the contents of `supabase/migrations/diagnostic_check_database_state.sql`
5. Run the query
6. Review the output to see what data is missing

### Step 2: Load Sample Data

1. In Supabase SQL Editor, create a new query
2. Copy the contents of `supabase/migrations/005_sample_data_quick.sql`
3. Run the query
4. Wait for completion (should take 10-30 seconds)
5. You should see a success message with counts:
   - Companies: 5
   - Subscriptions: 5
   - Features: 10
   - Usage Events: 600-900

### Step 3: Refresh Materialized Views

1. In Supabase SQL Editor, create a new query
2. Copy the contents of `supabase/migrations/refresh_views.sql`
3. Run the query
4. Verify both views were refreshed successfully

### Step 4: Create User Profile

1. In Supabase SQL Editor, create a new query
2. Copy the contents of `supabase/migrations/user_profile_setup.sql`
3. Run the query while authenticated (logged in to your app)
4. Verify your profile is associated with a company

### Step 5: Verify Dashboard

1. Navigate to your dashboard at `http://localhost:3000/dashboard`
2. Check the **Database Health** banner at the top
3. Click "Show Details" to see all table counts
4. Verify all 6 charts display data:
   - ✅ Revenue Chart
   - ✅ User Growth Chart
   - ✅ Subscription Distribution
   - ✅ Top Features Chart
   - ✅ MRR Table
   - ✅ Metric Cards

---

## Detailed Setup Instructions

### Database Migrations Overview

| File | Purpose | When to Run |
|------|---------|-------------|
| `001_initial_schema.sql` | Creates all tables | Once (already done if DB exists) |
| `002_triggers_functions.sql` | Stored procedures | Once (already done if DB exists) |
| `003_views.sql` | Materialized views | Once (already done if DB exists) |
| `004_rls_policies.sql` | Security policies | Once (already done if DB exists) |
| `005_sample_data_quick.sql` | Quick sample data | **Run this now** |
| `006_fix_profile_creation.sql` | Profile trigger fix | Once (already done if DB exists) |
| `007_improve_rls.sql` | Enhanced RLS | Once (already done if DB exists) |
| `refresh_views.sql` | Refresh analytics | **After data changes** |
| `user_profile_setup.sql` | User profile | **For each user** |
| `diagnostic_check_database_state.sql` | Health check | **Anytime to verify** |

### Running Migrations via Supabase Dashboard

**Method 1: SQL Editor (Recommended)**

1. Open Supabase Dashboard: https://app.supabase.com
2. Select your project
3. Navigate to **SQL Editor** in the left sidebar
4. Click **New query**
5. Copy and paste the SQL file contents
6. Click **Run** or press `Ctrl + Enter`
7. Review the output in the Results panel

**Method 2: Supabase CLI (Alternative)**

If you have Supabase CLI installed:

```bash
# Navigate to project directory
cd saas-analytics-dashboard

# Run specific migration
supabase db execute --file supabase/migrations/005_sample_data_quick.sql

# Or run all pending migrations
supabase db push
```

### Understanding Sample Data

The `005_sample_data_quick.sql` migration creates:

**Subscription Tiers (4)**
- Starter: $29/month
- Professional: $99/month
- Business: $299/month
- Enterprise: $999/month

**Companies (5)**
- TechCorp Solutions
- DataViz Analytics
- CloudFirst Inc
- StartupHub
- Enterprise Dynamics

**Features (10)**
- Dashboard Access
- Custom Reports
- Data Export
- API Access
- Real-time Analytics
- User Management
- Webhook Integration
- Advanced Filtering
- Email Reports
- Mobile App

**Usage Events**
- 30 days of historical data
- 5-20 events per day per company
- Randomized across all features
- ~600-900 total events

**Expected Dashboard Metrics After Setup:**
- MRR: ~$1,000-$2,000
- Active Subscriptions: 5
- Companies: 5
- Churn Rate: Low percentage
- Active Users: 10-50
- Usage Events: 600-900

---

## Troubleshooting

### Issue: "Charts are still empty after loading data"

**Solution:**
1. Verify data was inserted:
   ```sql
   SELECT COUNT(*) FROM companies;
   SELECT COUNT(*) FROM subscriptions WHERE status = 'active';
   SELECT COUNT(*) FROM usage_events WHERE created_at > NOW() - INTERVAL '30 days';
   ```

2. Refresh materialized views:
   ```sql
   REFRESH MATERIALIZED VIEW daily_metrics_mv;
   REFRESH MATERIALIZED VIEW company_analytics_mv;
   ```

3. Check user profile has company association:
   ```sql
   SELECT * FROM profiles WHERE id = auth.uid();
   ```

### Issue: "Permission denied" or "RLS policy violation"

**Solution:**
1. Ensure you're logged in to the application
2. Verify your user profile exists and has a company_id:
   ```sql
   SELECT * FROM profiles WHERE id = auth.uid();
   ```

3. If profile missing, run `user_profile_setup.sql`

### Issue: "Database Health shows warnings"

**Solution:**
The Database Health component will show yellow warnings if tables are empty. Follow the setup steps above to populate data.

### Issue: "Subscription Distribution chart empty"

**Cause:** No active subscriptions

**Solution:**
```sql
-- Verify active subscriptions
SELECT s.*, st.name as tier_name
FROM subscriptions s
JOIN subscription_tiers st ON s.tier_id = st.id
WHERE s.status = 'active';

-- If zero, re-run sample data migration
```

### Issue: "Top Features chart empty"

**Cause:** No usage events in last 30 days

**Solution:**
```sql
-- Check recent usage events
SELECT COUNT(*)
FROM usage_events
WHERE created_at > NOW() - INTERVAL '30 days';

-- If zero, re-run sample data migration
```

---

## Advanced: Full Sample Data

For more realistic data with 90,000+ events:

1. Run `supabase/migrations/005_sample_data.sql` instead of `005_sample_data_quick.sql`
2. This creates:
   - Same companies, tiers, features
   - 90 days of historical data
   - 10-100 events per day per company
   - ~90,000 total usage events

**Warning:** This takes 2-5 minutes to run and generates significantly more data.

---

## Verification Checklist

After completing setup, verify:

- [ ] Database Health component shows green "✅ Database is healthy"
- [ ] All table counts > 0 in health check details
- [ ] Revenue Chart displays line chart with data points
- [ ] User Growth Chart displays area chart
- [ ] Subscription Distribution shows pie chart with tiers
- [ ] Top Features Chart shows horizontal bars
- [ ] MRR Table displays companies with revenue
- [ ] Metric cards show non-zero values
- [ ] No browser console errors
- [ ] No "Permission denied" errors

---

## Maintenance

### Refreshing Analytics Views

Run after significant data changes:

```sql
REFRESH MATERIALIZED VIEW daily_metrics_mv;
REFRESH MATERIALIZED VIEW company_analytics_mv;
```

Or use the convenience function:

```sql
SELECT refresh_analytics_views();
```

### Automated Refresh (Optional)

To automatically refresh views daily, create a pg_cron job:

```sql
SELECT cron.schedule(
  'refresh-analytics-views',
  '0 2 * * *',  -- 2 AM daily
  $$SELECT refresh_analytics_views();$$
);
```

---

## Next Steps

1. **Customize Data**: Modify `005_sample_data_quick.sql` to match your business
2. **Add More Data**: Create additional companies, subscriptions, or events
3. **Test Scenarios**: Create test data for edge cases (churned customers, upgrades, etc.)
4. **Production Data**: Once satisfied, replace sample data with real production data

---

## Support

If you encounter issues:

1. Check browser console for errors
2. Review Supabase logs in Dashboard → Logs
3. Run diagnostic query: `diagnostic_check_database_state.sql`
4. Verify RLS policies are configured correctly
5. Ensure materialized views are refreshed

---

## File Reference

All SQL files are located in `supabase/migrations/`:

- `diagnostic_check_database_state.sql` - Check database status
- `005_sample_data_quick.sql` - Load quick sample data
- `refresh_views.sql` - Refresh materialized views
- `user_profile_setup.sql` - Create/update user profile

Copy file contents → Paste in Supabase SQL Editor → Run
