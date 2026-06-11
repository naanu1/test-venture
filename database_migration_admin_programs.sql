-- ==========================================
-- VENTURE SCHOOL V2: Admin Programs & Syllabus CMS
-- Run this in Supabase SQL Editor AFTER database_schema.sql
-- ==========================================

-- 1. SYLLABI (reusable syllabus templates)
CREATE TABLE IF NOT EXISTS syllabi (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    subtitle TEXT,
    description TEXT,
    badge_label TEXT DEFAULT '5-DAY SPRINT',
    outcomes JSONB DEFAULT '[]'::jsonb,
    status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. SYLLABUS DAYS
CREATE TABLE IF NOT EXISTS syllabus_days (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    syllabus_id UUID NOT NULL REFERENCES syllabi(id) ON DELETE CASCADE,
    day_number INTEGER NOT NULL,
    title TEXT NOT NULL,
    subtitle TEXT,
    color_theme TEXT DEFAULT 'blue' CHECK (color_theme IN ('blue', 'purple', 'green', 'orange', 'red')),
    duration_hours DECIMAL(4,1),
    learning_objectives JSONB DEFAULT '[]'::jsonb,
    key_content JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(syllabus_id, day_number)
);

-- 3. SYLLABUS ACTIVITIES (each has embedded workbook sections)
CREATE TABLE IF NOT EXISTS syllabus_activities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    day_id UUID NOT NULL REFERENCES syllabus_days(id) ON DELETE CASCADE,
    activity_number INTEGER NOT NULL,
    title TEXT NOT NULL,
    duration_minutes INTEGER,
    description TEXT,
    materials JSONB DEFAULT '[]'::jsonb,
    outcome TEXT,
    workbook_sections JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(day_id, activity_number)
);

-- 4. EXTEND PROGRAMS TABLE
ALTER TABLE programs ADD COLUMN IF NOT EXISTS syllabus_id UUID REFERENCES syllabi(id) ON DELETE SET NULL;
ALTER TABLE programs ADD COLUMN IF NOT EXISTS start_date DATE;
ALTER TABLE programs ADD COLUMN IF NOT EXISTS end_date DATE;
ALTER TABLE programs ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'upcoming'
    CHECK (status IN ('upcoming', 'active', 'completed'));
ALTER TABLE programs ADD COLUMN IF NOT EXISTS max_participants INTEGER;
ALTER TABLE programs ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- Allow custom program type
ALTER TABLE programs DROP CONSTRAINT IF EXISTS programs_type_check;
ALTER TABLE programs ADD CONSTRAINT programs_type_check
    CHECK (type IN ('5-day', '10-week', '12-week', 'custom'));

-- 5. INDEXES
CREATE INDEX IF NOT EXISTS idx_syllabus_days_syllabus_id ON syllabus_days(syllabus_id);
CREATE INDEX IF NOT EXISTS idx_syllabus_activities_day_id ON syllabus_activities(day_id);
CREATE INDEX IF NOT EXISTS idx_programs_syllabus_id ON programs(syllabus_id);

-- 6. DISABLE RLS (consistent with existing pattern — auth in Server Actions)
ALTER TABLE syllabi DISABLE ROW LEVEL SECURITY;
ALTER TABLE syllabus_days DISABLE ROW LEVEL SECURITY;
ALTER TABLE syllabus_activities DISABLE ROW LEVEL SECURITY;

-- Phase 2: weekly structure, material links, lesson content
ALTER TABLE syllabi ADD COLUMN IF NOT EXISTS structure_type TEXT DEFAULT 'daily'
    CHECK (structure_type IN ('daily', 'weekly'));
ALTER TABLE syllabi ADD COLUMN IF NOT EXISTS total_weeks INTEGER DEFAULT 1;
ALTER TABLE syllabus_days ADD COLUMN IF NOT EXISTS week_number INTEGER DEFAULT 1;
ALTER TABLE syllabus_activities ADD COLUMN IF NOT EXISTS lesson_content JSONB DEFAULT NULL;
