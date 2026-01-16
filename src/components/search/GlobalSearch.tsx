import { useState } from 'react'
import { supabase } from '../../services/supabase'
import { Database } from '../../types/database.types'
import Loading from '../common/Loading'

type SearchResult = Database['public']['Tables']['search_index']['Row']

export default function GlobalSearch() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)

  const handleSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([])
      setSearched(false)
      return
    }

    setLoading(true)
    setSearched(true)

    try {
      const { data, error } = await supabase
        .from('search_index')
        .select('*')
        .textSearch('search_vector', searchQuery, {
          type: 'websearch',
          config: 'english',
        })
        .limit(20)

      if (error) throw error
      setResults(data || [])
    } catch (error) {
      console.error('Search error:', error)
      setResults([])
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    handleSearch(query)
  }

  const getEntityIcon = (entityType: string) => {
    const icons: { [key: string]: string } = {
      company: '🏢',
      user: '👤',
      feature: '⚡',
      subscription_tier: '💳',
    }
    return icons[entityType] || '📄'
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search companies, features, users..."
          className="input flex-1"
        />
        <button type="submit" className="btn-primary">
          Search
        </button>
      </form>

      {loading && <Loading />}

      {!loading && searched && (
        <div className="space-y-4">
          {results.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No results found for "{query}"</p>
            </div>
          ) : (
            <>
              <p className="text-sm text-gray-600">
                Found {results.length} result{results.length !== 1 ? 's' : ''}
              </p>
              <div className="space-y-3">
                {results.map((result) => (
                  <div key={result.id} className="card hover:shadow-md transition-shadow">
                    <div className="flex items-start gap-3">
                      <div className="text-2xl">{getEntityIcon(result.entity_type)}</div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-gray-900">{result.title}</h3>
                          <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded">
                            {result.entity_type}
                          </span>
                        </div>
                        {result.content && (
                          <p className="text-sm text-gray-600 mt-1">
                            {result.content.substring(0, 200)}
                            {result.content.length > 200 ? '...' : ''}
                          </p>
                        )}
                        {result.tags && result.tags.length > 0 && (
                          <div className="flex flex-wrap gap-2 mt-2">
                            {result.tags.map((tag, index) => (
                              <span
                                key={index}
                                className="text-xs px-2 py-1 bg-primary-50 text-primary-700 rounded"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
