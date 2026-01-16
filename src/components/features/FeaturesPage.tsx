import { useState } from 'react'
import Sidebar from '../common/Sidebar'
import Header from '../common/Header'
import Loading from '../common/Loading'
import ErrorMessage from '../common/ErrorMessage'
import { useFeatures } from '../../hooks/useFeatures'
import { FeatureStats } from './FeatureStats'
import { TechnicalFeatures } from './TechnicalFeatures'

export default function FeaturesPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { features, categorizedFeatures, categories, loading, error } = useFeatures()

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

  // Calculate stats
  const billableCount = features.filter(f => f.is_billable).length
  const freeCount = features.filter(f => !f.is_billable).length

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header onMenuClick={() => setSidebarOpen(!sidebarOpen)} />

        <main className="flex-1 overflow-auto p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-gray-900">Features Showcase</h1>
              <p className="text-gray-600 mt-1">
                Explore all available features across different categories
              </p>
            </div>

            {/* Stats Section */}
            <FeatureStats
              totalFeatures={features.length}
              billableCount={billableCount}
              freeCount={freeCount}
              categoryCount={categories.length}
            />

            {/* Technical Features Section */}
            <TechnicalFeatures
              features={features}
              categorizedFeatures={categorizedFeatures}
              categories={categories}
            />
          </div>
        </main>
      </div>
    </div>
  )
}
