import { useState, useEffect } from 'react'
import { useRealtimeSubscription } from '../../hooks/useRealtimeSubscription'
import { supabase } from '../../services/supabase'
import { Database } from '../../types/database.types'
import { formatDistanceToNow } from 'date-fns'
import Loading from '../common/Loading'

type Activity = Database['public']['Tables']['activity_feed']['Row']

export default function ActivityFeed() {
  const [activities, setActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)

  // Initial load
  useEffect(() => {
    loadActivities()
  }, [])

  const loadActivities = async () => {
    try {
      const { data, error } = await supabase
        .from('activity_feed')
        .select('*')
        .eq('is_public', true)
        .order('created_at', { ascending: false })
        .limit(20)

      if (error) throw error
      setActivities(data || [])
    } catch (error) {
      console.error('Error loading activities:', error)
    } finally {
      setLoading(false)
    }
  }

  // Real-time updates
  useRealtimeSubscription<Activity>({
    table: 'activity_feed',
    event: 'INSERT',
    onInsert: (newActivity) => {
      if (newActivity.is_public) {
        setActivities(prev => [newActivity, ...prev].slice(0, 20))
      }
    },
  })

  const getActivityIcon = (type: string) => {
    const icons: { [key: string]: string } = {
      user_signup: '👋',
      subscription_change: '💳',
      feature_usage: '⚡',
      payment_received: '💰',
      user_login: '🔐',
    }
    return icons[type] || '📝'
  }

  if (loading) return <Loading />

  return (
    <div className="space-y-4">
      {activities.length === 0 ? (
        <p className="text-gray-500 text-center py-8">No recent activity</p>
      ) : (
        activities.map((activity) => (
          <div key={activity.id} className="flex items-start gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
            <div className="flex-shrink-0 w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center text-xl">
              {getActivityIcon(activity.activity_type)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900">{activity.title}</p>
              {activity.description && (
                <p className="text-sm text-gray-600 mt-1">{activity.description}</p>
              )}
              <p className="text-xs text-gray-500 mt-1">
                {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
              </p>
            </div>
          </div>
        ))
      )}
    </div>
  )
}
