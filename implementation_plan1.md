# Enterprise RBAC & Multi-Role Platform Architecture

This document outlines the system architecture, database schema changes, and Next.js routing required to implement the Admin, Faculty, and User roles, alongside the Program & Workbook management systems, and AI triggers.

## User Review Required

> [!IMPORTANT]
> Please review the core workflow below. Once you approve, I will automatically execute these changes end-to-end.

## Core Workflow Design

1. **Signup & Onboarding**:
   - User signs up via Clerk.
   - User is redirected to `/apply` (Onboarding).
   - In `/apply`, user selects their **Role** (Student or Faculty) and their **Program** (e.g., "5-Day AI Venture Sprint").
   - Upon submission, their account is locked in a `pending` state.

2. **Admin Approval (Analysis V1)**:
   - Admin logs into the **Admin Dashboard** (`/admin`).
   - Admin sees all pending applications.
   - When Admin clicks **"Approve"**:
     - The user's `approval_status` becomes `approved`.
     - **AI Trigger V1**: The backend automatically calls Gemini to analyze the user's application and generates their `Venture` workspace (scores, lean canvas drafts, etc.) instantly.

3. **Faculty Role**:
   - Faculty logs into the **Faculty Dashboard** (`/faculty`).
   - They see their assigned programs.
   - They can create **Announcements** (Live Sessions with Zoom links).
   - They can create/edit **Workbook Templates** for the programs they teach.

4. **User Role (Post-Approval)**:
   - User logs into the **User Dashboard** (`/dashboard`).
   - They see their enrolled Program and Syllabus.
   - They see Announcements from their Faculty.
   - They fill out daily Workbooks.
   - **AI Trigger V2**: When a user submits a workbook, Gemini analyzes the answers and updates their Venture `readiness_score` and `validation_score`.

---

## Database Schema Updates (Supabase)

### 1. `users` Table Modifications
```sql
ALTER TABLE users ADD COLUMN approval_status TEXT DEFAULT 'pending' CHECK (approval_status IN ('pending', 'approved', 'rejected'));
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('user', 'admin', 'faculty', 'moderator'));
```

### 2. `program_enrollments` Table (New)
Maps users and faculty to specific programs.
```sql
CREATE TABLE program_enrollments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    program_id UUID REFERENCES programs(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('student', 'faculty')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, program_id)
);
```

### 3. `workbook_templates` Table (New)
Allows Admin/Faculty to design the syllabus/workbooks.
```sql
CREATE TABLE workbook_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    program_id UUID REFERENCES programs(id) ON DELETE CASCADE,
    created_by UUID REFERENCES users(id),
    title TEXT NOT NULL,
    day_number INTEGER NOT NULL,
    content_blocks JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 4. `announcements` Table (New)
For faculty live sessions and Zoom links.
```sql
CREATE TABLE announcements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    program_id UUID REFERENCES programs(id) ON DELETE CASCADE,
    faculty_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    content TEXT,
    meet_link TEXT,
    scheduled_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 5. `workbooks` Table Modifications (Existing User Submissions)
Link user submissions directly to the template.
```sql
ALTER TABLE workbooks ADD COLUMN template_id UUID REFERENCES workbook_templates(id);
ALTER TABLE workbooks ADD COLUMN status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'completed'));
```

---

## Proposed Changes

### Database Migration
#### [MODIFY] `database_schema.sql`
- Add the SQL migrations listed above to establish RBAC, enrollments, announcements, and workbook templates.

### App Routing & Middlewares
#### [MODIFY] `src/app/(app)/layout.tsx`
- Implement strict RBAC gates. If a user is `pending`, render a lock screen. If `admin`, show admin navigation. If `faculty`, show faculty navigation.

#### [MODIFY] `src/app/api/applications/route.ts`
- Update the onboarding API to accept `role` and `program_id`, and insert records into `program_enrollments`.

### Admin Dashboard
#### [NEW] `src/app/(app)/admin/page.tsx`
- The Master Admin interface.
- Tabs: Pending Approvals, User Management, Program Management, Syllabus Builder.

#### [NEW] `src/app/actions/admin.ts`
- Server actions for: `approveUserAction` (triggers AI V1), `createProgramAction`, `createWorkbookTemplateAction`.

### Faculty Dashboard
#### [NEW] `src/app/(app)/faculty/page.tsx`
- Dashboard for Faculty to view enrolled students, post Announcements, and manage Workbooks.

#### [NEW] `src/app/actions/faculty.ts`
- Server actions for: `createAnnouncementAction`.

### User Dashboard & Workbooks
#### [MODIFY] `src/app/(app)/dashboard/page.tsx`
- Add a section to display Faculty Announcements and Live Sessions.
- Add dynamic links to the daily Workbooks based on the user's enrolled program.

#### [NEW] `src/app/(app)/workbook/[id]/page.tsx`
- The page where users complete a workbook. Upon submission, it triggers `Analysis V2` (Gemini API) to update their Venture scores.

## Verification Plan
1. **DB Verification**: Apply schema changes directly to Supabase via SQL Editor and verify constraints.
2. **Onboarding Test**: Create a new test user, select 'Faculty', verify they are locked out until Admin approves.
3. **Admin Test**: Approve the user, verify the AI V1 generation fires and builds their Venture.
4. **Faculty Test**: Login as faculty, post an announcement, create a workbook template.
5. **Student Test**: Login as student, view announcement, submit workbook, verify AI V2 updates venture scores.
