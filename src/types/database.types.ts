// TypeScript types for Supabase database schema
// Generated based on the database migrations

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type UserRole = 'admin' | 'user' | 'viewer'
export type AccountStatus = 'active' | 'inactive' | 'suspended'
export type SubscriptionStatus = 'trial' | 'active' | 'past_due' | 'cancelled' | 'expired'
export type BillingInterval = 'monthly' | 'yearly'
export type EventType = 'feature_used' | 'api_call' | 'page_view' | 'action_completed'
export type RevenueEventType = 'subscription_created' | 'renewal' | 'upgrade' | 'downgrade' | 'cancellation' | 'refund'
export type ActivityType = 'user_signup' | 'subscription_change' | 'feature_usage' | 'payment_received' | 'user_login'

export interface Database {
  public: {
    Tables: {
      companies: {
        Row: {
          id: string
          name: string
          industry: string | null
          size: string | null
          logo_url: string | null
          settings: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          industry?: string | null
          size?: string | null
          logo_url?: string | null
          settings?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          industry?: string | null
          size?: string | null
          logo_url?: string | null
          settings?: Json
          created_at?: string
          updated_at?: string
        }
      }
      profiles: {
        Row: {
          id: string
          company_id: string | null
          role: UserRole
          status: AccountStatus
          full_name: string | null
          avatar_url: string | null
          metadata: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          company_id?: string | null
          role?: UserRole
          status?: AccountStatus
          full_name?: string | null
          avatar_url?: string | null
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          company_id?: string | null
          role?: UserRole
          status?: AccountStatus
          full_name?: string | null
          avatar_url?: string | null
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
      }
      subscription_tiers: {
        Row: {
          id: string
          name: string
          description: string | null
          price_monthly: number
          price_yearly: number | null
          features: Json
          limits: Json
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          price_monthly: number
          price_yearly?: number | null
          features?: Json
          limits?: Json
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          price_monthly?: number
          price_yearly?: number | null
          features?: Json
          limits?: Json
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      subscriptions: {
        Row: {
          id: string
          company_id: string
          tier_id: string
          status: SubscriptionStatus
          billing_interval: BillingInterval
          current_period_start: string
          current_period_end: string
          trial_ends_at: string | null
          cancelled_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          company_id: string
          tier_id: string
          status?: SubscriptionStatus
          billing_interval?: BillingInterval
          current_period_start?: string
          current_period_end: string
          trial_ends_at?: string | null
          cancelled_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          company_id?: string
          tier_id?: string
          status?: SubscriptionStatus
          billing_interval?: BillingInterval
          current_period_start?: string
          current_period_end?: string
          trial_ends_at?: string | null
          cancelled_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      features: {
        Row: {
          id: string
          name: string
          description: string | null
          category: string | null
          is_billable: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          category?: string | null
          is_billable?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          category?: string | null
          is_billable?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      usage_events: {
        Row: {
          id: string
          user_id: string | null
          company_id: string | null
          feature_id: string | null
          event_type: EventType
          event_data: Json
          ip_address: string | null
          user_agent: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          company_id?: string | null
          feature_id?: string | null
          event_type: EventType
          event_data?: Json
          ip_address?: string | null
          user_agent?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          company_id?: string | null
          feature_id?: string | null
          event_type?: EventType
          event_data?: Json
          ip_address?: string | null
          user_agent?: string | null
          created_at?: string
        }
      }
      revenue_events: {
        Row: {
          id: string
          company_id: string
          subscription_id: string | null
          event_type: RevenueEventType
          amount: number
          currency: string
          metadata: Json
          created_at: string
        }
        Insert: {
          id?: string
          company_id: string
          subscription_id?: string | null
          event_type: RevenueEventType
          amount: number
          currency?: string
          metadata?: Json
          created_at?: string
        }
        Update: {
          id?: string
          company_id?: string
          subscription_id?: string | null
          event_type?: RevenueEventType
          amount?: number
          currency?: string
          metadata?: Json
          created_at?: string
        }
      }
      activity_feed: {
        Row: {
          id: string
          company_id: string | null
          user_id: string | null
          activity_type: ActivityType
          title: string
          description: string | null
          metadata: Json
          is_public: boolean
          created_at: string
        }
        Insert: {
          id?: string
          company_id?: string | null
          user_id?: string | null
          activity_type: ActivityType
          title: string
          description?: string | null
          metadata?: Json
          is_public?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          company_id?: string | null
          user_id?: string | null
          activity_type?: ActivityType
          title?: string
          description?: string | null
          metadata?: Json
          is_public?: boolean
          created_at?: string
        }
      }
      search_index: {
        Row: {
          id: string
          entity_type: string
          entity_id: string
          title: string
          content: string | null
          tags: string[]
          search_vector: unknown
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          entity_type: string
          entity_id: string
          title: string
          content?: string | null
          tags?: string[]
          search_vector?: unknown
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          entity_type?: string
          entity_id?: string
          title?: string
          content?: string | null
          tags?: string[]
          search_vector?: unknown
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      active_subscriptions_summary: {
        Row: {
          subscription_id: string
          company_id: string
          company_name: string
          industry: string | null
          tier_id: string
          tier_name: string
          price_monthly: number
          price_yearly: number | null
          status: SubscriptionStatus
          billing_interval: BillingInterval
          current_period_start: string
          current_period_end: string
          trial_ends_at: string | null
          current_price: number
          mrr_contribution: number
          created_at: string
          updated_at: string
        }
      }
      daily_metrics_mv: {
        Row: {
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
      }
      company_analytics_mv: {
        Row: {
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
          subscription_status: SubscriptionStatus | null
          tier_id: string | null
          billing_interval: BillingInterval | null
          current_period_start: string | null
          current_period_end: string | null
          last_updated: string
        }
      }
    }
    Functions: {
      calculate_mrr: {
        Args: {
          target_company_id?: string
          as_of_date?: string
        }
        Returns: {
          company_id: string
          company_name: string
          mrr: number
          arr: number
          active_subscriptions: number
        }[]
      }
      calculate_churn_rate: {
        Args: {
          start_date: string
          end_date: string
        }
        Returns: {
          customer_churn_rate: number
          mrr_churn_rate: number
          churned_customers: number
          total_customers: number
          churned_mrr: number
          total_mrr: number
        }[]
      }
      get_user_growth_metrics: {
        Args: {
          interval_type?: string
          num_periods?: number
        }
        Returns: {
          period_start: string
          period_end: string
          new_users: number
          total_users: number
          growth_rate: number
        }[]
      }
      get_top_features: {
        Args: {
          time_period?: string
          limit_count?: number
        }
        Returns: {
          feature_id: string
          feature_name: string
          category: string | null
          usage_count: number
          unique_users: number
          unique_companies: number
        }[]
      }
      get_cohort_retention: {
        Args: {
          cohort_months?: number
        }
        Returns: {
          cohort_month: string
          month_number: number
          users_in_cohort: number
          active_users: number
          retention_rate: number
        }[]
      }
      get_feature_trends: {
        Args: {
          days_back?: number
        }
        Returns: {
          date: string
          feature_id: string
          feature_name: string
          daily_usage: number
          moving_avg_7day: number
          daily_rank: number
          trend_direction: string
        }[]
      }
    }
    Enums: {
      user_role: UserRole
      account_status: AccountStatus
      subscription_status: SubscriptionStatus
      billing_interval: BillingInterval
      event_type: EventType
      revenue_event_type: RevenueEventType
      activity_type: ActivityType
    }
  }
}
