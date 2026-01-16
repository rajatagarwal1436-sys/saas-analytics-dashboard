-- SaaS Analytics Dashboard - Views and Materialized Views
-- This migration creates regular views and materialized views for performance

-- ============================================
-- REGULAR VIEWS
-- ============================================

-- Active subscriptions summary view
CREATE OR REPLACE VIEW active_subscriptions_summary AS
SELECT
    s.id as subscription_id,
    s.company_id,
    c.name as company_name,
    c.industry,
    s.tier_id,
    st.name as tier_name,
    st.price_monthly,
    st.price_yearly,
    s.status,
    s.billing_interval,
    s.current_period_start,
    s.current_period_end,
    s.trial_ends_at,
    CASE
        WHEN s.billing_interval = 'yearly' THEN st.price_yearly
        ELSE st.price_monthly
    END as current_price,
    CASE
        WHEN s.billing_interval = 'yearly' THEN st.price_yearly / 12
        ELSE st.price_monthly
    END as mrr_contribution,
    s.created_at,
    s.updated_at
FROM subscriptions s
JOIN companies c ON s.company_id = c.id
JOIN subscription_tiers st ON s.tier_id = st.id
WHERE s.status IN ('active', 'trial');

COMMENT ON VIEW active_subscriptions_summary IS 'Simplified view of active subscriptions with company and tier information';

-- ============================================
-- MATERIALIZED VIEWS
-- ============================================

-- Daily metrics materialized view
CREATE MATERIALIZED VIEW daily_metrics_mv AS
WITH date_series AS (
    SELECT generate_series(
        CURRENT_DATE - INTERVAL '90 days',
        CURRENT_DATE,
        '1 day'::INTERVAL
    )::DATE as metric_date
),
daily_signups AS (
    SELECT
        DATE(created_at) as signup_date,
        COUNT(*) as new_users
    FROM profiles
    WHERE created_at >= CURRENT_DATE - INTERVAL '90 days'
    GROUP BY DATE(created_at)
),
daily_revenue AS (
    SELECT
        DATE(created_at) as revenue_date,
        SUM(amount) as daily_revenue,
        COUNT(*) as transaction_count
    FROM revenue_events
    WHERE created_at >= CURRENT_DATE - INTERVAL '90 days'
        AND event_type IN ('subscription_created', 'renewal', 'upgrade')
    GROUP BY DATE(created_at)
),
daily_usage AS (
    SELECT
        DATE(created_at) as usage_date,
        COUNT(*) as event_count,
        COUNT(DISTINCT user_id) as active_users,
        COUNT(DISTINCT company_id) as active_companies
    FROM usage_events
    WHERE created_at >= CURRENT_DATE - INTERVAL '90 days'
    GROUP BY DATE(created_at)
),
daily_subscriptions AS (
    SELECT
        DATE(created_at) as subscription_date,
        COUNT(*) as new_subscriptions
    FROM subscriptions
    WHERE created_at >= CURRENT_DATE - INTERVAL '90 days'
    GROUP BY DATE(created_at)
)
SELECT
    ds.metric_date,
    COALESCE(dsi.new_users, 0)::INTEGER as new_users,
    COALESCE(dr.daily_revenue, 0)::DECIMAL(10,2) as revenue,
    COALESCE(dr.transaction_count, 0)::INTEGER as transactions,
    COALESCE(du.event_count, 0)::INTEGER as usage_events,
    COALESCE(du.active_users, 0)::INTEGER as active_users,
    COALESCE(du.active_companies, 0)::INTEGER as active_companies,
    COALESCE(dsub.new_subscriptions, 0)::INTEGER as new_subscriptions,
    -- Running totals
    SUM(COALESCE(dsi.new_users, 0)) OVER (
        ORDER BY ds.metric_date
        ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    )::INTEGER as cumulative_users,
    SUM(COALESCE(dr.daily_revenue, 0)) OVER (
        ORDER BY ds.metric_date
        ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    )::DECIMAL(10,2) as cumulative_revenue,
    -- 7-day moving averages
    AVG(COALESCE(dsi.new_users, 0)) OVER (
        ORDER BY ds.metric_date
        ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
    )::DECIMAL(10,2) as avg_new_users_7d,
    AVG(COALESCE(dr.daily_revenue, 0)) OVER (
        ORDER BY ds.metric_date
        ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
    )::DECIMAL(10,2) as avg_revenue_7d,
    AVG(COALESCE(du.active_users, 0)) OVER (
        ORDER BY ds.metric_date
        ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
    )::DECIMAL(10,2) as avg_active_users_7d
FROM date_series ds
LEFT JOIN daily_signups dsi ON ds.metric_date = dsi.signup_date
LEFT JOIN daily_revenue dr ON ds.metric_date = dr.revenue_date
LEFT JOIN daily_usage du ON ds.metric_date = du.usage_date
LEFT JOIN daily_subscriptions dsub ON ds.metric_date = dsub.subscription_date
ORDER BY ds.metric_date;

-- Create unique index for concurrent refresh
CREATE UNIQUE INDEX idx_daily_metrics_mv_date ON daily_metrics_mv(metric_date);

COMMENT ON MATERIALIZED VIEW daily_metrics_mv IS 'Pre-aggregated daily metrics with moving averages (90-day rolling window)';

-- Company analytics materialized view
CREATE MATERIALIZED VIEW company_analytics_mv AS
WITH company_users AS (
    SELECT
        company_id,
        COUNT(*) as total_users,
        COUNT(*) FILTER (WHERE created_at >= now() - INTERVAL '30 days') as new_users_30d,
        MAX(created_at) as last_user_joined
    FROM profiles
    WHERE company_id IS NOT NULL
    GROUP BY company_id
),
company_usage AS (
    SELECT
        company_id,
        COUNT(*) as total_events,
        COUNT(*) FILTER (WHERE created_at >= now() - INTERVAL '30 days') as events_30d,
        COUNT(DISTINCT user_id) as active_users,
        COUNT(DISTINCT feature_id) as features_used,
        MAX(created_at) as last_activity
    FROM usage_events
    WHERE company_id IS NOT NULL
    GROUP BY company_id
),
company_revenue AS (
    SELECT
        company_id,
        SUM(amount) as total_revenue,
        SUM(amount) FILTER (WHERE created_at >= now() - INTERVAL '30 days') as revenue_30d,
        COUNT(*) as total_transactions
    FROM revenue_events
    GROUP BY company_id
),
company_subscription AS (
    SELECT DISTINCT ON (company_id)
        company_id,
        status as subscription_status,
        tier_id,
        billing_interval,
        current_period_start,
        current_period_end
    FROM subscriptions
    ORDER BY company_id, created_at DESC
)
SELECT
    c.id as company_id,
    c.name as company_name,
    c.industry,
    c.size,
    c.created_at as company_created_at,
    COALESCE(cu.total_users, 0)::INTEGER as total_users,
    COALESCE(cu.new_users_30d, 0)::INTEGER as new_users_30d,
    cu.last_user_joined,
    COALESCE(cus.total_events, 0)::BIGINT as total_usage_events,
    COALESCE(cus.events_30d, 0)::BIGINT as usage_events_30d,
    COALESCE(cus.active_users, 0)::BIGINT as active_users,
    COALESCE(cus.features_used, 0)::BIGINT as features_used,
    cus.last_activity,
    COALESCE(cr.total_revenue, 0)::DECIMAL(10,2) as total_revenue,
    COALESCE(cr.revenue_30d, 0)::DECIMAL(10,2) as revenue_30d,
    COALESCE(cr.total_transactions, 0)::BIGINT as total_transactions,
    cs.subscription_status,
    cs.tier_id,
    cs.billing_interval,
    cs.current_period_start,
    cs.current_period_end,
    now() as last_updated
FROM companies c
LEFT JOIN company_users cu ON c.id = cu.company_id
LEFT JOIN company_usage cus ON c.id = cus.company_id
LEFT JOIN company_revenue cr ON c.id = cr.company_id
LEFT JOIN company_subscription cs ON c.id = cs.company_id;

-- Create unique index for concurrent refresh
CREATE UNIQUE INDEX idx_company_analytics_mv_id ON company_analytics_mv(company_id);

COMMENT ON MATERIALIZED VIEW company_analytics_mv IS 'Comprehensive company-level analytics snapshot';

-- ============================================
-- INDEXES ON MATERIALIZED VIEWS
-- ============================================

-- Additional indexes for daily_metrics_mv
CREATE INDEX idx_daily_metrics_mv_revenue ON daily_metrics_mv(revenue DESC);
CREATE INDEX idx_daily_metrics_mv_active_users ON daily_metrics_mv(active_users DESC);

-- Additional indexes for company_analytics_mv
CREATE INDEX idx_company_analytics_mv_revenue ON company_analytics_mv(total_revenue DESC);
CREATE INDEX idx_company_analytics_mv_users ON company_analytics_mv(total_users DESC);
CREATE INDEX idx_company_analytics_mv_status ON company_analytics_mv(subscription_status);
CREATE INDEX idx_company_analytics_mv_industry ON company_analytics_mv(industry);

-- ============================================
-- REFRESH POLICY
-- ============================================

-- Note: In production, these materialized views should be refreshed:
-- 1. Daily via cron job: SELECT refresh_analytics_views();
-- 2. On-demand after bulk data operations
-- 3. Via Supabase scheduled function

-- Example refresh commands:
-- REFRESH MATERIALIZED VIEW CONCURRENTLY daily_metrics_mv;
-- REFRESH MATERIALIZED VIEW CONCURRENTLY company_analytics_mv;
