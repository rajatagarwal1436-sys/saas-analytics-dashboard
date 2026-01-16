# Deployment Guide

This guide walks through deploying the SaaS Analytics Dashboard to production.

## Prerequisites

- Supabase account with a production project
- Vercel/Netlify account (for frontend)
- Domain name (optional)

## Step 1: Set Up Production Supabase Project

### 1.1 Create Production Project
1. Go to [https://supabase.com](https://supabase.com)
2. Create a new project (choose appropriate region)
3. Wait for project initialization

### 1.2 Run Database Migrations

Navigate to SQL Editor in Supabase dashboard and run migrations in order:

```sql
-- Run these in order:
-- 001_initial_schema.sql
-- 002_triggers_functions.sql
-- 003_views.sql
-- 004_rls_policies.sql
-- 005_sample_data.sql (optional, for demo data)
```

Alternatively, use Supabase CLI:
```bash
supabase link --project-ref your-project-ref
supabase db push
```

### 1.3 Configure Storage Buckets

Create storage buckets in Supabase dashboard:

**Avatars (public)**
```sql
INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true);
```

**Company Logos (public)**
```sql
INSERT INTO storage.buckets (id, name, public)
VALUES ('company-logos', 'company-logos', true);
```

**Storage Policies:**
```sql
-- Allow users to upload their own avatar
CREATE POLICY "Users can upload own avatar"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'avatars'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow users to update their own avatar
CREATE POLICY "Users can update own avatar"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'avatars'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Public read access
CREATE POLICY "Public avatar access"
ON storage.objects FOR SELECT
USING (bucket_id = 'avatars');
```

### 1.4 Enable Realtime

Enable realtime for required tables:
```sql
ALTER PUBLICATION supabase_realtime ADD TABLE activity_feed;
ALTER PUBLICATION supabase_realtime ADD TABLE usage_events;
```

## Step 2: Deploy Edge Functions

### 2.1 Install Supabase CLI
```bash
npm install -g supabase
```

### 2.2 Login and Link Project
```bash
supabase login
supabase link --project-ref your-project-ref
```

### 2.3 Deploy Functions
```bash
supabase functions deploy send-welcome-email
supabase functions deploy generate-report
```

### 2.4 Set Function Secrets
```bash
supabase secrets set RESEND_API_KEY=your-resend-api-key
```

## Step 3: Deploy Frontend to Vercel

### 3.1 Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/your-username/saas-analytics-dashboard.git
git push -u origin main
```

### 3.2 Connect to Vercel
1. Go to [https://vercel.com](https://vercel.com)
2. Click "New Project"
3. Import your GitHub repository
4. Configure build settings:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`

### 3.3 Set Environment Variables
Add these environment variables in Vercel dashboard:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 3.4 Deploy
Click "Deploy" and wait for deployment to complete.

## Step 4: Deploy Frontend to Netlify (Alternative)

### 4.1 Create netlify.toml
```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

### 4.2 Deploy
1. Go to [https://netlify.com](https://netlify.com)
2. Click "Add new site" → "Import an existing project"
3. Connect your GitHub repository
4. Set environment variables
5. Deploy

## Step 5: Post-Deployment Setup

### 5.1 Create Admin User
1. Sign up through the application UI
2. Update user role in database:
```sql
UPDATE profiles
SET role = 'admin'
WHERE id = 'your-user-id';
```

### 5.2 Refresh Materialized Views
Set up a cron job to refresh materialized views daily:

**Create a Supabase Edge Function:**
```typescript
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

serve(async () => {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )

  await supabase.rpc('refresh_analytics_views')

  return new Response('Views refreshed', { status: 200 })
})
```

**Schedule with Supabase cron (using pg_cron):**
```sql
SELECT cron.schedule(
  'refresh-analytics-daily',
  '0 0 * * *', -- Daily at midnight
  $$SELECT refresh_analytics_views()$$
);
```

### 5.3 Monitor Performance
- Check Supabase dashboard for API usage
- Monitor database performance
- Set up alerts for high error rates

## Step 6: Custom Domain (Optional)

### For Vercel:
1. Go to Project Settings → Domains
2. Add your custom domain
3. Configure DNS records as instructed

### For Netlify:
1. Go to Site Settings → Domain Management
2. Add custom domain
3. Configure DNS records

## Step 7: Security Checklist

- [ ] RLS policies enabled on all tables
- [ ] Environment variables secured
- [ ] CORS configured correctly
- [ ] Rate limiting enabled (Supabase dashboard)
- [ ] SSL/HTTPS enabled
- [ ] Database backups configured
- [ ] Monitoring and logging set up

## Troubleshooting

### Issue: Migrations fail
**Solution:** Run migrations one by one and check for errors. Ensure PostgreSQL version is 15+.

### Issue: RLS blocks queries
**Solution:** Check RLS policies and ensure user has correct role. Use `auth.uid()` helper functions.

### Issue: Realtime not working
**Solution:** Verify realtime is enabled for tables in Supabase dashboard.

### Issue: Edge functions timeout
**Solution:** Optimize function code, increase timeout in Supabase settings.

## Performance Optimization

### Database
- Create additional indexes for frequently queried columns
- Monitor slow queries in Supabase dashboard
- Regularly refresh materialized views
- Use connection pooling

### Frontend
- Enable Vercel/Netlify CDN
- Optimize images and assets
- Implement lazy loading for charts
- Use React.memo for expensive components

## Backup and Recovery

### Database Backups
Supabase provides automatic daily backups on paid plans.

**Manual backup:**
```bash
supabase db dump -f backup.sql
```

**Restore:**
```bash
psql -h your-db-host -U postgres -d postgres -f backup.sql
```

## Monitoring

### Set Up Monitoring
- Use Supabase Dashboard for API metrics
- Set up Vercel/Netlify analytics
- Configure error tracking (Sentry, etc.)
- Monitor database performance

### Key Metrics to Track
- API response times
- Database query performance
- Error rates
- Active users
- Storage usage

## Scaling Considerations

### Database Scaling
- Upgrade Supabase plan for more resources
- Implement database read replicas
- Consider connection pooling (PgBouncer)

### Frontend Scaling
- Vercel/Netlify automatically scales
- Use CDN for static assets
- Implement caching strategies

## Cost Optimization

### Supabase
- Monitor API usage
- Optimize queries to reduce database load
- Use materialized views for expensive calculations
- Configure appropriate backup retention

### Frontend Hosting
- Optimize bundle size
- Leverage caching
- Use image optimization

---

**Deployment Checklist:**
- [ ] Production Supabase project created
- [ ] Database migrations run
- [ ] Storage buckets configured
- [ ] RLS policies enabled
- [ ] Realtime enabled
- [ ] Edge functions deployed
- [ ] Frontend deployed
- [ ] Environment variables set
- [ ] Admin user created
- [ ] Materialized views scheduled
- [ ] Custom domain configured (optional)
- [ ] Monitoring set up
- [ ] Security checklist completed

---

For support, refer to:
- [Supabase Documentation](https://supabase.com/docs)
- [Vercel Documentation](https://vercel.com/docs)
- [Netlify Documentation](https://docs.netlify.com)
