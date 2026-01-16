// Metrics and analytics types

export interface MRRMetric {
  company_id: string
  company_name: string
  mrr: number
  arr: number
  active_subscriptions: number
}

export interface ChurnMetric {
  customer_churn_rate: number
  mrr_churn_rate: number
  churned_customers: number
  total_customers: number
  churned_mrr: number
  total_mrr: number
}

export interface UserGrowthMetric {
  period_start: string
  period_end: string
  new_users: number
  total_users: number
  growth_rate: number
}

export interface TopFeature {
  feature_id: string
  feature_name: string
  category: string | null
  usage_count: number
  unique_users: number
  unique_companies: number
}

export interface CohortRetention {
  cohort_month: string
  month_number: number
  users_in_cohort: number
  active_users: number
  retention_rate: number
}

export interface FeatureTrend {
  date: string
  feature_id: string
  feature_name: string
  daily_usage: number
  moving_avg_7day: number
  daily_rank: number
  trend_direction: string
}

export interface DailyMetric {
  metric_date: string
  new_users: number
  revenue: number
  transactions: number
  usage_events: number
  active_users: number
  active_companies: number
  new_subscriptions: number
  cumulative_users: number
  cumulative_revenue: number
  avg_new_users_7d: number
  avg_revenue_7d: number
  avg_active_users_7d: number
}

export interface CompanyAnalytic {
  company_id: string
  company_name: string
  industry: string | null
  size: string | null
  company_created_at: string
  total_users: number
  new_users_30d: number
  last_user_joined: string | null
  total_usage_events: number
  usage_events_30d: number
  active_users: number
  features_used: number
  last_activity: string | null
  total_revenue: number
  revenue_30d: number
  total_transactions: number
  subscription_status: string | null
  tier_id: string | null
  billing_interval: string | null
  current_period_start: string | null
  current_period_end: string | null
  last_updated: string
}
