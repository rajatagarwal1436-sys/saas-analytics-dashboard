interface CategoryIconProps {
  category: string | null
  className?: string
}

/**
 * Component that displays an icon based on the feature category
 */
export function CategoryIcon({ category, className = 'text-4xl' }: CategoryIconProps) {
  const categoryIcons: Record<string, string> = {
    'Core': '🏠',
    'Analytics': '📊',
    'Reporting': '📈',
    'Data': '💾',
    'Integration': '🔗',
    'Admin': '👤',
    'Enterprise': '🏢',
    'Security': '🔒',
    'Support': '🎧',
    'Other': '📦'
  }

  const icon = categoryIcons[category || 'Other'] || '📦'

  return (
    <span className={className} role="img" aria-label={`${category || 'Other'} category`}>
      {icon}
    </span>
  )
}

/**
 * Get the color class for a category badge
 */
export function getCategoryColor(category: string | null): string {
  const categoryColors: Record<string, string> = {
    'Core': 'bg-blue-100 text-blue-700',
    'Analytics': 'bg-purple-100 text-purple-700',
    'Reporting': 'bg-green-100 text-green-700',
    'Data': 'bg-orange-100 text-orange-700',
    'Integration': 'bg-teal-100 text-teal-700',
    'Admin': 'bg-red-100 text-red-700',
    'Enterprise': 'bg-indigo-100 text-indigo-700',
    'Security': 'bg-gray-100 text-gray-700',
    'Support': 'bg-pink-100 text-pink-700',
    'Other': 'bg-gray-100 text-gray-600'
  }

  return categoryColors[category || 'Other'] || 'bg-gray-100 text-gray-600'
}
