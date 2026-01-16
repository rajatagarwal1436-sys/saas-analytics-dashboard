interface MetricCardProps {
  title: string
  value: number
  icon?: string
  color?: string
}

/**
 * Individual metric card component
 */
function MetricCard({ title, value, icon, color = 'blue' }: MetricCardProps) {
  const colorClasses: Record<string, string> = {
    blue: 'bg-blue-50 border-blue-200 text-blue-700',
    green: 'bg-green-50 border-green-200 text-green-700',
    purple: 'bg-purple-50 border-purple-200 text-purple-700',
    orange: 'bg-orange-50 border-orange-200 text-orange-700'
  }

  return (
    <div className={`${colorClasses[color]} border-2 rounded-lg p-6 shadow-sm`}>
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-medium text-gray-600">{title}</h3>
        {icon && <span className="text-2xl">{icon}</span>}
      </div>
      <p className="text-3xl font-bold">{value}</p>
    </div>
  )
}

interface FeatureStatsProps {
  totalFeatures: number
  billableCount: number
  freeCount: number
  categoryCount: number
}

/**
 * Stats section displaying feature metrics
 */
export function FeatureStats({
  totalFeatures,
  billableCount,
  freeCount,
  categoryCount
}: FeatureStatsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      <MetricCard
        title="Total Features"
        value={totalFeatures}
        icon="📦"
        color="blue"
      />
      <MetricCard
        title="Premium Features"
        value={billableCount}
        icon="💎"
        color="purple"
      />
      <MetricCard
        title="Free Features"
        value={freeCount}
        icon="🎁"
        color="green"
      />
      <MetricCard
        title="Categories"
        value={categoryCount}
        icon="🏷️"
        color="orange"
      />
    </div>
  )
}
