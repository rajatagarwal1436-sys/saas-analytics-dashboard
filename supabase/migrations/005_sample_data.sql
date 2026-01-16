-- SaaS Analytics Dashboard - Sample Data Generation
-- This migration creates realistic sample data for development and testing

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
('Enterprise Dynamics', 'Enterprise Software', 'Large (200+)', '{"timezone": "Asia/Tokyo", "currency": "JPY"}'::jsonb),
('MarketingPro', 'Marketing', 'Medium (50-200)', '{"timezone": "America/Denver", "currency": "USD"}'::jsonb),
('FinTech Innovations', 'Finance', 'Medium (50-200)', '{"timezone": "America/New_York", "currency": "USD"}'::jsonb),
('HealthTech Solutions', 'Healthcare', 'Small (10-50)', '{"timezone": "America/Los_Angeles", "currency": "USD"}'::jsonb),
('EduLearn Platform', 'Education', 'Medium (50-200)', '{"timezone": "Europe/Berlin", "currency": "EUR"}'::jsonb),
('RetailConnect', 'Retail', 'Large (200+)', '{"timezone": "America/Chicago", "currency": "USD"}'::jsonb);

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
('Mobile App', 'Access via mobile application', 'Core', true),
('White Label', 'Custom branding options', 'Enterprise', true),
('SSO Integration', 'Single sign-on support', 'Security', true),
('Audit Logs', 'Detailed activity logging', 'Security', true),
('Data Backup', 'Automated data backups', 'Data', true),
('Priority Support', '24/7 priority customer support', 'Support', true);

-- ============================================
-- CREATE TEST USERS AND SUBSCRIPTIONS
-- ============================================

-- Note: In a real scenario, users would be created via Supabase Auth
-- This creates the profile data assuming auth.users entries exist
-- For now, we'll use placeholder UUIDs that would match auth.users

-- Create a helper function to generate sample data
CREATE OR REPLACE FUNCTION generate_sample_subscriptions()
RETURNS void AS $$
DECLARE
    company_rec RECORD;
    tier_ids UUID[];
    tier_id UUID;
    start_date TIMESTAMPTZ;
    billing_type billing_interval;
    sub_status subscription_status;
BEGIN
    -- Get all tier IDs
    SELECT ARRAY_AGG(id) INTO tier_ids FROM subscription_tiers;

    -- Create subscriptions for each company
    FOR company_rec IN SELECT id FROM companies LOOP
        -- Random tier
        tier_id := tier_ids[1 + floor(random() * array_length(tier_ids, 1))];

        -- Random start date in the past 180 days
        start_date := now() - (random() * INTERVAL '180 days');

        -- Random billing interval
        billing_type := CASE WHEN random() > 0.5 THEN 'monthly'::billing_interval ELSE 'yearly'::billing_interval END;

        -- Mostly active, some trials, few cancelled
        sub_status := CASE
            WHEN random() > 0.9 THEN 'trial'::subscription_status
            WHEN random() > 0.95 THEN 'cancelled'::subscription_status
            ELSE 'active'::subscription_status
        END;

        INSERT INTO subscriptions (
            company_id,
            tier_id,
            status,
            billing_interval,
            current_period_start,
            current_period_end,
            trial_ends_at,
            cancelled_at
        ) VALUES (
            company_rec.id,
            tier_id,
            sub_status,
            billing_type,
            start_date,
            CASE
                WHEN billing_type = 'monthly' THEN start_date + INTERVAL '1 month'
                ELSE start_date + INTERVAL '1 year'
            END,
            CASE WHEN sub_status = 'trial' THEN start_date + INTERVAL '14 days' ELSE NULL END,
            CASE WHEN sub_status = 'cancelled' THEN start_date + (random() * INTERVAL '90 days') ELSE NULL END
        );
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Generate subscriptions
SELECT generate_sample_subscriptions();

-- ============================================
-- GENERATE USAGE EVENTS
-- ============================================

CREATE OR REPLACE FUNCTION generate_sample_usage_events()
RETURNS void AS $$
DECLARE
    company_rec RECORD;
    feature_id_var UUID;
    days_back INTEGER;
    events_per_day INTEGER;
    i INTEGER;
    event_time TIMESTAMPTZ;
BEGIN
    -- Generate usage events for past 90 days
    FOR company_rec IN SELECT id FROM companies LOOP
        FOR days_back IN 0..89 LOOP
            -- Random number of events per day (10-100)
            events_per_day := 10 + floor(random() * 90);

            FOR i IN 1..events_per_day LOOP
                -- Random feature
                SELECT id INTO feature_id_var FROM features ORDER BY random() LIMIT 1;

                -- Random time during the day
                event_time := (CURRENT_DATE - days_back) + (random() * INTERVAL '24 hours');

                INSERT INTO usage_events (
                    company_id,
                    feature_id,
                    event_type,
                    event_data,
                    created_at
                ) VALUES (
                    company_rec.id,
                    feature_id_var,
                    (ARRAY['feature_used', 'api_call', 'page_view', 'action_completed']::event_type[])[1 + floor(random() * 4)],
                    jsonb_build_object(
                        'duration_ms', floor(random() * 5000),
                        'success', random() > 0.1,
                        'metadata', jsonb_build_object('random_value', floor(random() * 1000))
                    ),
                    event_time
                );
            END LOOP;
        END LOOP;
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Generate usage events (this may take a minute)
SELECT generate_sample_usage_events();

-- ============================================
-- POPULATE SEARCH INDEX
-- ============================================

-- Index companies
INSERT INTO search_index (entity_type, entity_id, title, content, tags)
SELECT
    'company',
    id,
    name,
    name || ' ' || COALESCE(industry, '') || ' ' || COALESCE(size, ''),
    ARRAY[COALESCE(industry, 'Uncategorized'), COALESCE(size, 'Unknown')]
FROM companies;

-- Index features
INSERT INTO search_index (entity_type, entity_id, title, content, tags)
SELECT
    'feature',
    id,
    name,
    name || ' ' || COALESCE(description, ''),
    ARRAY[category, CASE WHEN is_billable THEN 'billable' ELSE 'free' END]
FROM features;

-- Index subscription tiers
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
-- CREATE ADMIN USER PROFILE
-- ============================================

-- Note: This assumes you'll create an admin user via Supabase Auth
-- After creating the user, update this with their actual UUID

-- Example (replace with actual user UUID after creation):
-- INSERT INTO profiles (id, role, full_name, status)
-- VALUES ('YOUR-USER-UUID-HERE', 'admin', 'Admin User', 'active');

-- ============================================
-- SUMMARY STATISTICS
-- ============================================

-- Display summary of generated data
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
    RAISE NOTICE 'Sample Data Generation Complete';
    RAISE NOTICE '========================================';
    RAISE NOTICE 'Companies: %', company_count;
    RAISE NOTICE 'Subscriptions: %', subscription_count;
    RAISE NOTICE 'Features: %', feature_count;
    RAISE NOTICE 'Usage Events: %', usage_event_count;
    RAISE NOTICE 'Revenue Events: %', revenue_event_count;
    RAISE NOTICE 'Activity Feed: %', activity_count;
    RAISE NOTICE '========================================';
END $$;

-- ============================================
-- CLEANUP FUNCTIONS
-- ============================================

-- Drop temporary functions
DROP FUNCTION IF EXISTS generate_sample_subscriptions();
DROP FUNCTION IF EXISTS generate_sample_usage_events();

-- ============================================
-- NOTES
-- ============================================

-- To regenerate sample data:
-- 1. Truncate tables (in reverse dependency order)
-- 2. Re-run this migration
-- 3. Refresh materialized views

-- To add more companies/data:
-- - Insert into companies table
-- - Run generate_sample_subscriptions() function
-- - Run generate_sample_usage_events() function
-- - Refresh materialized views
