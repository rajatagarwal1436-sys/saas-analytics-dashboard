import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { format } from 'date-fns'
import { DailyMetric } from '../../types/metrics.types'

interface UsageEventsChartProps {
  data: DailyMetric[]
}

export default function UsageEventsChart({ data }: UsageEventsChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-80 text-gray-500">
        <div className="text-center">
          <p className="text-lg font-medium">No data available</p>
          <p className="text-sm">Usage events will appear here once data is collected</p>
        </div>
      </div>
    )
  }

  const chartData = data
    .slice()
    .reverse()
    .map((item) => ({
      date: format(new Date(item.metric_date), 'MMM dd'),
      events: item.usage_events,
      activeCompanies: item.active_companies,
    }))

  return (
    <div className="h-80">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id="colorEvents" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="date" tick={{ fontSize: 12 }} tickMargin={10} />
          <YAxis tick={{ fontSize: 12 }} tickMargin={10} />
          <Tooltip
            formatter={(value: number, name: string) => [
              value.toLocaleString(),
              name === 'events' ? 'Usage Events' : 'Active Companies'
            ]}
            contentStyle={{
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
            }}
          />
          <Legend />
          <Area
            type="monotone"
            dataKey="events"
            stroke="#8b5cf6"
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#colorEvents)"
            name="Usage Events"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
