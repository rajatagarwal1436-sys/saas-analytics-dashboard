-- SaaS Analytics Dashboard - Triggers and Functions
-- This migration creates all stored procedures, functions, and triggers

-- ============================================
-- UTILITY FUNCTIONS
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at trigger to relevant tables
CREATE TRIGGER update_companies_updated_at BEFORE UPDATE ON companies
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_subscription_tiers_updated_at BEFORE UPDATE ON subscription_tiers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_subscriptions_updated_at BEFORE UPDATE ON subscriptions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_features_updated_at BEFORE UPDATE ON features
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_search_index_updated_at BEFORE UPDATE ON search_index
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- ACTIVITY FEED AUTOMATION
-- ============================================

-- Function to log subscription changes to activity feed
CREATE OR REPLACE FUNCTION log_subscription_activity()
RETURNS TRIGGER AS $$
DECLARE
    activity_title TEXT;
    activity_desc TEXT;
    company_name TEXT;
BEGIN
    -- Get company name
    SELECT name INTO company_name FROM companies WHERE id = NEW.company_id;

    IF TG_OP = 'INSERT' THEN
        activity_title := 'New Subscription Created';
        activity_desc := company_name || ' subscribed to a new plan';
    ELSIF TG_OP = 'UPDATE' AND OLD.status != NEW.status THEN
        activity_title := 'Subscription Status Changed';
        activity_desc := company_name || ' subscription changed from ' || OLD.status || ' to ' || NEW.status;
    ELSE
        RETURN NEW;
    END IF;

    INSERT INTO activity_feed (
        company_id,
        activity_type,
        title,
        description,
        metadata,
        is_public
    ) VALUES (
        NEW.company_id,
        'subscription_change',
        activity_title,
        activity_desc,
        jsonb_build_object(
            'subscription_id', NEW.id,
            'old_status', OLD.status,
            'new_status', NEW.status
        ),
        true
    );

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_log_subscription_activity
    AFTER INSERT OR UPDATE ON subscriptions
    FOR EACH ROW
    EXECUTE FUNCTION log_subscription_activity();

-- Function to log user signups
CREATE OR REPLACE FUNCTION log_user_signup()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO activity_feed (
        company_id,
        user_id,
        activity_type,
        title,
        description,
        metadata,
        is_public
    ) VALUES (
        NEW.company_id,
        NEW.id,
        'user_signup',
        'New User Joined',
        coalesce(NEW.full_name, 'A new user') || ' joined the platform',
        jsonb_build_object('user_id', NEW.id),
        true
    );

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_log_user_signup
    AFTER INSERT ON profiles
    FOR EACH ROW
    EXECUTE FUNCTION log_user_signup();

-- ============================================
-- REVENUE EVENT AUTOMATION
-- ============================================

-- Function to create revenue event on subscription creation
CREATE OR REPLACE FUNCTION create_subscription_revenue_event()
RETURNS TRIGGER AS $$
DECLARE
    tier_price DECIMAL(10,2);
BEGIN
    IF TG_OP = 'INSERT' THEN
        -- Get tier price based on billing interval
        SELECT
            CASE
                WHEN NEW.billing_interval = 'yearly' THEN price_yearly
                ELSE price_monthly
            END INTO tier_price
        FROM subscription_tiers
        WHERE id = NEW.tier_id;

        -- Create revenue event
        INSERT INTO revenue_events (
            company_id,
            subscription_id,
            event_type,
            amount,
            metadata
        ) VALUES (
            NEW.company_id,
            NEW.id,
            'subscription_created',
            tier_price,
            jsonb_build_object(
                'tier_id', NEW.tier_id,
                'billing_interval', NEW.billing_interval
            )
        );
    ELSIF TG_OP = 'UPDATE' THEN
        -- Handle status changes
        IF OLD.status != NEW.status THEN
            IF NEW.status = 'cancelled' THEN
                INSERT INTO revenue_events (
                    company_id,
                    subscription_id,
                    event_type,
                    amount,
                    metadata
                ) VALUES (
                    NEW.company_id,
                    NEW.id,
                    'cancellation',
                    0,
                    jsonb_build_object('cancelled_at', NEW.cancelled_at)
                );
            END IF;
        END IF;

        -- Handle tier changes (upgrades/downgrades)
        IF OLD.tier_id != NEW.tier_id THEN
            DECLARE
                old_price DECIMAL(10,2);
                new_price DECIMAL(10,2);
                event_type_value revenue_event_type;
            BEGIN
                SELECT
                    CASE
                        WHEN NEW.billing_interval = 'yearly' THEN price_yearly
                        ELSE price_monthly
                    END INTO old_price
                FROM subscription_tiers
                WHERE id = OLD.tier_id;

                SELECT
                    CASE
                        WHEN NEW.billing_interval = 'yearly' THEN price_yearly
                        ELSE price_monthly
                    END INTO new_price
                FROM subscription_tiers
                WHERE id = NEW.tier_id;

                event_type_value := CASE
                    WHEN new_price > old_price THEN 'upgrade'::revenue_event_type
                    ELSE 'downgrade'::revenue_event_type
                END;

                INSERT INTO revenue_events (
                    company_id,
                    subscription_id,
                    event_type,
                    amount,
                    metadata
                ) VALUES (
                    NEW.company_id,
                    NEW.id,
                    event_type_value,
                    new_price - old_price,
                    jsonb_build_object(
                        'old_tier_id', OLD.tier_id,
                        'new_tier_id', NEW.tier_id,
                        'old_price', old_price,
                        'new_price', new_price
                    )
                );
            END;
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_create_subscription_revenue_event
    AFTER INSERT OR UPDATE ON subscriptions
    FOR EACH ROW
    EXECUTE FUNCTION create_subscription_revenue_event();

-- ============================================
-- ANALYTICS FUNCTIONS
-- ============================================

-- Function to calculate MRR (Monthly Recurring Revenue)
CREATE OR REPLACE FUNCTION calculate_mrr(
    target_company_id UUID DEFAULT NULL,
    as_of_date TIMESTAMPTZ DEFAULT now()
)
RETURNS TABLE (
    company_id UUID,
    company_name TEXT,
    mrr DECIMAL(10,2),
    arr DECIMAL(10,2),
    active_subscriptions INTEGER
) AS $$
BEGIN
    RETURN QUERY
    WITH active_subs AS (
        SELECT
            s.company_id,
            c.name as company_name,
            s.id as subscription_id,
            s.billing_interval,
            CASE
                WHEN s.billing_interval = 'yearly' THEN st.price_yearly
                ELSE st.price_monthly
            END as price,
            CASE
                WHEN s.billing_interval = 'yearly' THEN st.price_yearly / 12
                ELSE st.price_monthly
            END as monthly_price
        FROM subscriptions s
        JOIN companies c ON s.company_id = c.id
        JOIN subscription_tiers st ON s.tier_id = st.id
        WHERE s.status IN ('active', 'trial')
            AND s.current_period_start <= as_of_date
            AND s.current_period_end >= as_of_date
            AND (target_company_id IS NULL OR s.company_id = target_company_id)
    )
    SELECT
        active_subs.company_id,
        active_subs.company_name,
        SUM(active_subs.monthly_price)::DECIMAL(10,2) as mrr,
        (SUM(active_subs.monthly_price) * 12)::DECIMAL(10,2) as arr,
        COUNT(active_subs.subscription_id)::INTEGER as active_subscriptions
    FROM active_subs
    GROUP BY active_subs.company_id, active_subs.company_name
    ORDER BY mrr DESC;
END;
$$ LANGUAGE plpgsql;

-- Function to calculate churn rate
CREATE OR REPLACE FUNCTION calculate_churn_rate(
    start_date TIMESTAMPTZ,
    end_date TIMESTAMPTZ
)
RETURNS TABLE (
    customer_churn_rate DECIMAL(5,2),
    mrr_churn_rate DECIMAL(5,2),
    churned_customers INTEGER,
    total_customers INTEGER,
    churned_mrr DECIMAL(10,2),
    total_mrr DECIMAL(10,2)
) AS $$
DECLARE
    start_customers INTEGER;
    end_customers INTEGER;
    churned INTEGER;
    start_mrr DECIMAL(10,2);
    end_mrr DECIMAL(10,2);
    lost_mrr DECIMAL(10,2);
BEGIN
    -- Count customers at start
    SELECT COUNT(DISTINCT company_id) INTO start_customers
    FROM subscriptions
    WHERE status IN ('active', 'trial')
        AND current_period_start <= start_date
        AND current_period_end >= start_date;

    -- Count customers at end
    SELECT COUNT(DISTINCT company_id) INTO end_customers
    FROM subscriptions
    WHERE status IN ('active', 'trial')
        AND current_period_start <= end_date
        AND current_period_end >= end_date;

    -- Count churned customers
    SELECT COUNT(*) INTO churned
    FROM subscriptions
    WHERE status = 'cancelled'
        AND cancelled_at BETWEEN start_date AND end_date;

    -- Calculate MRR at start
    SELECT COALESCE(SUM(mrr), 0) INTO start_mrr
    FROM calculate_mrr(NULL, start_date);

    -- Calculate MRR at end
    SELECT COALESCE(SUM(mrr), 0) INTO end_mrr
    FROM calculate_mrr(NULL, end_date);

    lost_mrr := start_mrr - end_mrr;

    RETURN QUERY SELECT
        CASE WHEN start_customers > 0
            THEN (churned::DECIMAL / start_customers * 100)::DECIMAL(5,2)
            ELSE 0::DECIMAL(5,2)
        END as customer_churn_rate,
        CASE WHEN start_mrr > 0
            THEN (lost_mrr / start_mrr * 100)::DECIMAL(5,2)
            ELSE 0::DECIMAL(5,2)
        END as mrr_churn_rate,
        churned as churned_customers,
        start_customers as total_customers,
        lost_mrr as churned_mrr,
        start_mrr as total_mrr;
END;
$$ LANGUAGE plpgsql;

-- Function to get user growth metrics
CREATE OR REPLACE FUNCTION get_user_growth_metrics(
    interval_type TEXT DEFAULT 'daily', -- 'daily', 'weekly', 'monthly'
    num_periods INTEGER DEFAULT 30
)
RETURNS TABLE (
    period_start TIMESTAMPTZ,
    period_end TIMESTAMPTZ,
    new_users INTEGER,
    total_users INTEGER,
    growth_rate DECIMAL(5,2)
) AS $$
BEGIN
    RETURN QUERY
    WITH RECURSIVE date_series AS (
        SELECT
            CASE interval_type
                WHEN 'monthly' THEN date_trunc('month', now()) - (num_periods || ' months')::INTERVAL
                WHEN 'weekly' THEN date_trunc('week', now()) - (num_periods || ' weeks')::INTERVAL
                ELSE date_trunc('day', now()) - (num_periods || ' days')::INTERVAL
            END as period_start
        UNION ALL
        SELECT
            CASE interval_type
                WHEN 'monthly' THEN period_start + '1 month'::INTERVAL
                WHEN 'weekly' THEN period_start + '1 week'::INTERVAL
                ELSE period_start + '1 day'::INTERVAL
            END
        FROM date_series
        WHERE period_start < date_trunc(
            CASE interval_type
                WHEN 'monthly' THEN 'month'
                WHEN 'weekly' THEN 'week'
                ELSE 'day'
            END,
            now()
        )
    ),
    period_data AS (
        SELECT
            ds.period_start,
            CASE interval_type
                WHEN 'monthly' THEN ds.period_start + '1 month'::INTERVAL
                WHEN 'weekly' THEN ds.period_start + '1 week'::INTERVAL
                ELSE ds.period_start + '1 day'::INTERVAL
            END as period_end,
            COUNT(p.id) FILTER (
                WHERE p.created_at >= ds.period_start
                AND p.created_at < CASE interval_type
                    WHEN 'monthly' THEN ds.period_start + '1 month'::INTERVAL
                    WHEN 'weekly' THEN ds.period_start + '1 week'::INTERVAL
                    ELSE ds.period_start + '1 day'::INTERVAL
                END
            )::INTEGER as new_users,
            COUNT(p.id) FILTER (
                WHERE p.created_at < CASE interval_type
                    WHEN 'monthly' THEN ds.period_start + '1 month'::INTERVAL
                    WHEN 'weekly' THEN ds.period_start + '1 week'::INTERVAL
                    ELSE ds.period_start + '1 day'::INTERVAL
                END
            )::INTEGER as total_users
        FROM date_series ds
        CROSS JOIN profiles p
        GROUP BY ds.period_start
    )
    SELECT
        pd.period_start,
        pd.period_end,
        pd.new_users,
        pd.total_users,
        CASE
            WHEN LAG(pd.total_users) OVER (ORDER BY pd.period_start) > 0
            THEN ((pd.total_users::DECIMAL - LAG(pd.total_users) OVER (ORDER BY pd.period_start))
                  / LAG(pd.total_users) OVER (ORDER BY pd.period_start) * 100)::DECIMAL(5,2)
            ELSE 0::DECIMAL(5,2)
        END as growth_rate
    FROM period_data pd
    ORDER BY pd.period_start;
END;
$$ LANGUAGE plpgsql;

-- Function to get top features by usage
CREATE OR REPLACE FUNCTION get_top_features(
    time_period INTERVAL DEFAULT '30 days',
    limit_count INTEGER DEFAULT 10
)
RETURNS TABLE (
    feature_id UUID,
    feature_name TEXT,
    category TEXT,
    usage_count BIGINT,
    unique_users BIGINT,
    unique_companies BIGINT
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        f.id as feature_id,
        f.name as feature_name,
        f.category,
        COUNT(ue.id) as usage_count,
        COUNT(DISTINCT ue.user_id) as unique_users,
        COUNT(DISTINCT ue.company_id) as unique_companies
    FROM features f
    LEFT JOIN usage_events ue ON f.id = ue.feature_id
        AND ue.created_at >= now() - time_period
    GROUP BY f.id, f.name, f.category
    ORDER BY usage_count DESC
    LIMIT limit_count;
END;
$$ LANGUAGE plpgsql;

-- Function to get cohort retention analysis
CREATE OR REPLACE FUNCTION get_cohort_retention(
    cohort_months INTEGER DEFAULT 6
)
RETURNS TABLE (
    cohort_month DATE,
    month_number INTEGER,
    users_in_cohort INTEGER,
    active_users INTEGER,
    retention_rate DECIMAL(5,2)
) AS $$
BEGIN
    RETURN QUERY
    WITH cohorts AS (
        SELECT
            DATE_TRUNC('month', p.created_at)::DATE as cohort_month,
            p.id as user_id
        FROM profiles p
        WHERE p.created_at >= DATE_TRUNC('month', now()) - (cohort_months || ' months')::INTERVAL
    ),
    cohort_size AS (
        SELECT
            cohort_month,
            COUNT(user_id) as users_in_cohort
        FROM cohorts
        GROUP BY cohort_month
    ),
    cohort_activity AS (
        SELECT
            c.cohort_month,
            EXTRACT(MONTH FROM AGE(DATE_TRUNC('month', ue.created_at), c.cohort_month))::INTEGER as month_number,
            COUNT(DISTINCT c.user_id) as active_users
        FROM cohorts c
        LEFT JOIN usage_events ue ON c.user_id = ue.user_id
            AND ue.created_at >= c.cohort_month
        GROUP BY c.cohort_month, month_number
    )
    SELECT
        ca.cohort_month,
        ca.month_number,
        cs.users_in_cohort::INTEGER,
        ca.active_users::INTEGER,
        (ca.active_users::DECIMAL / cs.users_in_cohort * 100)::DECIMAL(5,2) as retention_rate
    FROM cohort_activity ca
    JOIN cohort_size cs ON ca.cohort_month = cs.cohort_month
    WHERE ca.month_number >= 0
    ORDER BY ca.cohort_month DESC, ca.month_number;
END;
$$ LANGUAGE plpgsql;

-- Function to get feature trends with rankings
CREATE OR REPLACE FUNCTION get_feature_trends(
    days_back INTEGER DEFAULT 30
)
RETURNS TABLE (
    date DATE,
    feature_id UUID,
    feature_name TEXT,
    daily_usage BIGINT,
    moving_avg_7day DECIMAL(10,2),
    daily_rank INTEGER,
    trend_direction TEXT
) AS $$
BEGIN
    RETURN QUERY
    WITH daily_usage AS (
        SELECT
            DATE(ue.created_at) as usage_date,
            f.id as feature_id,
            f.name as feature_name,
            COUNT(*) as usage_count
        FROM usage_events ue
        JOIN features f ON ue.feature_id = f.id
        WHERE ue.created_at >= CURRENT_DATE - days_back
        GROUP BY DATE(ue.created_at), f.id, f.name
    ),
    with_moving_avg AS (
        SELECT
            du.usage_date,
            du.feature_id,
            du.feature_name,
            du.usage_count,
            AVG(du.usage_count) OVER (
                PARTITION BY du.feature_id
                ORDER BY du.usage_date
                ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
            ) as moving_avg,
            RANK() OVER (
                PARTITION BY du.usage_date
                ORDER BY du.usage_count DESC
            ) as daily_rank
        FROM daily_usage du
    )
    SELECT
        wma.usage_date::DATE as date,
        wma.feature_id,
        wma.feature_name,
        wma.usage_count as daily_usage,
        wma.moving_avg::DECIMAL(10,2) as moving_avg_7day,
        wma.daily_rank::INTEGER,
        CASE
            WHEN wma.usage_count > wma.moving_avg * 1.1 THEN 'up'
            WHEN wma.usage_count < wma.moving_avg * 0.9 THEN 'down'
            ELSE 'stable'
        END as trend_direction
    FROM with_moving_avg wma
    ORDER BY wma.usage_date DESC, wma.daily_rank;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- HELPER FUNCTIONS
-- ============================================

-- Function to refresh all materialized views (will be created in next migration)
CREATE OR REPLACE FUNCTION refresh_analytics_views()
RETURNS void AS $$
BEGIN
    REFRESH MATERIALIZED VIEW CONCURRENTLY daily_metrics_mv;
    REFRESH MATERIALIZED VIEW CONCURRENTLY company_analytics_mv;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON FUNCTION calculate_mrr IS 'Calculates Monthly Recurring Revenue and ARR for companies';
COMMENT ON FUNCTION calculate_churn_rate IS 'Calculates customer and MRR churn rate for a given period';
COMMENT ON FUNCTION get_user_growth_metrics IS 'Returns user growth metrics with configurable time intervals';
COMMENT ON FUNCTION get_top_features IS 'Returns top features by usage count';
COMMENT ON FUNCTION get_cohort_retention IS 'Calculates cohort-based retention analysis';
COMMENT ON FUNCTION get_feature_trends IS 'Returns feature usage trends with 7-day moving average and rankings';
