import { useState, useEffect } from 'react'
import Sidebar from '../common/Sidebar'
import Header from '../common/Header'
import Loading from '../common/Loading'
import ErrorMessage from '../common/ErrorMessage'
import MetricCard from './MetricCard'
import RevenueChart from './RevenueChart'
import UsageEventsChart from './UsageEventsChart'
import SubscriptionDistribution from './SubscriptionDistribution'
import CompanyActivityChart from './CompanyActivityChart'
import MRRTable from './MRRTable'
import DatabaseHealthCheck from './DatabaseHealthCheck'
import { useMetrics } from '../../hooks/useMetrics'
import { databaseService, TableStat } from '../../services/database.service'

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [tableStats, setTableStats] = useState<TableStat[]>([])
  const [loadingStats, setLoadingStats] = useState(true)
  const { loading, error, mrr, churn, dailyMetrics } = useMetrics()

  // Load table statistics
  useEffect(() => {
    const loadTableStats = async () => {
      setLoadingStats(true)
      try {
        const stats = await databaseService.getTableStats()
        setTableStats(stats)
      } catch (error) {
        console.error('Error loading table stats:', error)
      } finally {
        setLoadingStats(false)
      }
    }
    loadTableStats()
  }, [])

  if (loading) {
    return (
      <div className="flex h-screen">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="flex-1 flex flex-col">
          <Header onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
          <main className="flex-1 overflow-auto p-6">
            <Loading />
          </main>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex h-screen">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="flex-1 flex flex-col">
          <Header onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
          <main className="flex-1 overflow-auto p-6">
            <ErrorMessage message={error} />
          </main>
        </div>
      </div>
    )
  }

  const totalMRR = mrr.reduce((sum, m) => sum + Number(m.mrr), 0)
  const totalARR = mrr.reduce((sum, m) => sum + Number(m.arr), 0)
  const totalActiveSubscriptions = mrr.reduce((sum, m) => sum + m.active_subscriptions, 0)

  const churnRate = churn[0]?.customer_churn_rate || 0
  const mrrChurnRate = churn[0]?.mrr_churn_rate || 0

  const latestMetrics = dailyMetrics[0]
  const totalUsageEvents = dailyMetrics.slice(0, 7).reduce((sum, m) => sum + m.usage_events, 0)
  const activeCompanies = latestMetrics?.active_companies || 0

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header onMenuClick={() => setSidebarOpen(!sidebarOpen)} />

        <main className="flex-1 overflow-auto p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h1>
                <p className="text-gray-600 mt-1">Overview of your SaaS metrics and performance</p>
              </div>
            </div>

            {/* Database Health Check */}
            <DatabaseHealthCheck />

            {/* Key Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <MetricCard
                title="Monthly Recurring Revenue"
                value={`$${totalMRR.toLocaleString('en-US', { maximumFractionDigits: 0 })}`}
                change={`ARR: $${totalARR.toLocaleString('en-US', { maximumFractionDigits: 0 })}`}
                changeType="positive"
                icon="💰"
              />
              <MetricCard
                title="Active Subscriptions"
                value={totalActiveSubscriptions}
                change={`${mrr.length} companies`}
                changeType="positive"
                icon="📊"
              />
              <MetricCard
                title="Customer Churn Rate"
                value={`${churnRate.toFixed(2)}%`}
                change={`MRR Churn: ${mrrChurnRate.toFixed(2)}%`}
                changeType={churnRate > 5 ? 'negative' : 'positive'}
                icon="📉"
              />
              <MetricCard
                title="Weekly Feature Usage"
                value={totalUsageEvents.toLocaleString()}
                change={`${activeCompanies} active companies`}
                changeType="positive"
                icon="⚡"
              />
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="card">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Revenue Trend (Last 30 Days)</h2>
                <RevenueChart data={dailyMetrics} />
              </div>

              <div className="card">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Feature Usage Activity (Last 30 Days)</h2>
                <UsageEventsChart data={dailyMetrics} />
              </div>

              <div className="card">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Subscription Distribution</h2>
                <SubscriptionDistribution />
              </div>

              <div className="card">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Company Engagement & Growth (Last 30 Days)</h2>
                <CompanyActivityChart data={dailyMetrics} />
              </div>
            </div>

            {/* Database Record Counts */}
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Database Record Counts</h2>
              {loadingStats ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                  {tableStats.map((stat) => (
                    <div
                      key={stat.tableName}
                      className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg p-4 border border-gray-200 hover:border-primary-400 transition-all hover:shadow-md"
                    >
                      <div className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">
                        {stat.tableName}
                      </div>
                      <div className="text-2xl font-bold text-gray-900 mb-1">
                        {stat.rowCount.toLocaleString()}
                      </div>
                      <div className="text-xs text-gray-600">{stat.estimatedSize}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* MRR Breakdown Table */}
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">MRR by Company</h2>
              <MRRTable data={mrr} />
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
