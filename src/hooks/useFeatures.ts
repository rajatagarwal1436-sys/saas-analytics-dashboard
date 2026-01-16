import { useState, useEffect } from 'react'
import { featuresService, type Feature } from '../services/features.service'

interface UseFeaturesReturn {
  features: Feature[]
  categorizedFeatures: Record<string, Feature[]>
  categories: string[]
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
}

/**
 * React hook for managing features state
 * Fetches all features from the database and groups them by category
 */
export function useFeatures(): UseFeaturesReturn {
  const [features, setFeatures] = useState<Feature[]>([])
  const [categorizedFeatures, setCategorizedFeatures] = useState<Record<string, Feature[]>>({})
  const [categories, setCategories] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadFeatures = async () => {
    try {
      setLoading(true)
      setError(null)

      // Fetch features only once
      const allFeatures = await featuresService.getAllFeatures()

      // Derive categorized features from the single fetch
      const categorized = allFeatures.reduce((acc, feature) => {
        const category = feature.category || 'Other'
        if (!acc[category]) {
          acc[category] = []
        }
        acc[category].push(feature)
        return acc
      }, {} as Record<string, Feature[]>)

      // Derive unique categories from the single fetch
      const allCategories = Array.from(
        new Set(allFeatures.map(f => f.category || 'Other'))
      ).sort()

      setFeatures(allFeatures)
      setCategorizedFeatures(categorized)
      setCategories(allCategories)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load features'
      setError(errorMessage)
      console.error('Error loading features:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadFeatures()
  }, [])

  return {
    features,
    categorizedFeatures,
    categories,
    loading,
    error,
    refresh: loadFeatures
  }
}
