import { useState } from 'react'
import { CodeBlock } from './CodeBlock'
import { sqlQueries, SQLQuery } from './sqlQueries'
import { databaseService } from '../../services/database.service'
import { StatusBadge } from './StatusBadge'
import Sidebar from '../common/Sidebar'
import Header from '../common/Header'

export function QueriesPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<string>('All')
  const [expandedQuery, setExpandedQuery] = useState<string | null>(null)
  const [executingQuery, setExecutingQuery] = useState<string | null>(null)
  const [queryResults, setQueryResults] = useState<{
    [key: string]: { data: any[]; executionTime: number; error: string | null }
  }>({})

  const categories = ['All', 'Revenue', 'Growth', 'Features', 'Views']

  const filteredQueries =
    selectedCategory === 'All'
      ? sqlQueries
      : sqlQueries.filter((q) => q.category === selectedCategory)

  const handleExecuteQuery = async (query: SQLQuery) => {
    setExecutingQuery(query.id)
    try {
      let result
      switch (query.id) {
        case 'calculate_mrr':
          result = await databaseService.executeMRR()
          break
        case 'calculate_churn_rate':
          const endDate = new Date().toISOString()
          const startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
          result = await databaseService.executeChurnRate(startDate, endDate)
          break
        case 'get_user_growth_metrics':
          result = await databaseService.executeUserGrowth('daily', 30)
          break
        case 'get_top_features':
          result = await databaseService.executeTopFeatures('30 days', 10)
          break
        case 'get_cohort_retention':
          result = await databaseService.executeCohortRetention(6)
          break
        case 'get_feature_trends':
          result = await databaseService.executeFeatureTrends(30)
          break
        default:
          result = { data: [], executionTime: 0, error: 'Query not implemented' }
      }

      setQueryResults((prev) => ({
        ...prev,
        [query.id]: result,
      }))
    } catch (error: any) {
      setQueryResults((prev) => ({
        ...prev,
        [query.id]: { data: [], executionTime: 0, error: error.message },
      }))
    } finally {
      setExecutingQuery(null)
    }
  }

  const toggleQuery = (queryId: string) => {
    setExpandedQuery(expandedQuery === queryId ? null : queryId)
  }

  return (
    <div className="flex h-screen">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col">
        <Header onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
        <main className="flex-1 overflow-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">SQL Query Showcase</h1>
        <p className="mt-2 text-gray-600">
          Interactive demonstrations of complex SQL queries and stored procedures
        </p>
      </div>

      {/* Category Filter */}
      <div className="mb-6">
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                selectedCategory === category
                  ? 'bg-primary-600 text-white'
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Query List */}
      <div className="space-y-6">
        {filteredQueries.map((query) => {
          const result = queryResults[query.id]
          const isExpanded = expandedQuery === query.id
          const isExecuting = executingQuery === query.id

          return (
            <div key={query.id} className="bg-white rounded-lg shadow-md overflow-hidden">
              {/* Query Header */}
              <div
                className="p-6 cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => toggleQuery(query.id)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-bold text-gray-900 font-mono">{query.title}</h3>
                      <StatusBadge status="info" text={query.category} />
                    </div>
                    <p className="text-gray-600">{query.description}</p>
                  </div>
                  <button className="ml-4 text-gray-400 hover:text-gray-600">
                    <svg
                      className={`w-6 h-6 transform transition-transform ${
                        isExpanded ? 'rotate-180' : ''
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Expanded Content */}
              {isExpanded && (
                <div className="border-t border-gray-200 p-6 space-y-6">
                  {/* Parameters */}
                  {query.parameters && query.parameters.length > 0 && (
                    <div>
                      <h4 className="text-sm font-semibold text-gray-700 mb-2">Parameters:</h4>
                      <div className="bg-gray-50 rounded p-4">
                        {query.parameters.map((param) => (
                          <div key={param.name} className="mb-2 last:mb-0">
                            <code className="text-sm font-mono text-primary-600">
                              {param.name}: {param.type}
                            </code>
                            <p className="text-sm text-gray-600 ml-4">{param.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* SQL Code */}
                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">SQL Code:</h4>
                    <CodeBlock code={query.sqlCode} />
                  </div>

                  {/* Features Used */}
                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">Features Used:</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {query.features.map((feature, idx) => (
                        <div key={idx} className="flex items-start">
                          <span className="text-green-500 mr-2">✓</span>
                          <span className="text-sm text-gray-600">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Execute Button */}
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => handleExecuteQuery(query)}
                      disabled={isExecuting}
                      className={`px-6 py-2 rounded-lg font-medium text-white transition-colors ${
                        isExecuting
                          ? 'bg-gray-400 cursor-not-allowed'
                          : 'bg-primary-600 hover:bg-primary-700'
                      }`}
                    >
                      {isExecuting ? 'Running...' : 'Run Query'}
                    </button>
                    {result && (
                      <div className="text-sm text-gray-600">
                        Execution time: <span className="font-medium">{result.executionTime}ms</span>
                      </div>
                    )}
                  </div>

                  {/* Query Results */}
                  {result && (
                    <div>
                      <h4 className="text-sm font-semibold text-gray-700 mb-2">Results:</h4>
                      {result.error ? (
                        <div className="bg-red-50 border border-red-200 rounded p-4 text-red-700">
                          Error: {result.error}
                        </div>
                      ) : result.data.length === 0 ? (
                        <div className="bg-yellow-50 border border-yellow-200 rounded p-4 text-yellow-700">
                          No results returned
                        </div>
                      ) : (
                        <div className="overflow-x-auto">
                          <div className="bg-gray-50 rounded p-4">
                            <p className="text-sm text-gray-600 mb-2">
                              Returned {result.data.length} row(s)
                            </p>
                            <div className="overflow-x-auto">
                              <table className="min-w-full divide-y divide-gray-200 text-sm">
                                <thead className="bg-gray-100">
                                  <tr>
                                    {Object.keys(result.data[0] || {}).map((key) => (
                                      <th
                                        key={key}
                                        className="px-4 py-2 text-left text-xs font-medium text-gray-600 uppercase tracking-wider"
                                      >
                                        {key}
                                      </th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                  {result.data.slice(0, 10).map((row, idx) => (
                                    <tr key={idx} className="hover:bg-gray-50">
                                      {Object.values(row).map((value: any, cellIdx) => (
                                        <td key={cellIdx} className="px-4 py-2 whitespace-nowrap">
                                          {value === null
                                            ? '—'
                                            : typeof value === 'object'
                                            ? JSON.stringify(value)
                                            : String(value)}
                                        </td>
                                      ))}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                              {result.data.length > 10 && (
                                <p className="text-xs text-gray-500 mt-2">
                                  Showing first 10 of {result.data.length} rows
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
          </div>
        </main>
      </div>
    </div>
  )
}
