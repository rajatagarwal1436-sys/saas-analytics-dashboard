import { supabase } from './supabase'

export interface QueryResult<T = any> {
  data: T[]
  executionTime: number
  error: string | null
  rowCount: number
}

export interface TableStat {
  tableName: string
  rowCount: number
  estimatedSize: string
  indexes: number
}

export interface DatabaseHealth {
  status: 'healthy' | 'degraded' | 'error'
  totalTables: number
  totalViews: number
  totalFunctions: number
  lastChecked: string
}

export interface MaterializedViewStatus {
  viewName: string
  lastRefresh: string | null
  status: 'current' | 'stale' | 'unknown'
}

export interface Migration {
  filename: string
  order: number
  applied: boolean
  description: string
}

export const databaseService = {
  // ============================================
  // EXECUTE STORED PROCEDURES WITH TIMING
  // ============================================

  async executeMRR(companyId?: string, asOfDate?: string): Promise<QueryResult> {
    const start = Date.now()
    try {
      const { data, error } = await (supabase.rpc as any)('calculate_mrr', {
        target_company_id: companyId || null,
        as_of_date: asOfDate || new Date().toISOString(),
      })

      return {
        data: data || [],
        executionTime: Date.now() - start,
        error: error?.message || null,
        rowCount: Array.isArray(data) ? data.length : 0,
      }
    } catch (err: any) {
      return {
        data: [],
        executionTime: Date.now() - start,
        error: err.message || 'Unknown error',
        rowCount: 0,
      }
    }
  },

  async executeChurnRate(startDate: string, endDate: string): Promise<QueryResult> {
    const start = Date.now()
    try {
      const { data, error } = await (supabase.rpc as any)('calculate_churn_rate', {
        start_date: startDate,
        end_date: endDate,
      })

      return {
        data: data || [],
        executionTime: Date.now() - start,
        error: error?.message || null,
        rowCount: Array.isArray(data) ? data.length : 0,
      }
    } catch (err: any) {
      return {
        data: [],
        executionTime: Date.now() - start,
        error: err.message || 'Unknown error',
        rowCount: 0,
      }
    }
  },

  async executeUserGrowth(
    intervalType: 'daily' | 'weekly' | 'monthly' = 'daily',
    numPeriods: number = 30
  ): Promise<QueryResult> {
    const start = Date.now()
    try {
      const { data, error } = await (supabase.rpc as any)('get_user_growth_metrics', {
        interval_type: intervalType,
        num_periods: numPeriods,
      })

      return {
        data: data || [],
        executionTime: Date.now() - start,
        error: error?.message || null,
        rowCount: Array.isArray(data) ? data.length : 0,
      }
    } catch (err: any) {
      return {
        data: [],
        executionTime: Date.now() - start,
        error: err.message || 'Unknown error',
        rowCount: 0,
      }
    }
  },

  async executeTopFeatures(timePeriod: string = '30 days', limitCount: number = 10): Promise<QueryResult> {
    const start = Date.now()
    try {
      const { data, error } = await (supabase.rpc as any)('get_top_features', {
        time_period: timePeriod,
        limit_count: limitCount,
      })

      return {
        data: data || [],
        executionTime: Date.now() - start,
        error: error?.message || null,
        rowCount: Array.isArray(data) ? data.length : 0,
      }
    } catch (err: any) {
      return {
        data: [],
        executionTime: Date.now() - start,
        error: err.message || 'Unknown error',
        rowCount: 0,
      }
    }
  },

  async executeCohortRetention(cohortMonths: number = 6): Promise<QueryResult> {
    const start = Date.now()
    try {
      const { data, error } = await (supabase.rpc as any)('get_cohort_retention', {
        cohort_months: cohortMonths,
      })

      return {
        data: data || [],
        executionTime: Date.now() - start,
        error: error?.message || null,
        rowCount: Array.isArray(data) ? data.length : 0,
      }
    } catch (err: any) {
      return {
        data: [],
        executionTime: Date.now() - start,
        error: err.message || 'Unknown error',
        rowCount: 0,
      }
    }
  },

  async executeFeatureTrends(daysBack: number = 30): Promise<QueryResult> {
    const start = Date.now()
    try {
      const { data, error } = await (supabase.rpc as any)('get_feature_trends', {
        days_back: daysBack,
      })

      return {
        data: data || [],
        executionTime: Date.now() - start,
        error: error?.message || null,
        rowCount: Array.isArray(data) ? data.length : 0,
      }
    } catch (err: any) {
      return {
        data: [],
        executionTime: Date.now() - start,
        error: err.message || 'Unknown error',
        rowCount: 0,
      }
    }
  },

  // ============================================
  // MATERIALIZED VIEW MANAGEMENT
  // ============================================

  async refreshViews(): Promise<{ success: boolean; error?: string; executionTime: number }> {
    const start = Date.now()
    try {
      const { error } = await (supabase.rpc as any)('refresh_analytics_views')
      return {
        success: !error,
        error: error?.message,
        executionTime: Date.now() - start,
      }
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Unknown error',
        executionTime: Date.now() - start,
      }
    }
  },

  async getViewRefreshStatus(): Promise<MaterializedViewStatus[]> {
    // For now, return mock data since we can't query pg_catalog in Supabase
    // In production, you could store last refresh time in a separate table
    return [
      {
        viewName: 'daily_metrics_mv',
        lastRefresh: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
        status: 'current',
      },
      {
        viewName: 'company_analytics_mv',
        lastRefresh: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
        status: 'current',
      },
    ]
  },

  // ============================================
  // TABLE STATISTICS
  // ============================================

  async getTableStats(): Promise<TableStat[]> {
    const tables = [
      { name: 'companies', indexes: 4 },
      { name: 'profiles', indexes: 5 },
      { name: 'subscription_tiers', indexes: 2 },
      { name: 'subscriptions', indexes: 4 },
      { name: 'features', indexes: 3 },
      { name: 'usage_events', indexes: 6 },
      { name: 'revenue_events', indexes: 5 },
      { name: 'activity_feed', indexes: 4 },
      { name: 'search_index', indexes: 3 },
    ]

    const stats = await Promise.all(
      tables.map(async (table) => {
        try {
          const { count } = await supabase
            .from(table.name)
            .select('*', { count: 'exact', head: true })

          const estimatedSizeKB = (count || 0) * 0.5 // Rough estimate: 0.5 KB per row
          const estimatedSize =
            estimatedSizeKB < 1024
              ? `${estimatedSizeKB.toFixed(0)} KB`
              : `${(estimatedSizeKB / 1024).toFixed(2)} MB`

          return {
            tableName: table.name,
            rowCount: count || 0,
            estimatedSize,
            indexes: table.indexes,
          }
        } catch (err) {
          console.error(`Error getting stats for ${table.name}:`, err)
          return {
            tableName: table.name,
            rowCount: 0,
            estimatedSize: '0 KB',
            indexes: table.indexes,
          }
        }
      })
    )

    return stats.sort((a, b) => b.rowCount - a.rowCount)
  },

  // ============================================
  // DATABASE HEALTH MONITORING
  // ============================================

  async getDatabaseHealth(): Promise<DatabaseHealth> {
    try {
      // Get a simple query to test database connectivity
      const { error } = await supabase.from('companies').select('id').limit(1).single()

      return {
        status: error ? 'degraded' : 'healthy',
        totalTables: 9,
        totalViews: 4, // 2 materialized views + 2 regular views
        totalFunctions: 11, // Based on migrations
        lastChecked: new Date().toISOString(),
      }
    } catch (err) {
      return {
        status: 'error',
        totalTables: 9,
        totalViews: 4,
        totalFunctions: 11,
        lastChecked: new Date().toISOString(),
      }
    }
  },

  // ============================================
  // MIGRATION HISTORY
  // ============================================

  getMigrationHistory(): Migration[] {
    return [
      {
        filename: '001_initial_schema.sql',
        order: 1,
        applied: true,
        description: 'Create core tables (companies, profiles, tiers, subscriptions, features, events)',
      },
      {
        filename: '002_triggers_functions.sql',
        order: 2,
        applied: true,
        description: 'Add stored procedures, triggers, and analytics functions (6 procedures, 6 triggers)',
      },
      {
        filename: '003_views.sql',
        order: 3,
        applied: true,
        description: 'Create materialized views and regular views for pre-aggregated analytics',
      },
      {
        filename: '004_rls_policies.sql',
        order: 4,
        applied: true,
        description: 'Implement Row Level Security policies (25+ policies for multi-tenant isolation)',
      },
      {
        filename: '005_sample_data.sql',
        order: 5,
        applied: true,
        description: 'Insert sample data for development and testing',
      },
      {
        filename: '006_fix_profile_creation.sql',
        order: 6,
        applied: true,
        description: 'Fix automatic profile creation on user signup',
      },
      {
        filename: '007_improve_rls.sql',
        order: 7,
        applied: true,
        description: 'Enhanced RLS policies with better performance and security',
      },
    ]
  },

  // ============================================
  // SCHEMA INFORMATION
  // ============================================

  getSchemaOverview() {
    return {
      tables: [
        {
          name: 'companies',
          description: 'Company/organization records',
          relationships: ['subscriptions', 'profiles', 'activity_feed'],
        },
        {
          name: 'profiles',
          description: 'User profiles linked to auth.users',
          relationships: ['companies', 'usage_events', 'activity_feed'],
        },
        {
          name: 'subscription_tiers',
          description: 'Pricing tiers (Free, Starter, Professional, Enterprise)',
          relationships: ['subscriptions'],
        },
        {
          name: 'subscriptions',
          description: 'Active and historical subscription records',
          relationships: ['companies', 'subscription_tiers', 'revenue_events'],
        },
        {
          name: 'features',
          description: 'Product features with categorization',
          relationships: ['usage_events'],
        },
        {
          name: 'usage_events',
          description: 'Feature usage tracking events',
          relationships: ['profiles', 'companies', 'features'],
        },
        {
          name: 'revenue_events',
          description: 'Revenue and billing events',
          relationships: ['companies', 'subscriptions'],
        },
        {
          name: 'activity_feed',
          description: 'Activity log for audit and notifications',
          relationships: ['companies', 'profiles'],
        },
        {
          name: 'search_index',
          description: 'Full-text search index with tsvector',
          relationships: ['companies'],
        },
      ],
      enums: [
        'subscription_status',
        'billing_interval',
        'feature_category',
        'activity_type',
        'event_type',
        'company_status',
        'user_role',
      ],
      materializedViews: ['daily_metrics_mv', 'company_analytics_mv'],
      regularViews: ['active_subscriptions_summary', 'user_company_access'],
      storedProcedures: [
        'calculate_mrr',
        'calculate_churn_rate',
        'get_user_growth_metrics',
        'get_top_features',
        'get_cohort_retention',
        'get_feature_trends',
      ],
      triggers: [
        'update_updated_at (6 tables)',
        'log_subscription_activity',
        'log_user_signup',
        'create_subscription_revenue_event',
      ],
    }
  },

  getPostgreSQLFeatures() {
    return [
      {
        feature: 'Stored Procedures',
        count: 6,
        description: 'Complex analytics functions for MRR, churn, growth, retention',
        status: 'implemented',
      },
      {
        feature: 'Materialized Views',
        count: 2,
        description: 'Pre-aggregated views with concurrent refresh',
        status: 'implemented',
      },
      {
        feature: 'Triggers',
        count: 6,
        description: 'Automatic timestamp updates, activity logging, revenue events',
        status: 'implemented',
      },
      {
        feature: 'Row Level Security',
        count: 25,
        description: 'Multi-tenant data isolation with company-based policies',
        status: 'implemented',
      },
      {
        feature: 'Full-text Search',
        count: 1,
        description: 'GIN indexes on tsvector columns for fast text search',
        status: 'implemented',
      },
      {
        feature: 'JSONB Operations',
        count: 'multiple',
        description: 'Flexible metadata storage with jsonb_build_object',
        status: 'implemented',
      },
      {
        feature: 'Window Functions',
        count: 'multiple',
        description: 'LAG, RANK, AVG OVER for trend analysis',
        status: 'implemented',
      },
      {
        feature: 'CTEs',
        count: 'multiple',
        description: 'Common Table Expressions including recursive CTEs',
        status: 'implemented',
      },
      {
        feature: 'B-tree Indexes',
        count: 15,
        description: 'Foreign keys, timestamps, status fields',
        status: 'implemented',
      },
      {
        feature: 'GIN Indexes',
        count: 8,
        description: 'JSONB columns and tsvector for full-text search',
        status: 'implemented',
      },
      {
        feature: 'Custom Enums',
        count: 7,
        description: 'Type-safe status and category fields',
        status: 'implemented',
      },
    ]
  },

  getPerformanceOptimizations() {
    return [
      {
        optimization: 'Materialized View Caching',
        description: 'Daily metrics pre-aggregated to avoid expensive joins',
        impact: 'High',
      },
      {
        optimization: 'Concurrent View Refresh',
        description: 'Non-blocking materialized view updates',
        impact: 'High',
      },
      {
        optimization: 'Strategic Indexing',
        description: '23 indexes on foreign keys, filters, and search columns',
        impact: 'High',
      },
      {
        optimization: 'Window Functions',
        description: 'Efficient rank and trend calculations without subqueries',
        impact: 'Medium',
      },
      {
        optimization: 'JSONB for Flexibility',
        description: 'Schema-less metadata without table alterations',
        impact: 'Medium',
      },
      {
        optimization: 'GIN Indexes',
        description: 'Fast full-text search and JSONB queries',
        impact: 'High',
      },
    ]
  },
}
