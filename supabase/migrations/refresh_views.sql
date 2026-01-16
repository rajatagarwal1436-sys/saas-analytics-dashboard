-- ============================================
-- REFRESH MATERIALIZED VIEWS
-- ============================================
-- Run this after loading data to update analytics views
-- These views power the dashboard charts

-- ============================================
-- Refresh Views
-- ============================================

REFRESH MATERIALIZED VIEW daily_metrics_mv;
REFRESH MATERIALIZED VIEW company_analytics_mv;

-- ============================================
-- Verify Refresh
-- ============================================

SELECT 'daily_metrics_mv' as view_name,
       COUNT(*) as row_count,
       MIN(metric_date) as earliest_date,
       MAX(metric_date) as latest_date
FROM daily_metrics_mv

UNION ALL

SELECT 'company_analytics_mv' as view_name,
       COUNT(*) as row_count,
       MIN(last_active) as earliest_date,
       MAX(last_active) as latest_date
FROM company_analytics_mv;

-- ============================================
-- Summary
-- ============================================

DO $$
DECLARE
    daily_count INTEGER;
    company_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO daily_count FROM daily_metrics_mv;
    SELECT COUNT(*) INTO company_count FROM company_analytics_mv;

    RAISE NOTICE '========================================';
    RAISE NOTICE 'Materialized Views Refreshed';
    RAISE NOTICE '========================================';
    RAISE NOTICE 'daily_metrics_mv rows: %', daily_count;
    RAISE NOTICE 'company_analytics_mv rows: %', company_count;
    RAISE NOTICE '========================================';

    IF daily_count > 0 AND company_count > 0 THEN
        RAISE NOTICE 'SUCCESS: Views refreshed successfully';
    ELSE
        RAISE NOTICE 'WARNING: Views may be empty - check if data exists';
    END IF;

    RAISE NOTICE '========================================';
END $$;
