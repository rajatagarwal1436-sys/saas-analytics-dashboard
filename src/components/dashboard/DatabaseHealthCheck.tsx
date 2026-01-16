import { useState, useEffect } from 'react'
import { supabase } from '../../services/supabase'

interface TableStatus {
  name: string
  count: number
  status: 'ok' | 'warning' | 'error'
}

export default function DatabaseHealthCheck() {
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState(false)
  const [tableStats, setTableStats] = useState<TableStatus[]>([])
  const [overallStatus, setOverallStatus] = useState<'ok' | 'warning' | 'error'>('ok')
  const [lastChecked, setLastChecked] = useState<Date>(new Date())

  useEffect(() => {
    checkDatabaseHealth()
  }, [])

  const checkDatabaseHealth = async () => {
    setLoading(true)
    try {
      const stats: TableStatus[] = []

      // Check companies
      const { count: companiesCount } = await supabase
        .from('companies')
        .select('*', { count: 'exact', head: true })
      stats.push({
        name: 'Companies',
        count: companiesCount || 0,
        status: (companiesCount || 0) > 0 ? 'ok' : 'warning'
      })

      // Check subscription tiers
      const { count: tiersCount } = await supabase
        .from('subscription_tiers')
        .select('*', { count: 'exact', head: true })
      stats.push({
        name: 'Subscription Tiers',
        count: tiersCount || 0,
        status: (tiersCount || 0) > 0 ? 'ok' : 'warning'
      })

      // Check active subscriptions
      const { count: subsCount } = await supabase
        .from('subscriptions')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'active')
      stats.push({
        name: 'Active Subscriptions',
        count: subsCount || 0,
        status: (subsCount || 0) > 0 ? 'ok' : 'warning'
      })

      // Check features
      const { count: featuresCount } = await supabase
        .from('features')
        .select('*', { count: 'exact', head: true })
      stats.push({
        name: 'Features',
        count: featuresCount || 0,
        status: (featuresCount || 0) > 0 ? 'ok' : 'warning'
      })

      // Check recent usage events (last 30 days)
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
      const { count: usageCount } = await supabase
        .from('usage_events')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', thirtyDaysAgo.toISOString())
      stats.push({
        name: 'Usage Events (30d)',
        count: usageCount || 0,
        status: (usageCount || 0) > 0 ? 'ok' : 'warning'
      })

      // Check materialized views
      const { count: dailyMetricsCount } = await supabase
        .from('daily_metrics_mv')
        .select('*', { count: 'exact', head: true })
      stats.push({
        name: 'Daily Metrics View',
        count: dailyMetricsCount || 0,
        status: (dailyMetricsCount || 0) > 0 ? 'ok' : 'warning'
      })

      setTableStats(stats)

      // Determine overall status
      const hasErrors = stats.some(s => s.status === 'error')
      const hasWarnings = stats.some(s => s.status === 'warning')
      setOverallStatus(hasErrors ? 'error' : hasWarnings ? 'warning' : 'ok')
      setLastChecked(new Date())
    } catch (error) {
      console.error('Error checking database health:', error)
      setOverallStatus('error')
    } finally {
      setLoading(false)
    }
  }

  const getStatusIcon = (status: 'ok' | 'warning' | 'error') => {
    switch (status) {
      case 'ok':
        return (
          <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
        )
      case 'warning':
        return (
          <svg className="w-5 h-5 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
        )
      case 'error':
        return (
          <svg className="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
        )
    }
  }

  const hasIssues = overallStatus === 'warning' || overallStatus === 'error'

  return (
    <div className={`rounded-lg border ${hasIssues ? 'border-yellow-300 bg-yellow-50' : 'border-gray-200 bg-white'} p-4 mb-6`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          {loading ? (
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-900"></div>
          ) : (
            getStatusIcon(overallStatus)
          )}
          <div>
            <h3 className="text-sm font-semibold text-gray-900">Database Health</h3>
            <p className="text-xs text-gray-500">
              Last checked: {lastChecked.toLocaleTimeString()}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={checkDatabaseHealth}
            disabled={loading}
            className="px-3 py-1 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
          >
            Refresh
          </button>
          <button
            onClick={() => setExpanded(!expanded)}
            className="px-3 py-1 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
          >
            {expanded ? 'Hide Details' : 'Show Details'}
          </button>
        </div>
      </div>

      {expanded && !loading && (
        <div className="mt-4 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            {tableStats.map((stat) => (
              <div
                key={stat.name}
                className={`flex items-center justify-between px-3 py-2 rounded-md ${
                  stat.status === 'ok' ? 'bg-green-50' : 'bg-yellow-50'
                }`}
              >
                <span className="text-sm font-medium text-gray-700">{stat.name}</span>
                <span className={`text-sm font-bold ${
                  stat.status === 'ok' ? 'text-green-600' : 'text-yellow-600'
                }`}>
                  {stat.count}
                </span>
              </div>
            ))}
          </div>

          {hasIssues && (
            <div className="mt-4 p-3 bg-yellow-100 border border-yellow-300 rounded-md">
              <p className="text-sm font-medium text-yellow-800">
                ⚠️ Database needs attention
              </p>
              <p className="text-xs text-yellow-700 mt-1">
                Some tables are empty. Run the sample data migration to populate the database.
              </p>
              <div className="mt-2 text-xs text-yellow-700">
                <p className="font-medium">Steps to fix:</p>
                <ol className="list-decimal list-inside mt-1 space-y-1">
                  <li>Open Supabase Dashboard → SQL Editor</li>
                  <li>Run: <code className="bg-yellow-200 px-1 rounded">supabase/migrations/005_sample_data_quick.sql</code></li>
                  <li>Run: <code className="bg-yellow-200 px-1 rounded">supabase/migrations/refresh_views.sql</code></li>
                  <li>Run: <code className="bg-yellow-200 px-1 rounded">supabase/migrations/user_profile_setup.sql</code></li>
                </ol>
              </div>
            </div>
          )}

          {!hasIssues && (
            <div className="mt-4 p-3 bg-green-100 border border-green-300 rounded-md">
              <p className="text-sm font-medium text-green-800">
                ✅ Database is healthy
              </p>
              <p className="text-xs text-green-700 mt-1">
                All tables have data and are ready for the dashboard.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
