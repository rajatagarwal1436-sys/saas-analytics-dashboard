-- ============================================
-- USER PROFILE SETUP
-- ============================================
-- Run this in Supabase SQL Editor to create/update your user profile
-- This associates your authenticated user with a company

-- ============================================
-- STEP 1: Check if profile exists
-- ============================================

SELECT 'CURRENT PROFILE STATUS' as section;
SELECT '=====================' as separator;

SELECT
    CASE
        WHEN COUNT(*) = 0 THEN 'No profile exists - will create one'
        WHEN COUNT(*) > 0 AND company_id IS NULL THEN 'Profile exists but no company - will update'
        ELSE 'Profile exists with company - already set up'
    END as status,
    *
FROM profiles
WHERE id = auth.uid();

-- ============================================
-- STEP 2: Create or Update Profile
-- ============================================
-- This will either create a new profile or update existing one
-- It will associate the user with the first company in the database

INSERT INTO profiles (id, email, full_name, role, company_id)
SELECT
    auth.uid() as id,
    auth.email() as email,
    COALESCE(
        (SELECT full_name FROM profiles WHERE id = auth.uid()),
        'Test User'
    ) as full_name,
    COALESCE(
        (SELECT role FROM profiles WHERE id = auth.uid()),
        'user'
    ) as role,
    (SELECT id FROM companies ORDER BY created_at LIMIT 1) as company_id
ON CONFLICT (id) DO UPDATE
SET
    company_id = COALESCE(profiles.company_id, EXCLUDED.company_id),
    email = COALESCE(profiles.email, EXCLUDED.email),
    updated_at = now();

-- ============================================
-- STEP 3: Verify Profile
-- ============================================

SELECT '' as separator;
SELECT 'PROFILE VERIFICATION' as section;
SELECT '====================' as separator;

SELECT
    p.id as profile_id,
    p.email,
    p.full_name,
    p.role,
    p.company_id,
    c.name as company_name,
    c.industry,
    c.size
FROM profiles p
LEFT JOIN companies c ON p.company_id = c.id
WHERE p.id = auth.uid();

-- ============================================
-- STEP 4: Summary
-- ============================================

DO $$
DECLARE
    profile_exists BOOLEAN;
    has_company BOOLEAN;
    company_name TEXT;
BEGIN
    SELECT COUNT(*) > 0 INTO profile_exists FROM profiles WHERE id = auth.uid();
    SELECT company_id IS NOT NULL INTO has_company FROM profiles WHERE id = auth.uid();
    SELECT c.name INTO company_name FROM profiles p JOIN companies c ON p.company_id = c.id WHERE p.id = auth.uid();

    RAISE NOTICE '========================================';
    RAISE NOTICE 'Profile Setup Status';
    RAISE NOTICE '========================================';
    RAISE NOTICE 'Profile Exists: %', profile_exists;
    RAISE NOTICE 'Has Company Association: %', has_company;

    IF has_company THEN
        RAISE NOTICE 'Associated Company: %', company_name;
        RAISE NOTICE '========================================';
        RAISE NOTICE 'SUCCESS: Profile setup complete!';
        RAISE NOTICE 'You can now access the dashboard with full data visibility';
    ELSE
        RAISE NOTICE '========================================';
        RAISE NOTICE 'WARNING: No company association';
        RAISE NOTICE 'Make sure companies exist before running this script';
    END IF;
    RAISE NOTICE '========================================';
END $$;
