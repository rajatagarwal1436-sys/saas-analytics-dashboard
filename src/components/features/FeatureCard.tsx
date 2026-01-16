import { CategoryIcon, getCategoryColor } from './CategoryIcon'
import type { Feature } from '../../services/features.service'

interface FeatureCardProps {
  feature: Feature
}

/**
 * Individual feature card component
 * Displays feature name, description, category, and billing status
 */
export function FeatureCard({ feature }: FeatureCardProps) {
  const categoryColor = getCategoryColor(feature.category)

  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow duration-200 border border-gray-200">
      {/* Header: Icon and Badge */}
      <div className="flex items-start justify-between mb-4">
        <CategoryIcon category={feature.category} className="text-3xl" />
        <span
          className={`px-3 py-1 rounded-full text-xs font-semibold ${
            feature.is_billable
              ? 'bg-purple-100 text-purple-700'
              : 'bg-green-100 text-green-700'
          }`}
        >
          {feature.is_billable ? 'Premium' : 'Free'}
        </span>
      </div>

      {/* Feature Name */}
      <h3 className="text-xl font-semibold text-gray-900 mb-2">
        {feature.name}
      </h3>

      {/* Description */}
      <p className="text-gray-600 text-sm mb-4 line-clamp-3">
        {feature.description || 'No description available'}
      </p>

      {/* Footer: Category Badge */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${categoryColor}`}>
          {feature.category || 'Other'}
        </span>
      </div>
    </div>
  )
}
