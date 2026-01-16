import { useEffect, useState } from 'react'
import { supabase } from '../services/supabase'
import { RealtimeChannel } from '@supabase/supabase-js'

interface UseRealtimeSubscriptionOptions<T> {
  table: string
  event?: 'INSERT' | 'UPDATE' | 'DELETE' | '*'
  filter?: string
  onInsert?: (payload: T) => void
  onUpdate?: (payload: T) => void
  onDelete?: (payload: { old: T }) => void
}

export function useRealtimeSubscription<T = any>(options: UseRealtimeSubscriptionOptions<T>) {
  const { table, event = '*', filter, onInsert, onUpdate, onDelete } = options
  const [channel, setChannel] = useState<RealtimeChannel | null>(null)
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    const channelName = `realtime-${table}-${Date.now()}`
    const realtimeChannel = supabase.channel(channelName)

    let subscription = realtimeChannel.on(
      'postgres_changes' as any,
      {
        event,
        schema: 'public',
        table,
        filter,
      },
      (payload: any) => {
        switch (payload.eventType) {
          case 'INSERT':
            if (onInsert) onInsert(payload.new as T)
            break
          case 'UPDATE':
            if (onUpdate) onUpdate(payload.new as T)
            break
          case 'DELETE':
            if (onDelete) onDelete({ old: payload.old as T })
            break
        }
      }
    )

    subscription.subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        setConnected(true)
      } else {
        setConnected(false)
      }
    })

    setChannel(realtimeChannel)

    return () => {
      realtimeChannel.unsubscribe()
      setConnected(false)
    }
  }, [table, event, filter])

  return { channel, connected }
}
