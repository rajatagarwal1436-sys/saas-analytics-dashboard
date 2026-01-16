-- SaaS Analytics Dashboard - Quick Sample Data (Faster Version)
-- This migration creates a smaller dataset for faster initial setup

-- ============================================
-- SUBSCRIPTION TIERS
-- ============================================

INSERT INTO subscription_tiers (name, description, price_monthly, price_yearly, features, limits, is_active) VALUES
('Starter', 'Perfect for small teams getting started', 29.00, 290.00,
    '["Basic analytics", "5 team members", "Email support", "1 GB storage"]'::jsonb,
    '{"max_users": 5, "max_storage_gb": 1, "max_api_calls": 10000}'::jsonb,
    true),
('Professional', 'For growing businesses', 99.00, 990.00,
    '["Advanced analytics", "20 team members", "Priority support", "10 GB storage", "Custom reports"]'::jsonb,
    '{"max_users": 20, "max_storage_gb": 10, "max_api_calls": 100000}'::jsonb,
    true),
('Business', 'For established companies', 299.00, 2990.00,
    '["Enterprise analytics", "100 team members", "24/7 support", "100 GB storage", "Custom integrations", "API access"]'::jsonb,
    '{"max_users": 100, "max_storage_gb": 100, "max_api_calls": 1000000}'::jsonb,
    true),
('Enterprise', 'Custom solutions for large organizations', 999.00, 9990.00,
    '["Unlimited everything", "Unlimited team members", "Dedicated support", "Unlimited storage", "White label", "SLA guarantee"]'::jsonb,
    '{"max_users": -1, "max_storage_gb": -1, "max_api_calls": -1}'::jsonb,
    true);

-- ============================================
-- COMPANIES
-- ============================================

INSERT INTO companies (name, industry, size, settings) VALUES
('TechCorp Solutions', 'Technology', 'Medium (50-200)', '{"timezone": "America/New_York", "currency": "USD"}'::jsonb),
('DataViz Analytics', 'Data & Analytics', 'Small (10-50)', '{"timezone": "America/Los_Angeles", "currency": "USD"}'::jsonb),
('CloudFirst Inc', 'Cloud Services', 'Large (200+)', '{"timezone": "Europe/London", "currency": "GBP"}'::jsonb),
('StartupHub', 'Startup Incubator', 'Small (10-50)', '{"timezone": "America/Chicago", "currency": "USD"}'::jsonb),
('Enterprise Dynamics', 'Enterprise Software', 'Large (200+)', '{"timezone": "Asia/Tokyo", "currency": "JPY"}'::jsonb);

-- ============================================
-- FEATURES
-- ============================================

INSERT INTO features (name, description, category, is_billable) VALUES
('Dashboard Access', 'Access to main analytics dashboard', 'Core', false),
('Custom Reports', 'Create and save custom reports', 'Reporting', true),
('Data Export', 'Export data to CSV/Excel', 'Data', true),
('API Access', 'Programmatic API access', 'Integration', true),
('Real-time Analytics', 'Live data updates', 'Analytics', true),
('User Management', 'Manage team members', 'Admin', false),
('Webhook Integration', 'Configure webhooks for events', 'Integration', true),
('Advanced Filtering', 'Complex data filtering', 'Analytics', true),
('Email Reports', 'Scheduled email reports', 'Reporting', true),
('Mobile App', 'Access via mobile application', 'Core', true);

-- ============================================
-- CREATE SUBSCRIPTIONS
-- ============================================

DO $$
DECLARE
    company_ids UUID[];
    tier_ids UUID[];
    i INTEGER;
BEGIN
    SELECT ARRAY_AGG(id) INTO company_ids FROM companies;
    SELECT ARRAY_AGG(id) INTO tier_ids FROM subscription_tiers;

    FOR i IN 1..array_length(company_ids, 1) LOOP
        INSERT INTO subscriptions (
            company_id,
            tier_id,
            status,
            billing_interval,
            current_period_start,
            current_period_end
        ) VALUES (
            company_ids[i],
            tier_ids[1 + (i % array_length(tier_ids, 1))],
            'active'::subscription_status,
            CASE WHEN i % 2 = 0 THEN 'monthly'::billing_interval ELSE 'yearly'::billing_interval END,
            now() - INTERVAL '30 days',
            now() + INTERVAL '30 days'
        );
    END LOOP;
END $$;

-- ============================================
-- GENERATE USAGE EVENTS (QUICK VERSION - 30 days, less events)
-- ============================================

DO $$
DECLARE
    company_ids UUID[];
    feature_ids UUID[];
    days_back INTEGER;
    events_per_day INTEGER;
    i INTEGER;
    event_time TIMESTAMPTZ;
BEGIN
    SELECT ARRAY_AGG(id) INTO company_ids FROM companies;
    SELECT ARRAY_AGG(id) INTO feature_ids FROM features;

    -- Generate events for past 30 days only
    FOR days_back IN 0..29 LOOP
        -- 5-20 events per day per company (reduced from 10-100)
        events_per_day := 5 + floor(random() * 15);

        FOR i IN 1..events_per_day LOOP
            event_time := (CURRENT_DATE - days_back) + (random() * INTERVAL '24 hours');

            INSERT INTO usage_events (
                company_id,
                feature_id,
                event_type,
                event_data,
                created_at
            ) VALUES (
                company_ids[1 + floor(random() * array_length(company_ids, 1))],
                feature_ids[1 + floor(random() * array_length(feature_ids, 1))],
                (ARRAY['feature_used', 'api_call', 'page_view', 'action_completed']::event_type[])[1 + floor(random() * 4)],
                jsonb_build_object(
                    'duration_ms', floor(random() * 5000),
                    'success', random() > 0.1
                ),
                event_time
            );
        END LOOP;
    END LOOP;
END $$;

-- ============================================
-- POPULATE SEARCH INDEX
-- ============================================

INSERT INTO search_index (entity_type, entity_id, title, content, tags)
SELECT
    'company',
    id,
    name,
    name || ' ' || COALESCE(industry, '') || ' ' || COALESCE(size, ''),
    ARRAY[COALESCE(industry, 'Uncategorized'), COALESCE(size, 'Unknown')]
FROM companies;

INSERT INTO search_index (entity_type, entity_id, title, content, tags)
SELECT
    'feature',
    id,
    name,
    name || ' ' || COALESCE(description, ''),
    ARRAY[category, CASE WHEN is_billable THEN 'billable' ELSE 'free' END]
FROM features;

INSERT INTO search_index (entity_type, entity_id, title, content, tags)
SELECT
    'subscription_tier',
    id,
    name,
    name || ' ' || COALESCE(description, '') || ' $' || price_monthly::TEXT,
    ARRAY['pricing', name]
FROM subscription_tiers;

-- ============================================
-- REFRESH MATERIALIZED VIEWS
-- ============================================

REFRESH MATERIALIZED VIEW daily_metrics_mv;
REFRESH MATERIALIZED VIEW company_analytics_mv;

-- ============================================
-- SUMMARY
-- ============================================

DO $$
DECLARE
    company_count INTEGER;
    subscription_count INTEGER;
    feature_count INTEGER;
    usage_event_count BIGINT;
    revenue_event_count INTEGER;
    activity_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO company_count FROM companies;
    SELECT COUNT(*) INTO subscription_count FROM subscriptions;
    SELECT COUNT(*) INTO feature_count FROM features;
    SELECT COUNT(*) INTO usage_event_count FROM usage_events;
    SELECT COUNT(*) INTO revenue_event_count FROM revenue_events;
    SELECT COUNT(*) INTO activity_count FROM activity_feed;

    RAISE NOTICE '========================================';
    RAISE NOTICE 'Quick Sample Data Generation Complete';
    RAISE NOTICE '========================================';
    RAISE NOTICE 'Companies: %', company_count;
    RAISE NOTICE 'Subscriptions: %', subscription_count;
    RAISE NOTICE 'Features: %', feature_count;
    RAISE NOTICE 'Usage Events: %', usage_event_count;
    RAISE NOTICE 'Revenue Events: %', revenue_event_count;
    RAISE NOTICE 'Activity Feed: %', activity_count;
    RAISE NOTICE '========================================';
    RAISE NOTICE 'This is the QUICK version with ~600-900 events';
    RAISE NOTICE 'Run 005_sample_data.sql for full dataset (90K+ events)';
    RAISE NOTICE '========================================';
END $$;
