-- Migration: Improve RLS policies for better profile access
-- This ensures users can access their profile immediately after creation
-- Fixes potential race conditions during signup

-- ============================================
-- IMPROVE HELPER FUNCTIONS
-- ============================================

-- Make auth_user_role more robust - return NULL if profile doesn't exist
CREATE OR REPLACE FUNCTION auth_user_role()
RETURNS user_role AS $$
    SELECT role FROM profiles WHERE id = auth.uid() LIMIT 1
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- Make auth_user_company_id more robust - return NULL if profile doesn't exist
CREATE OR REPLACE FUNCTION auth_user_company_id()
RETURNS UUID AS $$
    SELECT company_id FROM profiles WHERE id = auth.uid() LIMIT 1
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- ============================================
-- IMPROVE PROFILES POLICIES
-- ============================================

-- Drop existing profile SELECT policies to recreate them
DROP POLICY IF EXISTS "Users can view their own profile" ON profiles;
DROP POLICY IF EXISTS "Users can view company profiles" ON profiles;

-- Recreate "view own profile" policy with higher priority
-- This ensures immediate access after profile creation
CREATE POLICY "Users can view their own profile"
    ON profiles FOR SELECT
    USING (id = auth.uid());

-- Recreate "view company profiles" policy
-- Now properly handles NULL company_id (user without company)
CREATE POLICY "Users can view company profiles"
    ON profiles FOR SELECT
    USING (
        company_id IS NOT NULL
        AND company_id = auth_user_company_id()
        AND id != auth.uid()  -- Don't duplicate with own profile policy
    );

-- Add policy for admins to view all profiles
CREATE POLICY "Admins can view all profiles"
    ON profiles FOR SELECT
    USING (is_admin());

-- ============================================
-- IMPROVE PROFILES INSERT POLICY
-- ============================================

-- Drop and recreate insert policy to be more explicit
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;

CREATE POLICY "Users can insert own profile"
    ON profiles FOR INSERT
    WITH CHECK (
        id = auth.uid()
        AND role IN ('user', 'admin', 'viewer')  -- Only allow valid roles
        AND status IN ('active', 'inactive')      -- Only allow valid statuses
    );

-- ============================================
-- ADD INDEXES FOR PERFORMANCE
-- ============================================

-- Add index on auth.uid() lookups for better RLS performance
CREATE INDEX IF NOT EXISTS idx_profiles_id ON profiles(id);
CREATE INDEX IF NOT EXISTS idx_profiles_company_id ON profiles(company_id) WHERE company_id IS NOT NULL;

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON POLICY "Users can view their own profile" ON profiles IS
    'Allows users immediate access to their own profile after creation';

COMMENT ON POLICY "Users can view company profiles" ON profiles IS
    'Allows users to view other profiles within their company (excludes own profile)';

COMMENT ON POLICY "Admins can view all profiles" ON profiles IS
    'Allows admin users to view all profiles in the system';

COMMENT ON POLICY "Users can insert own profile" ON profiles IS
    'Allows users to create their own profile during signup with validation';
