# Quick Setup - Dashboard Data Population

Get your dashboard up and running with data in 5 minutes.

## Prerequisites

- Supabase project set up
- Database migrations 001-004 already applied
- Access to Supabase SQL Editor

## 4-Step Setup

### Step 1: Run Sample Data Migration

**File:** `supabase/migrations/005_sample_data_quick.sql`

1. Open Supabase Dashboard → SQL Editor
2. Copy contents of `005_sample_data_quick.sql`
3. Paste and click **Run**
4. Wait 10-30 seconds
5. ✅ Verify success message shows counts

**Creates:**
- 5 companies
- 4 subscription tiers
- 5 active subscriptions
- 10 features
- 600-900 usage events

---

### Step 2: Refresh Materialized Views

**File:** `supabase/migrations/refresh_views.sql`

1. In Supabase SQL Editor, new query
2. Copy contents of `refresh_views.sql`
3. Paste and click **Run**
4. ✅ Verify both views refreshed

**Alternative:** Run directly in SQL Editor:
```sql
REFRESH MATERIALIZED VIEW daily_metrics_mv;
REFRESH MATERIALIZED VIEW company_analytics_mv;
```

---

### Step 3: Create User Profile

**File:** `supabase/migrations/user_profile_setup.sql`

1. **IMPORTANT:** Login to your app first
2. In Supabase SQL Editor, new query
3. Copy contents of `user_profile_setup.sql`
4. Paste and click **Run** (while authenticated)
5. ✅ Verify profile created with company association

---

### Step 4: Verify Dashboard

1. Navigate to `http://localhost:3000/dashboard`
2. Check **Database Health** component at top
3. Click "Show Details"
4. ✅ All counts should be > 0
5. ✅ Status should be green "Database is healthy"

---

## Verification Checklist

All charts should display data:

- ✅ Revenue Chart (line chart with 30 days)
- ✅ User Growth Chart (area chart)
- ✅ Subscription Distribution (pie chart)
- ✅ Top Features Chart (horizontal bars)
- ✅ MRR Table (5 companies)
- ✅ Metric Cards (non-zero values)

---

## Troubleshooting

**Charts still empty?**

Run diagnostic:
```sql
-- Copy from: diagnostic_check_database_state.sql
```

**Permission denied?**

Ensure user profile exists:
```sql
SELECT * FROM profiles WHERE id = auth.uid();
```

**Need more data?**

Run `005_sample_data.sql` instead (90,000+ events, takes 2-5 min)

---

## Files Reference

| File | Purpose |
|------|---------|
| `005_sample_data_quick.sql` | Sample data (REQUIRED) |
| `refresh_views.sql` | Refresh analytics (REQUIRED) |
| `user_profile_setup.sql` | User profile (REQUIRED) |
| `diagnostic_check_database_state.sql` | Health check (OPTIONAL) |

All files in: `supabase/migrations/`

---

## Support

See `DASHBOARD_SETUP_GUIDE.md` for detailed instructions.
