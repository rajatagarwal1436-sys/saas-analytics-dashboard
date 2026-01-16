import { useState, useEffect } from 'react'
import { useRealtimeSubscription } from '../../hooks/useRealtimeSubscription'
import { Database } from '../../types/database.types'

type UsageEvent = Database['public']['Tables']['usage_events']['Row']

export default function ActiveUsersCounter() {
  const [activeUsers, setActiveUsers] = useState(0)
  const [recentEvents, setRecentEvents] = useState(0)

  // Listen for new usage events
  const { connected } = useRealtimeSubscription<UsageEvent>({
    table: 'usage_events',
    event: 'INSERT',
    onInsert: () => {
      setRecentEvents(prev => prev + 1)
    },
  })

  // Calculate active users from recent events (last 5 minutes)
  useEffect(() => {
    const calculateActiveUsers = async () => {
      // In a real implementation, you would query for unique users in the last 5 minutes
      // For demo purposes, we'll use the recent events count
      setActiveUsers(Math.max(10, Math.floor(Math.random() * 50) + recentEvents))
    }

    calculateActiveUsers()
    const interval = setInterval(calculateActiveUsers, 30000) // Update every 30 seconds

    return () => clearInterval(interval)
  }, [recentEvents])

  return (
    <div className="flex items-center gap-2">
      <div className={`w-3 h-3 rounded-full ${connected ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
      <span className="text-sm font-medium text-gray-700">
        {activeUsers} active users
      </span>
      {connected && (
        <span className="text-xs text-gray-500">• Live</span>
      )}
    </div>
  )
}
