-- SaaS Analytics Dashboard - Row Level Security Policies
-- This migration enables RLS and creates security policies for all tables

-- ============================================
-- HELPER FUNCTIONS FOR RLS
-- ============================================

-- Get authenticated user's role (cached for performance)
CREATE OR REPLACE FUNCTION auth_user_role()
RETURNS user_role AS $$
    SELECT role FROM profiles WHERE id = auth.uid()
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- Get authenticated user's company_id (cached for performance)
CREATE OR REPLACE FUNCTION auth_user_company_id()
RETURNS UUID AS $$
    SELECT company_id FROM profiles WHERE id = auth.uid()
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- Check if user is admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
    SELECT EXISTS (
        SELECT 1 FROM profiles
        WHERE id = auth.uid()
        AND role = 'admin'
    )
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- ============================================
-- ENABLE RLS ON ALL TABLES
-- ============================================

ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_tiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE features ENABLE ROW LEVEL SECURITY;
ALTER TABLE usage_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE revenue_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_feed ENABLE ROW LEVEL SECURITY;
ALTER TABLE search_index ENABLE ROW LEVEL SECURITY;

-- ============================================
-- COMPANIES POLICIES
-- ============================================

-- Users can view their own company
CREATE POLICY "Users can view their own company"
    ON companies FOR SELECT
    USING (
        id = auth_user_company_id()
        OR is_admin()
    );

-- Users can update their own company (if admin role)
CREATE POLICY "Admins can update their company"
    ON companies FOR UPDATE
    USING (
        id = auth_user_company_id()
        AND auth_user_role() = 'admin'
    );

-- Admins can insert companies
CREATE POLICY "Admins can insert companies"
    ON companies FOR INSERT
    WITH CHECK (is_admin());

-- ============================================
-- PROFILES POLICIES
-- ============================================

-- Users can view their own profile
CREATE POLICY "Users can view their own profile"
    ON profiles FOR SELECT
    USING (id = auth.uid());

-- Users can view profiles in their company
CREATE POLICY "Users can view company profiles"
    ON profiles FOR SELECT
    USING (
        company_id = auth_user_company_id()
        OR is_admin()
    );

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
    ON profiles FOR UPDATE
    USING (id = auth.uid())
    WITH CHECK (id = auth.uid());

-- Users can insert their own profile (on signup)
CREATE POLICY "Users can insert own profile"
    ON profiles FOR INSERT
    WITH CHECK (id = auth.uid());

-- ============================================
-- SUBSCRIPTION TIERS POLICIES
-- ============================================

-- Everyone can view subscription tiers (public pricing)
CREATE POLICY "Anyone can view subscription tiers"
    ON subscription_tiers FOR SELECT
    USING (is_active = true);

-- Only admins can modify tiers
CREATE POLICY "Admins can manage subscription tiers"
    ON subscription_tiers FOR ALL
    USING (is_admin())
    WITH CHECK (is_admin());

-- ============================================
-- SUBSCRIPTIONS POLICIES
-- ============================================

-- Users can view their company's subscriptions
CREATE POLICY "Users can view company subscriptions"
    ON subscriptions FOR SELECT
    USING (
        company_id = auth_user_company_id()
        OR is_admin()
    );

-- Company admins can create subscriptions
CREATE POLICY "Company admins can create subscriptions"
    ON subscriptions FOR INSERT
    WITH CHECK (
        company_id = auth_user_company_id()
        AND auth_user_role() IN ('admin', 'user')
    );

-- Company admins can update their subscriptions
CREATE POLICY "Company admins can update subscriptions"
    ON subscriptions FOR UPDATE
    USING (
        company_id = auth_user_company_id()
        AND auth_user_role() = 'admin'
    );

-- ============================================
-- FEATURES POLICIES
-- ============================================

-- Everyone can view features
CREATE POLICY "Anyone can view features"
    ON features FOR SELECT
    USING (true);

-- Only admins can manage features
CREATE POLICY "Admins can manage features"
    ON features FOR ALL
    USING (is_admin())
    WITH CHECK (is_admin());

-- ============================================
-- USAGE EVENTS POLICIES
-- ============================================

-- Users can view usage events for their company
CREATE POLICY "Users can view company usage events"
    ON usage_events FOR SELECT
    USING (
        company_id = auth_user_company_id()
        OR is_admin()
    );

-- Users can view their own usage events
CREATE POLICY "Users can view own usage events"
    ON usage_events FOR SELECT
    USING (user_id = auth.uid());

-- Authenticated users can create usage events
CREATE POLICY "Authenticated users can create usage events"
    ON usage_events FOR INSERT
    WITH CHECK (
        auth.uid() IS NOT NULL
        AND (
            user_id = auth.uid()
            OR company_id = auth_user_company_id()
        )
    );

-- ============================================
-- REVENUE EVENTS POLICIES
-- ============================================

-- Users can view their company's revenue
CREATE POLICY "Users can view company revenue"
    ON revenue_events FOR SELECT
    USING (
        company_id = auth_user_company_id()
        OR is_admin()
    );

-- Only admins can modify revenue events
CREATE POLICY "Admins can manage revenue events"
    ON revenue_events FOR ALL
    USING (is_admin())
    WITH CHECK (is_admin());

-- ============================================
-- ACTIVITY FEED POLICIES
-- ============================================

-- Users can view public activities
CREATE POLICY "Users can view public activities"
    ON activity_feed FOR SELECT
    USING (is_public = true);

-- Users can view their company's activities
CREATE POLICY "Users can view company activities"
    ON activity_feed FOR SELECT
    USING (
        company_id = auth_user_company_id()
        OR is_admin()
    );

-- System can insert activity (via triggers)
CREATE POLICY "System can insert activities"
    ON activity_feed FOR INSERT
    WITH CHECK (true);

-- ============================================
-- SEARCH INDEX POLICIES
-- ============================================

-- Users can search within their company scope
CREATE POLICY "Users can search company data"
    ON search_index FOR SELECT
    USING (
        entity_type IN ('feature', 'subscription_tier')
        OR (
            entity_type = 'company'
            AND entity_id = auth_user_company_id()
        )
        OR (
            entity_type = 'user'
            AND entity_id IN (
                SELECT id FROM profiles
                WHERE company_id = auth_user_company_id()
            )
        )
        OR is_admin()
    );

-- System can manage search index
CREATE POLICY "System can manage search index"
    ON search_index FOR ALL
    USING (is_admin())
    WITH CHECK (is_admin());

-- ============================================
-- SERVICE ROLE BYPASS
-- ============================================

-- Note: service_role in Supabase automatically bypasses RLS
-- These policies apply to authenticated users via anon/authenticated keys

-- ============================================
-- STORAGE POLICIES (for buckets)
-- ============================================

-- Note: Storage policies are created separately via Supabase dashboard or Storage API
-- They follow similar patterns:

-- avatars bucket:
--   - Users can upload/update their own avatar (path: {user_id}/*)
--   - Anyone can view avatars (public bucket)

-- company-logos bucket:
--   - Company members can upload/update logo (path: {company_id}/*)
--   - Anyone can view logos (public bucket)

-- documents bucket:
--   - Company members can upload/view documents (path: {company_id}/*)
--   - Private bucket with RLS enforcement

-- ============================================
-- GRANT PERMISSIONS
-- ============================================

-- Grant execute permissions on helper functions
GRANT EXECUTE ON FUNCTION auth_user_role() TO authenticated;
GRANT EXECUTE ON FUNCTION auth_user_company_id() TO authenticated;
GRANT EXECUTE ON FUNCTION is_admin() TO authenticated;

-- Grant execute on analytics functions
GRANT EXECUTE ON FUNCTION calculate_mrr(UUID, TIMESTAMPTZ) TO authenticated;
GRANT EXECUTE ON FUNCTION calculate_churn_rate(TIMESTAMPTZ, TIMESTAMPTZ) TO authenticated;
GRANT EXECUTE ON FUNCTION get_user_growth_metrics(TEXT, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION get_top_features(INTERVAL, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION get_cohort_retention(INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION get_feature_trends(INTEGER) TO authenticated;

-- Grant select on views
GRANT SELECT ON active_subscriptions_summary TO authenticated;
GRANT SELECT ON daily_metrics_mv TO authenticated;
GRANT SELECT ON company_analytics_mv TO authenticated;

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON FUNCTION auth_user_role IS 'Returns the role of the authenticated user (cached for RLS performance)';
COMMENT ON FUNCTION auth_user_company_id IS 'Returns the company_id of the authenticated user (cached for RLS performance)';
COMMENT ON FUNCTION is_admin IS 'Checks if the authenticated user has admin role';

-- ============================================
-- TESTING RLS POLICIES
-- ============================================

-- To test RLS policies in development:
-- 1. Create test users with different roles
-- 2. Use Supabase client with user's JWT token
-- 3. Verify data isolation between companies
-- 4. Test admin access to all data
-- 5. Test viewer role restrictions

-- Example test queries:
-- SET ROLE authenticated;
-- SET request.jwt.claim.sub = 'user-uuid-here';
-- SELECT * FROM companies; -- Should only return user's company
