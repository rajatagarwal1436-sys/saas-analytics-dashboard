-- ============================================
-- DATABASE STATE DIAGNOSTIC CHECK
-- ============================================
-- Run this in Supabase SQL Editor to check current data state
-- This helps identify what data is missing

-- ============================================
-- TABLE ROW COUNTS
-- ============================================

SELECT 'TABLE ROW COUNTS' as section;
SELECT '==================' as separator;

SELECT 'companies' as table_name, COUNT(*) as row_count FROM companies
UNION ALL
SELECT 'subscription_tiers', COUNT(*) FROM subscription_tiers
UNION ALL
SELECT 'subscriptions', COUNT(*) FROM subscriptions
UNION ALL
SELECT 'features', COUNT(*) FROM features
UNION ALL
SELECT 'usage_events', COUNT(*) FROM usage_events
UNION ALL
SELECT 'profiles', COUNT(*) FROM profiles
UNION ALL
SELECT 'revenue_events', COUNT(*) FROM revenue_events
UNION ALL
SELECT 'activity_feed', COUNT(*) FROM activity_feed
ORDER BY table_name;

-- ============================================
-- ACTIVE SUBSCRIPTIONS
-- ============================================

SELECT '' as separator;
SELECT 'ACTIVE SUBSCRIPTIONS' as section;
SELECT '====================' as separator;

SELECT COUNT(*) as active_subscription_count
FROM subscriptions
WHERE status = 'active';

-- ============================================
-- RECENT USAGE EVENTS (Last 30 Days)
-- ============================================

SELECT '' as separator;
SELECT 'RECENT USAGE EVENTS' as section;
SELECT '====================' as separator;

SELECT COUNT(*) as usage_events_last_30_days
FROM usage_events
WHERE created_at > NOW() - INTERVAL '30 days';

-- ============================================
-- MATERIALIZED VIEW STATUS
-- ============================================

SELECT '' as separator;
SELECT 'MATERIALIZED VIEW STATUS' as section;
SELECT '========================' as separator;

SELECT 'daily_metrics_mv' as view_name, COUNT(*) as row_count, MAX(metric_date) as latest_date
FROM daily_metrics_mv
UNION ALL
SELECT 'company_analytics_mv', COUNT(*), MAX(last_active) as latest_date
FROM company_analytics_mv;

-- ============================================
-- USER PROFILE CHECK
-- ============================================

SELECT '' as separator;
SELECT 'CURRENT USER PROFILE' as section;
SELECT '=====================' as separator;

SELECT
    p.id as profile_id,
    p.email,
    p.full_name,
    p.role,
    p.company_id,
    c.name as company_name
FROM profiles p
LEFT JOIN companies c ON p.company_id = c.id
WHERE p.id = auth.uid();

-- ============================================
-- STORED PROCEDURE TESTS
-- ============================================

SELECT '' as separator;
SELECT 'STORED PROCEDURE TESTS' as section;
SELECT '=======================' as separator;

-- Test calculate_mrr()
SELECT 'calculate_mrr()' as function_name, COUNT(*) as result_count
FROM calculate_mrr();

-- Test get_user_growth_metrics()
SELECT 'get_user_growth_metrics()' as function_name, COUNT(*) as result_count
FROM get_user_growth_metrics('daily', 30);

-- Test get_top_features()
SELECT 'get_top_features()' as function_name, COUNT(*) as result_count
FROM get_top_features('30 days', 10);

-- ============================================
-- SUMMARY
-- ============================================

SELECT '' as separator;
SELECT 'SUMMARY' as section;
SELECT '=======' as separator;

DO $$
DECLARE
    has_companies BOOLEAN;
    has_tiers BOOLEAN;
    has_subscriptions BOOLEAN;
    has_usage_events BOOLEAN;
    has_profile BOOLEAN;
    ready TEXT;
BEGIN
    SELECT COUNT(*) > 0 INTO has_companies FROM companies;
    SELECT COUNT(*) > 0 INTO has_tiers FROM subscription_tiers;
    SELECT COUNT(*) > 0 INTO has_subscriptions FROM subscriptions WHERE status = 'active';
    SELECT COUNT(*) > 0 INTO has_usage_events FROM usage_events WHERE created_at > NOW() - INTERVAL '30 days';
    SELECT COUNT(*) > 0 INTO has_profile FROM profiles WHERE id = auth.uid() AND company_id IS NOT NULL;

    IF has_companies AND has_tiers AND has_subscriptions AND has_usage_events AND has_profile THEN
        ready := 'YES - All requirements met';
    ELSE
        ready := 'NO - Missing data (see details below)';
    END IF;

    RAISE NOTICE '========================================';
    RAISE NOTICE 'Dashboard Ready: %', ready;
    RAISE NOTICE '========================================';
    RAISE NOTICE 'Has Companies: %', has_companies;
    RAISE NOTICE 'Has Subscription Tiers: %', has_tiers;
    RAISE NOTICE 'Has Active Subscriptions: %', has_subscriptions;
    RAISE NOTICE 'Has Recent Usage Events: %', has_usage_events;
    RAISE NOTICE 'Has User Profile with Company: %', has_profile;
    RAISE NOTICE '========================================';

    IF NOT has_profile THEN
        RAISE NOTICE 'ACTION REQUIRED: Create user profile (see user_profile_setup.sql)';
    END IF;

    IF NOT (has_companies AND has_tiers AND has_subscriptions AND has_usage_events) THEN
        RAISE NOTICE 'ACTION REQUIRED: Run 005_sample_data_quick.sql migration';
    END IF;
END $$;
