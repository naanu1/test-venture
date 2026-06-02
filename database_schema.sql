-- ==========================================
-- VENTURE SCHOOL V2: Supabase Schema Script
-- ==========================================
-- Instructions: 
-- 1. Go to your Supabase Dashboard
-- 2. Click on "SQL Editor" on the left sidebar
-- 3. Paste this entire script and click "Run"

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. USERS TABLE (Synced with Clerk)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    clerk_id TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT,
    role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin', 'moderator')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. PROGRAMS TABLE (For Flow 2: e.g. 10-Week Accelerator)
CREATE TABLE programs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('5-day', '10-week', '12-week')),
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default programs
INSERT INTO programs (name, type, description) VALUES 
('5-Day AI Venture Sprint', '5-day', 'Intensive 5-day venture sprint'),
('10-Week Accelerator (GTS)', '10-week', 'Hybrid accelerator with Global Talent Solution');

-- 3. APPLICATIONS TABLE (The formal onboarding flow)
CREATE TABLE applications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    program_id UUID REFERENCES programs(id),
    status TEXT DEFAULT 'new' CHECK (status IN ('new', 'reviewed', 'accepted', 'rejected')),
    first_name TEXT,
    last_name TEXT,
    cohort TEXT,
    country TEXT,
    city TEXT,
    segment TEXT,
    work_experience JSONB DEFAULT '{}'::jsonb,
    idea_data JSONB DEFAULT '{}'::jsonb,
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. VENTURES TABLE (The core startup data for the Venture Builder)
CREATE TABLE ventures (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    lean_canvas JSONB DEFAULT '{}'::jsonb,
    personas JSONB DEFAULT '[]'::jsonb,
    gtm TEXT,
    business_model TEXT,
    readiness_score INTEGER DEFAULT 0,
    validation_score INTEGER DEFAULT 0,
    stage TEXT DEFAULT 'idea',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. WORKBOOKS TABLE (Daily proof of work)
CREATE TABLE workbooks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    venture_id UUID REFERENCES ventures(id) ON DELETE CASCADE,
    day_number INTEGER NOT NULL,
    activity_name TEXT NOT NULL,
    sections_data JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. COMMUNITY POSTS TABLE
CREATE TABLE community_posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title TEXT,
    content TEXT NOT NULL,
    post_type TEXT DEFAULT 'update',
    likes INTEGER DEFAULT 0,
    media_urls JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. CHAT HISTORY (For AI Co-Founder)
CREATE TABLE chat_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    persona TEXT NOT NULL, -- e.g., 'Investor Sim', 'Product Strategist'
    role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- SECURITY: Disable RLS for now since backend API uses Service Role Key
-- Our Next.js backend will handle all authorization logic securely via Clerk.
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE programs DISABLE ROW LEVEL SECURITY;
ALTER TABLE applications DISABLE ROW LEVEL SECURITY;
ALTER TABLE ventures DISABLE ROW LEVEL SECURITY;
ALTER TABLE workbooks DISABLE ROW LEVEL SECURITY;
ALTER TABLE community_posts DISABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages DISABLE ROW LEVEL SECURITY;

-- ==========================================
-- PHASE 2 SCHEMA MIGRATION: RBAC & CMS
-- ==========================================

-- 1. Modify users table for RBAC & Approvals
ALTER TABLE users ADD COLUMN IF NOT EXISTS approval_status TEXT DEFAULT 'pending' CHECK (approval_status IN ('pending', 'approved', 'rejected'));
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('user', 'admin', 'faculty', 'moderator'));

-- 2. Modify programs table
ALTER TABLE programs ADD COLUMN IF NOT EXISTS published BOOLEAN DEFAULT false;

-- 3. PROGRAM_ENROLLMENTS (Links Users/Faculty to Programs)
CREATE TABLE IF NOT EXISTS program_enrollments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    program_id UUID REFERENCES programs(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('student', 'faculty')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, program_id)
);

-- 4. WORKBOOK_TEMPLATES (The Flexible Admin/Faculty CMS Builder)
CREATE TABLE IF NOT EXISTS workbook_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    program_id UUID REFERENCES programs(id) ON DELETE CASCADE,
    created_by UUID REFERENCES users(id),
    title TEXT NOT NULL,
    day_number INTEGER NOT NULL,
    syllabus_data JSONB DEFAULT '{}'::jsonb,
    workbook_data JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. ANNOUNCEMENTS (Faculty Live Sessions)
CREATE TABLE IF NOT EXISTS announcements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    program_id UUID REFERENCES programs(id) ON DELETE CASCADE,
    faculty_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    content TEXT,
    meet_link TEXT,
    scheduled_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. UPDATE EXISTING WORKBOOKS (User submissions)
ALTER TABLE workbooks ADD COLUMN IF NOT EXISTS template_id UUID REFERENCES workbook_templates(id);
ALTER TABLE workbooks ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'completed'));

-- 7. Disable RLS for new tables
ALTER TABLE program_enrollments DISABLE ROW LEVEL SECURITY;
ALTER TABLE workbook_templates DISABLE ROW LEVEL SECURITY;
ALTER TABLE announcements DISABLE ROW LEVEL SECURITY;
