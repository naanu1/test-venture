-- =============================================
-- VENTURE SCHOOL V2 — USER SECTION MIGRATION
-- Run in Supabase SQL Editor AFTER database_schema.sql,
-- database_migration_phase2.sql, and database_migration_admin_programs.sql
-- Safe to run multiple times (IF NOT EXISTS / additive only)
-- =============================================

-- 1. Workbook submission workflow (per-activity, review stages)
ALTER TABLE workbooks ADD COLUMN IF NOT EXISTS activity_id TEXT;
ALTER TABLE workbooks ADD COLUMN IF NOT EXISTS submitted_at TIMESTAMPTZ;
ALTER TABLE workbooks ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ;
ALTER TABLE workbooks ADD COLUMN IF NOT EXISTS reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE workbooks ADD COLUMN IF NOT EXISTS reviewer_notes TEXT;

-- Expand status lifecycle: draft → submitted → in_review → approved | rejected
ALTER TABLE workbooks DROP CONSTRAINT IF EXISTS workbooks_status_check;
ALTER TABLE workbooks ADD CONSTRAINT workbooks_status_check CHECK (
  status IN ('draft', 'submitted', 'in_review', 'approved', 'rejected', 'pending', 'completed')
);

-- Migrate legacy statuses
UPDATE workbooks SET status = 'submitted' WHERE status = 'pending';
UPDATE workbooks SET status = 'approved' WHERE status = 'completed';

-- One submission per user per activity per day template
CREATE UNIQUE INDEX IF NOT EXISTS idx_workbooks_user_template_activity
  ON workbooks(user_id, template_id, activity_id)
  WHERE activity_id IS NOT NULL;

-- 2. Admin notifications (workbook submissions, etc.)
CREATE TABLE IF NOT EXISTS admin_notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT,
  payload JSONB DEFAULT '{}'::jsonb,
  read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE admin_notifications DISABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS idx_admin_notifications_created ON admin_notifications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_admin_notifications_unread ON admin_notifications(read) WHERE read = false;

-- 3. Initial AI analysis gating (admin must explicitly allow + run)
ALTER TABLE applications ADD COLUMN IF NOT EXISTS allow_initial_ai BOOLEAN DEFAULT false;
ALTER TABLE applications ADD COLUMN IF NOT EXISTS initial_ai_completed BOOLEAN DEFAULT false;
ALTER TABLE applications ADD COLUMN IF NOT EXISTS initial_ai_completed_at TIMESTAMPTZ;

-- 4. Extended user profile (post-acceptance profile modal from My Progress)
ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_data JSONB DEFAULT '{}'::jsonb;

-- 5. Application journey tracking
ALTER TABLE applications ADD COLUMN IF NOT EXISTS journey_stage TEXT DEFAULT 'applied'
  CHECK (journey_stage IN ('applied', 'reviewed', 'accepted', 'enrolled', 'in_programme', 'pitch_ready'));

-- Done.
