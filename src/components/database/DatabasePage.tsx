import { useState, useEffect } from 'react'
import { databaseService } from '../../services/database.service'
import MetricCard from '../dashboard/MetricCard'
import { StatusBadge } from './StatusBadge'
import Sidebar from '../common/Sidebar'
import Header from '../common/Header'

export function DatabasePage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [tableStats, setTableStats] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const stats = await databaseService.getTableStats()
      setTableStats(stats)
    } catch (error) {
      console.error('Error loading database stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const schemaOverview = databaseService.getSchemaOverview()
  const features = databaseService.getPostgreSQLFeatures()
  const optimizations = databaseService.getPerformanceOptimizations()

  const totalRows = tableStats.reduce((sum, table) => sum + table.rowCount, 0)
  const totalIndexes = tableStats.reduce((sum, table) => sum + table.indexes, 0)

  return (
    <div className="flex h-screen">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col">
        <Header onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
        <main className="flex-1 overflow-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Database Architecture</h1>
        <p className="mt-2 text-gray-600">
          PostgreSQL schema, advanced features, and performance optimizations
        </p>
      </div>

      {/* Overview Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <MetricCard
          title="Tables"
          value={schemaOverview.tables.length}
          icon="🗄️"
        />
        <MetricCard
          title="Custom Enums"
          value={schemaOverview.enums.length}
          icon="📝"
        />
        <MetricCard
          title="Total Rows"
          value={totalRows.toLocaleString()}
          icon="📊"
        />
        <MetricCard
          title="Indexes"
          value={totalIndexes}
          icon="⚡"
        />
      </div>

      {/* Schema Overview */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Schema Overview</h2>

        <div className="space-y-6">
          {/* Tables */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Tables & Relationships</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Table
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Rows
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Size
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Indexes
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Description
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                        Loading table statistics...
                      </td>
                    </tr>
                  ) : (
                    schemaOverview.tables.map((table) => {
                      const stats = tableStats.find(s => s.tableName === table.name)
                      return (
                        <tr key={table.name} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="font-mono text-sm font-medium text-gray-900">
                              {table.name}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {stats?.rowCount.toLocaleString() || '0'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {stats?.estimatedSize || '0 KB'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {stats?.indexes || 0}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">
                            {table.description}
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Enums */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Custom Enum Types</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {schemaOverview.enums.map((enumType) => (
                <div key={enumType} className="bg-gray-50 px-4 py-2 rounded border border-gray-200">
                  <code className="text-sm font-mono text-gray-700">{enumType}</code>
                </div>
              ))}
            </div>
          </div>

          {/* Views and Procedures */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Views</h3>
              <div className="space-y-2">
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-1">Materialized Views:</p>
                  {schemaOverview.materializedViews.map((view) => (
                    <div key={view} className="ml-4 text-sm text-gray-600">
                      • <code className="font-mono">{view}</code>
                    </div>
                  ))}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-1">Regular Views:</p>
                  {schemaOverview.regularViews.map((view) => (
                    <div key={view} className="ml-4 text-sm text-gray-600">
                      • <code className="font-mono">{view}</code>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Stored Procedures</h3>
              <div className="space-y-1">
                {schemaOverview.storedProcedures.map((proc) => (
                  <div key={proc} className="text-sm text-gray-600">
                    • <code className="font-mono">{proc}()</code>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* PostgreSQL Features */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">PostgreSQL Features Implemented</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((feature) => (
            <div
              key={feature.feature}
              className="border border-gray-200 rounded-lg p-4 hover:border-primary-500 transition-colors"
            >
              <div className="flex items-start justify-between mb-2">
                <h3 className="text-lg font-semibold text-gray-800">{feature.feature}</h3>
                <StatusBadge status="success" text={`${feature.count}`} />
              </div>
              <p className="text-sm text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Performance Optimizations */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Performance Optimizations</h2>
        <div className="space-y-4">
          {optimizations.map((opt) => (
            <div
              key={opt.optimization}
              className="border-l-4 border-primary-500 bg-gray-50 p-4 rounded-r-lg"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-base font-semibold text-gray-800">{opt.optimization}</h3>
                  <p className="text-sm text-gray-600 mt-1">{opt.description}</p>
                </div>
                <span
                  className={`ml-4 px-3 py-1 rounded-full text-xs font-medium ${
                    opt.impact === 'High'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}
                >
                  {opt.impact} Impact
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
          </div>
        </main>
      </div>
    </div>
  )
}
