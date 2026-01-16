import { ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { format } from 'date-fns'
import { DailyMetric } from '../../types/metrics.types'

interface CompanyActivityChartProps {
  data: DailyMetric[]
}

export default function CompanyActivityChart({ data }: CompanyActivityChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-80 text-gray-500">
        <div className="text-center">
          <p className="text-lg font-medium">No data available</p>
          <p className="text-sm">Company activity data will appear here once collected</p>
        </div>
      </div>
    )
  }

  const chartData = data
    .slice()
    .reverse()
    .map((item) => ({
      date: format(new Date(item.metric_date), 'MMM dd'),
      activeCompanies: item.active_companies,
      newSubscriptions: item.new_subscriptions,
      newUsers: item.new_users,
    }))

  return (
    <div className="h-80">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="date" tick={{ fontSize: 12 }} tickMargin={10} />
          <YAxis
            yAxisId="left"
            tick={{ fontSize: 12 }}
            tickMargin={10}
            label={{ value: 'Companies', angle: -90, position: 'insideLeft' }}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            tick={{ fontSize: 12 }}
            tickMargin={10}
            label={{ value: 'New Subs', angle: 90, position: 'insideRight' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
            }}
          />
          <Legend />
          <Bar
            yAxisId="left"
            dataKey="activeCompanies"
            fill="#3b82f6"
            name="Active Companies"
            radius={[8, 8, 0, 0]}
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="newSubscriptions"
            stroke="#10b981"
            strokeWidth={3}
            dot={{ fill: '#10b981', r: 4 }}
            name="New Subscriptions"
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}
