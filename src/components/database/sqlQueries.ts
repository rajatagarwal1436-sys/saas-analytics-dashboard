export interface SQLQuery {
  id: string
  title: string
  category: 'Revenue' | 'Growth' | 'Features' | 'Views'
  description: string
  sqlCode: string
  features: string[]
  parameters?: { name: string; type: string; description: string }[]
}

export const sqlQueries: SQLQuery[] = [
  {
    id: 'calculate_mrr',
    title: 'calculate_mrr()',
    category: 'Revenue',
    description: 'Calculate Monthly Recurring Revenue (MRR) and Annual Recurring Revenue (ARR) for active subscriptions',
    sqlCode: `CREATE OR REPLACE FUNCTION calculate_mrr(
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
$$ LANGUAGE plpgsql;`,
    features: [
      'CTEs (Common Table Expressions)',
      'CASE expressions for conditional logic',
      'Aggregate functions (SUM, COUNT)',
      'Multi-table JOINs',
      'Date range filtering',
      'GROUP BY with multiple columns',
      'Function parameters with defaults',
      'RETURNS TABLE structure',
    ],
    parameters: [
      { name: 'target_company_id', type: 'UUID', description: 'Optional company ID to filter results' },
      { name: 'as_of_date', type: 'TIMESTAMPTZ', description: 'Calculate MRR as of this date (defaults to now)' },
    ],
  },
  {
    id: 'calculate_churn_rate',
    title: 'calculate_churn_rate()',
    category: 'Revenue',
    description: 'Calculate customer churn rate between two dates',
    sqlCode: `CREATE OR REPLACE FUNCTION calculate_churn_rate(
    start_date TIMESTAMPTZ,
    end_date TIMESTAMPTZ
)
RETURNS TABLE (
    total_customers_start INTEGER,
    churned_customers INTEGER,
    churn_rate DECIMAL(5,2)
) AS $$
BEGIN
    RETURN QUERY
    WITH period_start AS (
        SELECT COUNT(DISTINCT company_id)::INTEGER as count
        FROM subscriptions
        WHERE status = 'active'
            AND current_period_start <= start_date
            AND current_period_end >= start_date
    ),
    churned AS (
        SELECT COUNT(DISTINCT company_id)::INTEGER as count
        FROM subscriptions
        WHERE status IN ('cancelled', 'expired')
            AND updated_at BETWEEN start_date AND end_date
            AND current_period_end < end_date
    )
    SELECT
        period_start.count as total_customers_start,
        churned.count as churned_customers,
        CASE
            WHEN period_start.count > 0 THEN
                (churned.count::DECIMAL / period_start.count * 100)::DECIMAL(5,2)
            ELSE 0::DECIMAL(5,2)
        END as churn_rate
    FROM period_start, churned;
END;
$$ LANGUAGE plpgsql;`,
    features: [
      'Multiple CTEs for complex calculations',
      'Date range filtering',
      'DISTINCT aggregation',
      'Division and percentage calculation',
      'CASE for null handling',
      'Type casting (::INTEGER, ::DECIMAL)',
    ],
    parameters: [
      { name: 'start_date', type: 'TIMESTAMPTZ', description: 'Start of the period' },
      { name: 'end_date', type: 'TIMESTAMPTZ', description: 'End of the period' },
    ],
  },
  {
    id: 'get_user_growth_metrics',
    title: 'get_user_growth_metrics()',
    category: 'Growth',
    description: 'Calculate user growth over time with period-over-period comparisons',
    sqlCode: `CREATE OR REPLACE FUNCTION get_user_growth_metrics(
    interval_type TEXT DEFAULT 'daily',
    num_periods INTEGER DEFAULT 30
)
RETURNS TABLE (
    period_start TIMESTAMPTZ,
    new_users INTEGER,
    total_users INTEGER,
    growth_rate DECIMAL(5,2)
) AS $$
BEGIN
    RETURN QUERY
    WITH date_series AS (
        SELECT generate_series(
            date_trunc(interval_type, NOW() - (num_periods || ' ' || interval_type)::INTERVAL),
            date_trunc(interval_type, NOW()),
            ('1 ' || interval_type)::INTERVAL
        ) as period_start
    ),
    user_counts AS (
        SELECT
            date_trunc(interval_type, p.created_at) as period,
            COUNT(*)::INTEGER as new_users
        FROM profiles p
        WHERE p.created_at >= date_trunc(interval_type, NOW() - (num_periods || ' ' || interval_type)::INTERVAL)
        GROUP BY date_trunc(interval_type, p.created_at)
    )
    SELECT
        ds.period_start,
        COALESCE(uc.new_users, 0)::INTEGER as new_users,
        (SELECT COUNT(*)::INTEGER FROM profiles WHERE created_at <= ds.period_start) as total_users,
        CASE
            WHEN LAG(COALESCE(uc.new_users, 0)) OVER (ORDER BY ds.period_start) > 0
            THEN ((COALESCE(uc.new_users, 0)::DECIMAL - LAG(COALESCE(uc.new_users, 0)) OVER (ORDER BY ds.period_start)) / LAG(COALESCE(uc.new_users, 0)) OVER (ORDER BY ds.period_start) * 100)::DECIMAL(5,2)
            ELSE 0::DECIMAL(5,2)
        END as growth_rate
    FROM date_series ds
    LEFT JOIN user_counts uc ON ds.period_start = uc.period
    ORDER BY ds.period_start;
END;
$$ LANGUAGE plpgsql;`,
    features: [
      'generate_series for date ranges',
      'Window functions (LAG)',
      'Dynamic interval calculations',
      'LEFT JOIN for complete date series',
      'Subqueries for cumulative counts',
      'COALESCE for null handling',
      'Growth rate calculation',
    ],
    parameters: [
      { name: 'interval_type', type: 'TEXT', description: 'daily, weekly, or monthly' },
      { name: 'num_periods', type: 'INTEGER', description: 'Number of periods to analyze' },
    ],
  },
  {
    id: 'get_top_features',
    title: 'get_top_features()',
    category: 'Features',
    description: 'Get most used features ranked by usage events',
    sqlCode: `CREATE OR REPLACE FUNCTION get_top_features(
    time_period TEXT DEFAULT '30 days',
    limit_count INTEGER DEFAULT 10
)
RETURNS TABLE (
    feature_id UUID,
    feature_name TEXT,
    category feature_category,
    usage_count BIGINT,
    unique_users BIGINT
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        f.id as feature_id,
        f.name as feature_name,
        f.category,
        COUNT(ue.id) as usage_count,
        COUNT(DISTINCT ue.user_id) as unique_users
    FROM features f
    LEFT JOIN usage_events ue ON f.id = ue.feature_id
        AND ue.created_at >= NOW() - time_period::INTERVAL
    GROUP BY f.id, f.name, f.category
    ORDER BY usage_count DESC
    LIMIT limit_count;
END;
$$ LANGUAGE plpgsql;`,
    features: [
      'Aggregate functions (COUNT)',
      'DISTINCT for unique counts',
      'LEFT JOIN with date filtering',
      'Custom enum type (feature_category)',
      'INTERVAL for dynamic time periods',
      'LIMIT for top N results',
    ],
    parameters: [
      { name: 'time_period', type: 'TEXT', description: 'Time period like "30 days" or "7 days"' },
      { name: 'limit_count', type: 'INTEGER', description: 'Maximum number of results to return' },
    ],
  },
  {
    id: 'get_cohort_retention',
    title: 'get_cohort_retention()',
    category: 'Growth',
    description: 'Calculate cohort retention rates by signup month',
    sqlCode: `CREATE OR REPLACE FUNCTION get_cohort_retention(
    cohort_months INTEGER DEFAULT 6
)
RETURNS TABLE (
    cohort_month DATE,
    cohort_size INTEGER,
    month_0_retained INTEGER,
    month_1_retained INTEGER,
    month_2_retained INTEGER,
    month_3_retained INTEGER,
    retention_rate DECIMAL(5,2)
) AS $$
BEGIN
    RETURN QUERY
    WITH cohorts AS (
        SELECT
            DATE_TRUNC('month', created_at)::DATE as cohort_month,
            id as user_id,
            created_at
        FROM profiles
        WHERE created_at >= DATE_TRUNC('month', NOW() - (cohort_months || ' months')::INTERVAL)
    ),
    retention_data AS (
        SELECT
            c.cohort_month,
            COUNT(DISTINCT c.user_id)::INTEGER as cohort_size,
            COUNT(DISTINCT CASE WHEN ue.created_at >= c.created_at THEN c.user_id END)::INTEGER as month_0,
            COUNT(DISTINCT CASE WHEN ue.created_at >= c.created_at + INTERVAL '1 month' THEN c.user_id END)::INTEGER as month_1,
            COUNT(DISTINCT CASE WHEN ue.created_at >= c.created_at + INTERVAL '2 months' THEN c.user_id END)::INTEGER as month_2,
            COUNT(DISTINCT CASE WHEN ue.created_at >= c.created_at + INTERVAL '3 months' THEN c.user_id END)::INTEGER as month_3
        FROM cohorts c
        LEFT JOIN usage_events ue ON c.user_id = ue.user_id
        GROUP BY c.cohort_month
    )
    SELECT
        rd.cohort_month,
        rd.cohort_size,
        rd.month_0 as month_0_retained,
        rd.month_1 as month_1_retained,
        rd.month_2 as month_2_retained,
        rd.month_3 as month_3_retained,
        CASE
            WHEN rd.cohort_size > 0 THEN (rd.month_3::DECIMAL / rd.cohort_size * 100)::DECIMAL(5,2)
            ELSE 0::DECIMAL(5,2)
        END as retention_rate
    FROM retention_data rd
    ORDER BY rd.cohort_month DESC;
END;
$$ LANGUAGE plpgsql;`,
    features: [
      'Multi-level CTEs',
      'DATE_TRUNC for cohort grouping',
      'Conditional aggregation with CASE',
      'INTERVAL arithmetic for time periods',
      'Complex GROUP BY logic',
      'Retention percentage calculation',
    ],
    parameters: [
      { name: 'cohort_months', type: 'INTEGER', description: 'Number of months of cohorts to analyze' },
    ],
  },
  {
    id: 'get_feature_trends',
    title: 'get_feature_trends()',
    category: 'Features',
    description: 'Analyze feature usage trends with moving averages',
    sqlCode: `CREATE OR REPLACE FUNCTION get_feature_trends(
    days_back INTEGER DEFAULT 30
)
RETURNS TABLE (
    feature_name TEXT,
    usage_date DATE,
    daily_usage BIGINT,
    moving_avg DECIMAL(10,2),
    trend_direction TEXT
) AS $$
BEGIN
    RETURN QUERY
    WITH daily_usage AS (
        SELECT
            f.name as feature_name,
            DATE(ue.created_at) as usage_date,
            COUNT(*) as usage_count
        FROM usage_events ue
        JOIN features f ON ue.feature_id = f.id
        WHERE ue.created_at >= CURRENT_DATE - days_back
        GROUP BY f.name, DATE(ue.created_at)
    ),
    with_moving_avg AS (
        SELECT
            du.feature_name,
            du.usage_date,
            du.usage_count,
            AVG(du.usage_count) OVER (
                PARTITION BY du.feature_name
                ORDER BY du.usage_date
                ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
            ) as moving_avg
        FROM daily_usage du
    )
    SELECT
        wma.feature_name,
        wma.usage_date,
        wma.usage_count as daily_usage,
        wma.moving_avg::DECIMAL(10,2),
        CASE
            WHEN wma.usage_count > wma.moving_avg * 1.1 THEN 'up'
            WHEN wma.usage_count < wma.moving_avg * 0.9 THEN 'down'
            ELSE 'stable'
        END as trend_direction
    FROM with_moving_avg wma
    ORDER BY wma.feature_name, wma.usage_date DESC;
END;
$$ LANGUAGE plpgsql;`,
    features: [
      'Window functions (AVG OVER)',
      'PARTITION BY for grouped calculations',
      'Moving average with ROWS BETWEEN',
      'Trend direction calculation',
      'Date filtering and grouping',
      'Multiple CTEs for staged calculations',
    ],
    parameters: [
      { name: 'days_back', type: 'INTEGER', description: 'Number of days to analyze' },
    ],
  },
]
