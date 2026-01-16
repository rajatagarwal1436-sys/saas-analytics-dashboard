import type { Feature } from '../../services/features.service'

interface TechFeature {
  name: string
  icon: string
  description?: string
  isBillable?: boolean
}

interface TechSectionProps {
  title: string
  features: TechFeature[]
  color: string
}

interface TechnicalFeaturesProps {
  features: Feature[]
  categorizedFeatures: Record<string, Feature[]>
  categories: string[]
}

/**
 * Technical features section component
 */
function TechSection({ title, features, color }: TechSectionProps) {
  const colorClasses: Record<string, string> = {
    blue: 'bg-blue-50 border-blue-200',
    green: 'bg-green-50 border-green-200',
    purple: 'bg-purple-50 border-purple-200',
    orange: 'bg-orange-50 border-orange-200',
    red: 'bg-red-50 border-red-200',
    yellow: 'bg-yellow-50 border-yellow-200',
    indigo: 'bg-indigo-50 border-indigo-200',
    pink: 'bg-pink-50 border-pink-200'
  }

  return (
    <div className={`${colorClasses[color] || 'bg-gray-50 border-gray-200'} border-2 rounded-lg p-6`}>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
      <ul className="space-y-2">
        {features.map((feature, index) => (
          <li key={index} className="flex items-start text-sm text-gray-700">
            <span className="mr-2 mt-0.5">{feature.icon}</span>
            <div className="flex-1">
              <span className="font-medium">{feature.name}</span>
              {feature.description && (
                <span className="text-gray-600"> - {feature.description}</span>
              )}
              {feature.isBillable && (
                <span className="ml-2 text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded">Billable</span>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

/**
 * Technical capabilities showcase section
 * Displays PostgreSQL features, Supabase features, frontend stack, and all database features
 */
export function TechnicalFeatures({ features: _features, categorizedFeatures, categories }: TechnicalFeaturesProps) {
  const postgresFeatures: TechFeature[] = [
    { name: 'Triggers - Auto-update timestamps, activity logging', icon: '⚡' },
    { name: 'Stored Procedures - 6 analytics functions', icon: '🔧' },
    { name: 'CTEs & Window Functions - Complex queries', icon: '🪟' },
    { name: 'Materialized Views - Pre-aggregated metrics', icon: '📊' },
    { name: 'Full-text Search - tsvector search', icon: '🔍' },
    { name: 'JSONB Operations - Metadata storage', icon: '📦' },
    { name: 'Row Level Security - Multi-tenant isolation', icon: '🔒' },
    { name: 'Custom Enums - Type-safe fields', icon: '🏷️' },
    { name: 'Indexes - B-tree and GIN', icon: '⚡' },
    { name: 'Custom Functions - RLS helpers', icon: '⚙️' },
    { name: 'Array Operations - Tag management', icon: '📋' }
  ]

  const supabaseFeatures: TechFeature[] = [
    { name: 'Authentication - Email/password', icon: '🔐' },
    { name: 'Real-time Subscriptions - WebSocket', icon: '🔄' },
    { name: 'Storage - File uploads (ready)', icon: '💾' },
    { name: 'Edge Functions - Serverless (ready)', icon: '⚡' },
    { name: 'PostgREST API - Auto-generated REST', icon: '🌐' },
    { name: 'Row Level Security - Access control', icon: '🛡️' }
  ]

  const frontendStack: TechFeature[] = [
    { name: 'React 18.2 - UI library', icon: '⚛️' },
    { name: 'TypeScript 5.3 - Type safety', icon: '📘' },
    { name: 'Vite 5.0 - Build tool', icon: '⚡' },
    { name: 'Tailwind CSS 3.4 - Styling', icon: '🎨' },
    { name: 'Recharts 2.10 - Charts', icon: '📊' },
    { name: 'React Router 6 - Routing', icon: '🛣️' },
    { name: 'date-fns 3.0 - Date utils', icon: '📅' }
  ]

  const dashboardCapabilities: TechFeature[] = [
    { name: 'Real-time Analytics Dashboard', icon: '📊' },
    { name: 'Multi-tenant Architecture', icon: '🏢' },
    { name: 'Role-based Access Control', icon: '👥' },
    { name: 'Advanced Filtering & Search', icon: '🔍' },
    { name: 'Data Export Capabilities', icon: '📥' },
    { name: 'Responsive Design', icon: '📱' }
  ]

  // Map database features to TechFeature format
  const categoryColors: Record<string, string> = {
    'Admin': 'blue',
    'Analytics': 'green',
    'Core': 'purple',
    'Data': 'orange',
    'Integration': 'indigo',
    'Reporting': 'pink',
    'Security': 'red',
    'Other': 'yellow'
  }

  const categoryIcons: Record<string, string> = {
    'Admin': '👥',
    'Analytics': '📊',
    'Core': '⚙️',
    'Data': '💾',
    'Integration': '🔌',
    'Reporting': '📈',
    'Security': '🔒',
    'Other': '📦'
  }

  return (
    <div className="mt-12 mb-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Technical Capabilities
        </h2>
        <p className="text-gray-600">
          Showcasing the advanced technologies and features powering this dashboard
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Technical Stack Sections */}
        <TechSection
          title="PostgreSQL Features"
          features={postgresFeatures}
          color="blue"
        />
        <TechSection
          title="Supabase Platform"
          features={supabaseFeatures}
          color="green"
        />
        <TechSection
          title="Frontend Stack"
          features={frontendStack}
          color="purple"
        />
        <TechSection
          title="Dashboard Capabilities"
          features={dashboardCapabilities}
          color="orange"
        />

        {/* Database Features by Category */}
        {categories.map(category => {
          const categoryFeatures = categorizedFeatures[category] || []
          const techFeatures: TechFeature[] = categoryFeatures.map(f => ({
            name: f.name,
            icon: categoryIcons[category] || '📦',
            description: f.description || undefined,
            isBillable: f.is_billable
          }))

          return (
            <TechSection
              key={category}
              title={`${category} Features`}
              features={techFeatures}
              color={categoryColors[category] || 'yellow'}
            />
          )
        })}
      </div>
    </div>
  )
}
