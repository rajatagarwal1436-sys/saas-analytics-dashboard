import { supabase } from './supabase'
import type {
  MRRMetric,
  ChurnMetric,
  UserGrowthMetric,
  TopFeature,
  CohortRetention,
  FeatureTrend,
  DailyMetric,
  CompanyAnalytic,
} from '../types/metrics.types'

export const metricsService = {
  // Call stored procedures
  async getMRR(companyId?: string, asOfDate?: string): Promise<MRRMetric[]> {
    try {
      const { data, error } = await (supabase.rpc as any)('calculate_mrr', {
        target_company_id: companyId || null,
        as_of_date: asOfDate || new Date().toISOString(),
      })

      if (error) {
        console.error('Error getting MRR metrics:', error)
        return []
      }
      return data || []
    } catch (err) {
      console.error('Exception in getMRR:', err)
      return []
    }
  },

  async getChurnRate(startDate: string, endDate: string): Promise<ChurnMetric[]> {
    try {
      const { data, error } = await (supabase.rpc as any)('calculate_churn_rate', {
        start_date: startDate,
        end_date: endDate,
      })

      if (error) {
        console.error('Error getting churn rate:', error)
        return []
      }
      return data || []
    } catch (err) {
      console.error('Exception in getChurnRate:', err)
      return []
    }
  },

  async getUserGrowthMetrics(
    intervalType: 'daily' | 'weekly' | 'monthly' = 'daily',
    numPeriods: number = 30
  ): Promise<UserGrowthMetric[]> {
    try {
      const { data, error } = await (supabase.rpc as any)('get_user_growth_metrics', {
        interval_type: intervalType,
        num_periods: numPeriods,
      })

      if (error) {
        console.error('Error getting user growth metrics:', error)
        return []
      }
      return data || []
    } catch (err) {
      console.error('Exception in getUserGrowthMetrics:', err)
      return []
    }
  },

  async getTopFeatures(timePeriod: string = '30 days', limitCount: number = 10): Promise<TopFeature[]> {
    try {
      const { data, error } = await (supabase.rpc as any)('get_top_features', {
        time_period: timePeriod,
        limit_count: limitCount,
      })

      if (error) {
        console.error('Error getting top features:', error)
        return []
      }
      return data || []
    } catch (err) {
      console.error('Exception in getTopFeatures:', err)
      return []
    }
  },

  async getCohortRetention(cohortMonths: number = 6): Promise<CohortRetention[]> {
    try {
      const { data, error } = await (supabase.rpc as any)('get_cohort_retention', {
        cohort_months: cohortMonths,
      })

      if (error) {
        console.error('Error getting cohort retention:', error)
        return []
      }
      return data || []
    } catch (err) {
      console.error('Exception in getCohortRetention:', err)
      return []
    }
  },

  async getFeatureTrends(daysBack: number = 30): Promise<FeatureTrend[]> {
    try {
      const { data, error } = await (supabase.rpc as any)('get_feature_trends', {
        days_back: daysBack,
      })

      if (error) {
        console.error('Error getting feature trends:', error)
        return []
      }
      return data || []
    } catch (err) {
      console.error('Exception in getFeatureTrends:', err)
      return []
    }
  },

  // Query materialized views
  async getDailyMetrics(daysBack: number = 30): Promise<DailyMetric[]> {
    try {
      const { data, error } = await supabase
        .from('daily_metrics_mv')
        .select('*')
        .order('metric_date', { ascending: false })
        .limit(daysBack)

      if (error) {
        console.error('Error getting daily metrics:', error)
        return []
      }
      return data || []
    } catch (err) {
      console.error('Exception in getDailyMetrics:', err)
      return []
    }
  },

  async getCompanyAnalytics(): Promise<CompanyAnalytic[]> {
    try {
      const { data, error } = await supabase
        .from('company_analytics_mv')
        .select('*')
        .order('total_revenue', { ascending: false })

      if (error) {
        console.error('Error getting company analytics:', error)
        return []
      }
      return data || []
    } catch (err) {
      console.error('Exception in getCompanyAnalytics:', err)
      return []
    }
  },

  // Get recent activity
  async getRecentActivity(limit: number = 10) {
    try {
      const { data, error } = await supabase
        .from('activity_feed')
        .select('*')
        .eq('is_public', true)
        .order('created_at', { ascending: false })
        .limit(limit)

      if (error) {
        console.error('Error getting recent activity:', error)
        return []
      }
      return data || []
    } catch (err) {
      console.error('Exception in getRecentActivity:', err)
      return []
    }
  },

  // Get active subscriptions
  async getActiveSubscriptions() {
    try {
      const { data, error } = await supabase
        .from('active_subscriptions_summary')
        .select('*')
        .order('mrr_contribution', { ascending: false })

      if (error) {
        console.error('Error getting active subscriptions:', error)
        return []
      }
      return data || []
    } catch (err) {
      console.error('Exception in getActiveSubscriptions:', err)
      return []
    }
  },

  // Get subscription distribution
  async getSubscriptionDistribution() {
    try {
      const { data, error } = await supabase
        .from('subscriptions')
        .select(`
          status,
          tier_id,
          subscription_tiers(name)
        `)
        .eq('status', 'active')

      if (error) {
        console.error('Error getting subscription distribution:', error)
        return []
      }

      // Group by tier
      const distribution: { [key: string]: number } = {}
      data?.forEach((sub: any) => {
        const tierName = sub.subscription_tiers?.name || 'Unknown'
        distribution[tierName] = (distribution[tierName] || 0) + 1
      })

      return Object.entries(distribution).map(([name, count]) => ({
        name,
        count,
      }))
    } catch (err) {
      console.error('Exception in getSubscriptionDistribution:', err)
      return []
    }
  },
}
