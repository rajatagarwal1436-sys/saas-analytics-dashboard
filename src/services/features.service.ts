import { supabase } from './supabase'
import type { Database } from '../types/database.types'

export type Feature = Database['public']['Tables']['features']['Row']

/**
 * Service layer for features-related database operations
 */
export const featuresService = {
  /**
   * Fetch all features from the database
   * @returns Array of all features, ordered by category and name, with duplicates removed
   */
  async getAllFeatures(): Promise<Feature[]> {
    try {
      const { data, error } = await supabase
        .from('features')
        .select('*')
        .order('category', { ascending: true })
        .order('name', { ascending: true })

      if (error) {
        console.error('Error fetching features:', error)
        throw new Error(`Failed to fetch features: ${error.message}`)
      }

      // Remove duplicates based on name + category combination
      if (!data) return []

      const features = data as Feature[]
      const uniqueFeatures: Feature[] = []
      const seenFeatures = new Set<string>()

      for (const feature of features) {
        // Create unique key from name and category
        const uniqueKey = `${feature.name}|${feature.category}`

        if (!seenFeatures.has(uniqueKey)) {
          seenFeatures.add(uniqueKey)
          uniqueFeatures.push(feature)
        }
      }

      return uniqueFeatures
    } catch (error) {
      console.error('Error in getAllFeatures:', error)
      return []
    }
  },

  /**
   * Get features grouped by category
   * @returns Object with category names as keys and arrays of features as values
   */
  async getFeaturesByCategory(): Promise<Record<string, Feature[]>> {
    try {
      const features = await this.getAllFeatures()

      return features.reduce((acc, feature) => {
        const category = feature.category || 'Other'
        if (!acc[category]) {
          acc[category] = []
        }
        acc[category].push(feature)
        return acc
      }, {} as Record<string, Feature[]>)
    } catch (error) {
      console.error('Error in getFeaturesByCategory:', error)
      return {}
    }
  },

  /**
   * Get usage count for a specific feature
   * @param featureId - The ID of the feature
   * @returns Number of usage events for the feature
   */
  async getFeatureUsageStats(featureId: string): Promise<number> {
    try {
      const { count, error } = await supabase
        .from('usage_events')
        .select('*', { count: 'exact', head: true })
        .eq('feature_id', featureId)

      if (error) {
        console.error('Error fetching feature usage stats:', error)
        return 0
      }

      return count || 0
    } catch (error) {
      console.error('Error in getFeatureUsageStats:', error)
      return 0
    }
  },

  /**
   * Get all unique categories from features
   * @returns Array of unique category names
   */
  async getCategories(): Promise<string[]> {
    try {
      const features = await this.getAllFeatures()
      const categories = new Set(features.map(f => f.category || 'Other'))
      return Array.from(categories).sort()
    } catch (error) {
      console.error('Error in getCategories:', error)
      return []
    }
  }
}
