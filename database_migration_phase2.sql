-- =============================================
-- VENTURE SCHOOL V2 — PHASE 2 MIGRATION SCRIPT
-- =============================================
-- Run this in Supabase SQL Editor BEFORE any code changes.
-- This adds the columns needed for AI versioning and faculty permissions.

-- 1. Add AI analysis versioning to ventures table
ALTER TABLE ventures ADD COLUMN IF NOT EXISTS ai_version INTEGER DEFAULT 1;
ALTER TABLE ventures ADD COLUMN IF NOT EXISTS ai_analysis_history JSONB DEFAULT '[]'::jsonb;

-- 2. Add faculty workbook permissions to program_enrollments
ALTER TABLE program_enrollments ADD COLUMN IF NOT EXISTS can_create_workbooks BOOLEAN DEFAULT false;
ALTER TABLE program_enrollments ADD COLUMN IF NOT EXISTS can_review_workbooks BOOLEAN DEFAULT false;

-- 3. Add onboarding tracking to users
ALTER TABLE users ADD COLUMN IF NOT EXISTS onboarding_completed BOOLEAN DEFAULT false;

-- 4. Add last_active tracking to users (for admin analytics)
ALTER TABLE users ADD COLUMN IF NOT EXISTS last_active TIMESTAMP WITH TIME ZONE;

-- 5. Mark workbook_templates with published flag (so admin can save drafts before publishing)
ALTER TABLE workbook_templates ADD COLUMN IF NOT EXISTS is_published BOOLEAN DEFAULT true;

-- 6. Add is_active to announcements
ALTER TABLE announcements ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

-- 7. Add pitch fields to ventures table
ALTER TABLE ventures ADD COLUMN IF NOT EXISTS pitch_video_url TEXT;
ALTER TABLE ventures ADD COLUMN IF NOT EXISTS pitch_deck_url TEXT;
ALTER TABLE ventures ADD COLUMN IF NOT EXISTS pitch_summary TEXT;
ALTER TABLE ventures ADD COLUMN IF NOT EXISTS pitch_status TEXT DEFAULT 'draft' CHECK (pitch_status IN ('draft', 'submitted', 'reviewed'));

-- 8. Programs: allow 'custom' type for flexibility
ALTER TABLE programs DROP CONSTRAINT IF EXISTS programs_type_check;
ALTER TABLE programs ADD CONSTRAINT programs_type_check 
  CHECK (type IN ('5-day', '10-week', '12-week', 'custom'));

-- 8. Ensure program_enrollments role allows both 'student' and 'faculty'
-- (already correct but re-ensure)
ALTER TABLE program_enrollments DROP CONSTRAINT IF EXISTS program_enrollments_role_check;
ALTER TABLE program_enrollments ADD CONSTRAINT program_enrollments_role_check 
  CHECK (role IN ('student', 'faculty'));

-- Done. These are all additive (IF NOT EXISTS) — safe to run multiple times.
