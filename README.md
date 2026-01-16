# SaaS Analytics Dashboard

A comprehensive, production-ready SaaS Analytics Dashboard that showcases advanced **Supabase** and **PostgreSQL** features. This project demonstrates deep expertise in building modern, real-time analytics applications with a complete tech stack.

![Tech Stack](https://img.shields.io/badge/React-18.2-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)
![Supabase](https://img.shields.io/badge/Supabase-2.39-green)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-blue)
![Tailwind](https://img.shields.io/badge/TailwindCSS-3.4-06B6D4)

## 🚀 Features

### Advanced PostgreSQL Features (11+)
- ✅ **Triggers** - Auto-update timestamps, activity logging, revenue tracking
- ✅ **Stored Procedures** - MRR calculation, churn rate, cohort retention analysis
- ✅ **CTEs & Window Functions** - Complex analytics with moving averages, rankings
- ✅ **Views & Materialized Views** - Pre-aggregated daily metrics, company analytics
- ✅ **Full-text Search** - tsvector-based global search with websearch config
- ✅ **JSONB Queries** - Metadata storage and filtering
- ✅ **Row Level Security (RLS)** - Company-scoped data isolation
- ✅ **Enums** - Type-safe status fields
- ✅ **Indexes** - B-tree, GIN indexes for performance
- ✅ **Custom Functions** - Helper functions for RLS performance
- ✅ **Array Operations** - Tag management and filtering

### Supabase Features
- ✅ **Authentication** - Email/password signup and login
- ✅ **Real-time Subscriptions** - Live activity feed and metrics
- ✅ **Storage** - Avatar and company logo uploads (planned)
- ✅ **Edge Functions** - Serverless functions for email and reports
- ✅ **PostgREST API** - Auto-generated REST API with complex queries

### Dashboard Features
- 📊 **Key Metrics** - MRR, ARR, Churn Rate, Active Users
- 📈 **Charts** - Revenue trends, user growth, subscription distribution
- ⚡ **Top Features** - Most-used features analytics
- 🔄 **Real-time Updates** - Live activity feed with WebSocket
- 🔍 **Global Search** - Full-text search across entities
- 📱 **Responsive Design** - Mobile-friendly interface

## 🛠 Tech Stack

### Frontend
- **React 18.2** - UI library
- **TypeScript 5.3** - Type safety
- **Vite 5.0** - Build tool
- **Tailwind CSS 3.4** - Styling
- **Recharts 2.10** - Data visualization
- **React Router 6** - Routing
- **date-fns 3.0** - Date formatting

### Backend
- **Supabase** - Backend-as-a-Service
- **PostgreSQL 15+** - Database
- **PostgREST** - Auto-generated REST API
- **Realtime** - WebSocket subscriptions

## 📦 Installation

### Prerequisites
- Node.js 18+ and npm
- Supabase account
- Git

### 1. Clone the Repository
```bash
git clone <repository-url>
cd saas-analytics-dashboard
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Set Up Supabase

#### Create a Supabase Project
1. Go to [https://supabase.com](https://supabase.com)
2. Create a new project
3. Note your project URL and anon key

#### Run Database Migrations
Navigate to the SQL Editor in your Supabase dashboard and run the migrations in order:

1. `supabase/migrations/001_initial_schema.sql`
2. `supabase/migrations/002_triggers_functions.sql`
3. `supabase/migrations/003_views.sql`
4. `supabase/migrations/004_rls_policies.sql`
5. `supabase/migrations/005_sample_data.sql`

Alternatively, if you have the Supabase CLI installed:
```bash
supabase db push
```

### 4. Configure Environment Variables
Create a `.env` file in the root directory:

```env
VITE_SUPABASE_URL=your-project-url.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 5. Start Development Server
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## 📊 Database Schema

### Core Tables
- **companies** - SaaS companies
- **profiles** - User profiles (extends auth.users)
- **subscription_tiers** - Pricing tiers
- **subscriptions** - Company subscriptions
- **features** - Product features
- **usage_events** - Feature usage tracking
- **revenue_events** - Revenue tracking
- **activity_feed** - Real-time activity stream
- **search_index** - Full-text search index

### Materialized Views
- **daily_metrics_mv** - Pre-aggregated daily metrics (90-day window)
- **company_analytics_mv** - Company-level analytics snapshot

### Stored Procedures
- `calculate_mrr(company_id, as_of_date)` - Monthly Recurring Revenue
- `calculate_churn_rate(start_date, end_date)` - Customer and MRR churn
- `get_user_growth_metrics(interval_type, num_periods)` - User growth analysis
- `get_top_features(time_period, limit_count)` - Top features by usage
- `get_cohort_retention(cohort_months)` - Cohort retention analysis
- `get_feature_trends(days_back)` - Feature trends with rankings

## 🔐 Row Level Security (RLS)

All tables have RLS enabled with policies for:
- Users can view/update their own profile
- Users can view their company's data
- Admins can view all data
- Company-scoped data isolation

## 🧪 Testing

### Create Test Users

1. Sign up through the application UI
2. Or use Supabase Auth to create users manually
3. Assign users to companies in the profiles table

### Refresh Materialized Views

```sql
REFRESH MATERIALIZED VIEW daily_metrics_mv;
REFRESH MATERIALIZED VIEW company_analytics_mv;
```

Or use the helper function:
```sql
SELECT refresh_analytics_views();
```

## 🚀 Deployment

### Frontend (Vercel/Netlify)
1. Push code to GitHub
2. Connect repository to Vercel/Netlify
3. Set environment variables
4. Deploy

### Edge Functions (Supabase)
```bash
supabase functions deploy send-welcome-email
supabase functions deploy generate-report
```

## 📈 Key Metrics Explained

### MRR (Monthly Recurring Revenue)
Total monthly revenue from active subscriptions, normalized from yearly plans.

### ARR (Annual Recurring Revenue)
MRR × 12 - projected annual revenue.

### Churn Rate
Percentage of customers who cancelled in a given period.

### Cohort Retention
Percentage of users from a signup cohort still active over time.

## 🎨 Customization

### Adding New Metrics
1. Create stored procedure in `002_triggers_functions.sql`
2. Add TypeScript types in `src/types/metrics.types.ts`
3. Add service method in `src/services/metrics.service.ts`
4. Create chart component in `src/components/dashboard/`

### Modifying Database Schema
1. Create new migration file: `00X_migration_name.sql`
2. Run migration in Supabase SQL Editor
3. Update TypeScript types in `src/types/database.types.ts`

## 🔍 Advanced Features

### Full-text Search
Uses PostgreSQL's `tsvector` for fast, relevant search:
```typescript
await supabase
  .from('search_index')
  .select('*')
  .textSearch('search_vector', query, {
    type: 'websearch',
    config: 'english',
  })
```

### Real-time Subscriptions
WebSocket-based live updates:
```typescript
useRealtimeSubscription({
  table: 'activity_feed',
  event: 'INSERT',
  onInsert: (newActivity) => {
    // Handle new activity
  },
})
```

### Complex Analytics
Leverages CTEs, window functions, and aggregations:
```sql
WITH cohort_size AS (
  SELECT cohort_month, COUNT(*) as users
  FROM cohorts
  GROUP BY cohort_month
)
SELECT
  cohort_month,
  active_users::DECIMAL / users * 100 as retention_rate
FROM cohort_activity
JOIN cohort_size USING (cohort_month)
```

## 📝 Project Structure

```
saas-analytics-dashboard/
├── src/
│   ├── components/
│   │   ├── auth/          # Authentication components
│   │   ├── dashboard/     # Dashboard and charts
│   │   ├── search/        # Global search
│   │   └── common/        # Shared components
│   ├── hooks/             # Custom React hooks
│   ├── services/          # API services
│   ├── types/             # TypeScript types
│   └── styles/            # Global styles
├── supabase/
│   ├── migrations/        # Database migrations
│   └── functions/         # Edge functions
└── public/                # Static assets
```

## 🤝 Contributing

Contributions are welcome! Please follow these steps:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🙏 Acknowledgments

- Built with [Supabase](https://supabase.com)
- Charts by [Recharts](https://recharts.org)
- Styled with [Tailwind CSS](https://tailwindcss.com)

## 📧 Contact

For questions or support, please open an issue on GitHub.

---

**Note:** This is a demonstration project showcasing advanced Supabase and PostgreSQL features. For production use, additional security hardening, error handling, and testing should be implemented.
