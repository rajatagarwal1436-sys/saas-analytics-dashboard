import { useState, useEffect } from 'react'
import { metricsService } from '../services/metrics.service'
import type {
  MRRMetric,
  ChurnMetric,
  UserGrowthMetric,
  TopFeature,
  DailyMetric,
} from '../types/metrics.types'

export function useMetrics() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [mrr, setMrr] = useState<MRRMetric[]>([])
  const [churn, setChurn] = useState<ChurnMetric[]>([])
  const [userGrowth, setUserGrowth] = useState<UserGrowthMetric[]>([])
  const [topFeatures, setTopFeatures] = useState<TopFeature[]>([])
  const [dailyMetrics, setDailyMetrics] = useState<DailyMetric[]>([])

  useEffect(() => {
    loadMetrics()
  }, [])

  const loadMetrics = async () => {
    try {
      setLoading(true)
      setError(null)

      const results = await Promise.allSettled([
        metricsService.getMRR(),
        metricsService.getChurnRate(
          new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          new Date().toISOString()
        ),
        metricsService.getUserGrowthMetrics('daily', 30),
        metricsService.getTopFeatures('30 days', 10),
        metricsService.getDailyMetrics(30),
      ])

      // Extract successful results, use empty arrays for failures
      setMrr(results[0].status === 'fulfilled' ? results[0].value : [])
      setChurn(results[1].status === 'fulfilled' ? results[1].value : [])
      setUserGrowth(results[2].status === 'fulfilled' ? results[2].value : [])
      setTopFeatures(results[3].status === 'fulfilled' ? results[3].value : [])
      setDailyMetrics(results[4].status === 'fulfilled' ? results[4].value : [])

      // Check if any requests failed and set a warning
      const failedRequests = results.filter(r => r.status === 'rejected')
      if (failedRequests.length > 0) {
        console.warn(`${failedRequests.length} metric request(s) failed`)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load metrics')
    } finally {
      setLoading(false)
    }
  }

  const refresh = () => {
    loadMetrics()
  }

  return {
    loading,
    error,
    mrr,
    churn,
    userGrowth,
    topFeatures,
    dailyMetrics,
    refresh,
  }
}
