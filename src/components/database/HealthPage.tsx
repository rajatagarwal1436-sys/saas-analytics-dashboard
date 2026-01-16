import { useState, useEffect } from 'react'
import { databaseService } from '../../services/database.service'
import MetricCard from '../dashboard/MetricCard'
import { StatusBadge } from './StatusBadge'
import Sidebar from '../common/Sidebar'
import Header from '../common/Header'

export function HealthPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [tableStats, setTableStats] = useState<any[]>([])
  const [health, setHealth] = useState<any>(null)
  const [viewStatus, setViewStatus] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date())

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const [stats, healthData, views] = await Promise.all([
        databaseService.getTableStats(),
        databaseService.getDatabaseHealth(),
        databaseService.getViewRefreshStatus(),
      ])

      setTableStats(stats)
      setHealth(healthData)
      setViewStatus(views)
      setLastRefresh(new Date())
    } catch (error) {
      console.error('Error loading database health:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleRefreshViews = async () => {
    setRefreshing(true)
    try {
      const result = await databaseService.refreshViews()
      if (result.success) {
        await loadData()
        alert(`Views refreshed successfully in ${result.executionTime}ms`)
      } else {
        alert(`Failed to refresh views: ${result.error}`)
      }
    } catch (error: any) {
      alert(`Error: ${error.message}`)
    } finally {
      setRefreshing(false)
    }
  }

  const migrations = databaseService.getMigrationHistory()

  const formatTime = (date: Date) => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000)
    if (seconds < 60) return `${seconds} seconds ago`
    const minutes = Math.floor(seconds / 60)
    if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`
    const hours = Math.floor(minutes / 60)
    return `${hours} hour${hours > 1 ? 's' : ''} ago`
  }

  const formatLastRefresh = (isoString: string | null) => {
    if (!isoString) return 'Never'
    const date = new Date(isoString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    if (diffHours < 1) return 'Less than 1 hour ago'
    if (diffHours === 1) return '1 hour ago'
    return `${diffHours} hours ago`
  }

  return (
    <div className="flex h-screen">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col">
        <Header onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
        <main className="flex-1 overflow-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Database Health Monitor</h1>
            <p className="mt-1 text-sm text-gray-600">
              Real-time monitoring and diagnostics for database performance
            </p>
          </div>
          <div className="text-xs text-gray-500">Last updated: {formatTime(lastRefresh)}</div>
        </div>
      </div>

      {/* System Status */}
      <div className="mb-6">
        <h2 className="text-lg font-bold text-gray-900 mb-3">System Status</h2>
        {loading ? (
          <div className="bg-white rounded-lg shadow-md p-12">
            <div className="flex flex-col items-center justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mb-4"></div>
              <p className="text-gray-600">Loading system status...</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              title="Database Status"
              value={health?.status === 'healthy' ? 'Healthy' : health?.status || 'Unknown'}
              icon={health?.status === 'healthy' ? '✓' : '⚠️'}
              changeType={health?.status === 'healthy' ? 'positive' : 'negative'}
            />
            <MetricCard title="Total Tables" value={health?.totalTables || 0} icon="🗄️" />
            <MetricCard title="Views" value={health?.totalViews || 0} icon="👁️" />
            <MetricCard title="Functions" value={health?.totalFunctions || 0} icon="⚙️" />
          </div>
        )}
      </div>

      {/* Table Statistics */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <h2 className="text-lg font-bold text-gray-900 mb-3">Table Statistics</h2>
        {loading ? (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mb-4"></div>
            <p className="text-gray-600">Loading table statistics...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Table Name
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rows
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Estimated Size
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Indexes
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Activity
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {tableStats.map((table) => (
                  <tr key={table.tableName} className="hover:bg-gray-50">
                    <td className="px-4 py-2 whitespace-nowrap">
                      <code className="text-sm font-mono font-medium text-gray-900">
                        {table.tableName}
                      </code>
                    </td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">
                      {table.rowCount.toLocaleString()}
                    </td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-600">
                      {table.estimatedSize}
                    </td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">
                      {table.indexes}
                    </td>
                    <td className="px-4 py-2 whitespace-nowrap">
                      <StatusBadge
                        status={table.rowCount > 1000 ? 'success' : 'info'}
                        text={table.rowCount > 1000 ? 'Active' : 'Normal'}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Materialized Views */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold text-gray-900">Materialized Views</h2>
          <button
            onClick={handleRefreshViews}
            disabled={refreshing || loading}
            className={`px-4 py-2 rounded-lg font-medium text-white transition-colors ${
              refreshing || loading
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-primary-600 hover:bg-primary-700'
            }`}
          >
            {refreshing ? 'Refreshing...' : 'Refresh All Views'}
          </button>
        </div>
        {loading ? (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mb-4"></div>
            <p className="text-gray-600">Loading materialized views...</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      View Name
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Last Refresh
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {viewStatus.map((view) => (
                    <tr key={view.viewName} className="hover:bg-gray-50">
                      <td className="px-4 py-2 whitespace-nowrap">
                        <code className="text-sm font-mono font-medium text-gray-900">
                          {view.viewName}
                        </code>
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-600">
                        {formatLastRefresh(view.lastRefresh)}
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap">
                        <StatusBadge status="success" text={view.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-gray-500 mt-3">
              Materialized views are pre-aggregated tables that improve query performance. They are
              automatically refreshed daily, or you can manually refresh them using the button above.
            </p>
          </>
        )}
      </div>

      {/* Migration History */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <h2 className="text-lg font-bold text-gray-900 mb-3">Migration History</h2>
        <div className="space-y-2">
          {migrations.map((migration) => (
            <div
              key={migration.filename}
              className="border border-gray-200 rounded-lg p-3 hover:border-primary-500 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <code className="text-xs font-mono font-medium text-gray-900">
                      {migration.filename}
                    </code>
                    <StatusBadge status="success" text="Applied" />
                  </div>
                  <p className="text-xs text-gray-600">{migration.description}</p>
                </div>
                <div className="text-xs text-gray-400 ml-4">#{migration.order}</div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <h3 className="text-xs font-semibold text-blue-900 mb-2">Database Architecture Summary</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            <div>
              <div className="font-medium text-blue-900">Migrations</div>
              <div className="text-blue-700">{migrations.length} applied</div>
            </div>
            <div>
              <div className="font-medium text-blue-900">Tables</div>
              <div className="text-blue-700">9 core tables</div>
            </div>
            <div>
              <div className="font-medium text-blue-900">Functions</div>
              <div className="text-blue-700">11 total</div>
            </div>
            <div>
              <div className="font-medium text-blue-900">RLS Policies</div>
              <div className="text-blue-700">25+ policies</div>
            </div>
          </div>
        </div>
      </div>
          </div>
        </main>
      </div>
    </div>
  )
}
