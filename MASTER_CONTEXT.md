# VENTURE SCHOOL V2 — MASTER CONTEXT & REQUIREMENTS DOCUMENT
> Last Updated: 2026-05-28 | Single source of truth for all sessions

---

## 1. TECH STACK (Decided & Locked)
- **Framework:** Next.js 15+ (App Router, Server Components, Server Actions, Turbopack)
- **Auth:** Clerk (multi-session mode must be enabled for 3-role testing on same browser)
- **Database:** Supabase (PostgreSQL) — Service Role Key used server-side only
- **AI:** Google Gemini API (gemini-2.5-flash model)
- **Styling:** Vanilla CSS / Tailwind (matching beta-venture-school clone)
- **Language:** TypeScript everywhere
- **Deploy:** Vercel (production target)
- **Tunnel (dev):** ngrok — domain: `dollop-unbounded-islamic.ngrok-free.dev`

---

## 2. CORE REQUIREMENTS (From Master Prompt — Line by Line)

### PLATFORM OVERVIEW
- **Enterprise edition** — 100-200 clients already waiting
- **3 Roles:** Admin, User (Student), Faculty — a 4th role will come later
- Each role has **completely different UI, RBAC, and features**
- Must be: 100% secure, scalable (100-500 users initially on Vercel), crash-free, error-free, robust, production-grade
- DB schema must be **flexible and future-proof** — more features will be added on top
- Code must be **modular** (not microservices in DevOps sense — just clean folder separation):
  - Admin code separate, User code separate, Faculty separate
  - Reusable components in shared folder
  - Server/backend clearly separated from client/frontend
  - Comments on every file explaining what it does
- **UI must be 1000% accurate clone** of `C:\Users\Harshith M\Downloads\beta-venture-school`
- Use TypeScript everywhere

---

## 3. ROLE SPECIFICATIONS (Detailed)

### 3A. ADMIN ROLE
**Core responsibilities:**
1. **Approve/Reject Users & Faculty** — Until approved, users CANNOT access platform
2. **Create Programs** (courses/syllabuses):
   - Select number of days/weeks/months
   - Name the program
   - Add content via a flexible template
   - Publish program (makes it visible to enrolled students)
3. **Create Workbooks** for each program:
   - Admin selects program → publishes workbook/assignment/questions for users
   - Can publish daily OR all at once
   - Once published, visible to all users enrolled in that program
4. **Manage Users & Faculty** — track activity, performance
5. **Admin can also grant Faculty permission** to create workbooks
6. **Monitor performance** of all users and faculty

**Admin Dashboard Features:**
- Approvals tab (pending users & faculty queue)
- Program Builder (create programs with day/week structure)
- Workbook CMS (design and publish per program per day)
- User management (view, approve, reject, track activity)
- Faculty management
- Analytics/performance tracking

### 3B. USER (STUDENT) ROLE
**Onboarding flow:**
1. Signs up → chooses "Student" role → fills onboarding form
2. Form shows programs created by Admin (only published ones)
3. Selects a program during onboarding
4. Submits → application immediately goes to Admin dashboard for review
5. Cannot access platform until Admin approves
6. Once Admin approves:
   - **Trigger AI Analysis V1:** Send all user data (onboarding + idea) to Gemini → generate initial venture analysis (Canvas, Personas, Validation) → save to DB

**Student Dashboard Features:**
- **Syllabus section:** Shows ONLY their enrolled program's content
  - Day-by-day curriculum modules
  - Each module = content (videos etc.) + workbook questions to answer
  - Progress tracking
- **Daily Workbooks:** Complete workbook answers → submitted for review
  - Once workbook submitted → **Trigger AI Analysis V2** (updates venture scores)
  - V2 runs every time user completes a workbook (NOT a cron job)
- **Venture Builder/Workspaces:**
  - Lean Canvas (interactive)
  - User Personas
  - Validation Board
- **AI Co-Founder:** Chat interface for AI feedback on their venture
- **Ideas & Scoring:** View their AI-generated scores and analysis
- **Mentors section:** View faculty announcements and Zoom links (filtered by their program)
- **Pitch Module:** Upload pitch deck at end of course
- **Proof of Work / Portfolio:** View all submitted work aggregated
- **Knowledge Hub** (coming soon placeholder exists)

**Key User Flow:**
`Signup → Onboarding → Wait for Approval → Dashboard Access → Syllabus → Daily Workbooks → AI Updates → Venture Builder → Pitch Module`

### 3C. FACULTY ROLE
**Onboarding flow:**
1. Signs up → chooses "Faculty/Mentor" role → fills onboarding (program they teach, expertise, etc.)
2. Waits for Admin approval
3. After approval → gets faculty-specific platform view

**Faculty Dashboard Features:**
- **Announcements System (CORE FEATURE):**
  - Select program they teach
  - Create announcement with: title, description, date/time, Zoom/Meet link
  - Published → visible to all students enrolled in that program in their "Mentors" section
- **Workbook Publishing** (if Admin grants permission):
  - Can create and publish workbook content for their assigned program
- **Student Performance Monitor:**
  - View how each enrolled student is performing
  - See submitted workbooks, scores, progress
- **Profile management**

---

## 4. WHAT IS BUILT (Completed Features)

### ✅ Phase 1 — Database & Auth Foundation
- [x] `database_schema.sql` with full RBAC tables
- [x] Clerk integration with webhook sync to Supabase
- [x] Middleware for route protection
- [x] Multi-role login on same browser (Clerk multi-session)
- [x] Role-based redirects from landing page `/`

### ✅ Phase 2 — Onboarding
- [x] `/apply` page with multi-step form (SectionA, SectionB, SectionC)
- [x] Role selection (student/faculty/admin) in onboarding
- [x] Dynamic program dropdown fetching from DB (published programs only)
- [x] Auto-retry on "User sync pending" (webhook delay handling)
- [x] Application submitted to Supabase `applications` table
- [x] User enrolled in `program_enrollments` table on submit
- [x] Role updated in `users` table on submit

### ✅ Phase 3 — Admin Engine
- [x] `/admin` dashboard page
- [x] `AdminApprovalsClient.tsx` — pending users queue
- [x] `approveUserAction` — approves user, sets `approval_status = 'approved'`
- [x] `rejectUserAction`
- [x] **AI Trigger V1** on approval: calls `generateVentureContentAction` for canvas, personas, validation
- [x] Admin can see pending users with their application data

### ✅ Phase 4 — Program & Workbook CMS (Admin)
- [x] `/admin/programs` — list all programs
- [x] `/admin/programs/[id]` — `ProgramDetailsClient.tsx` — program timeline
- [x] `/admin/programs/[id]/builder/[templateId]` — `CMSBuilder.tsx` — full JSONB workbook editor
- [x] Admin can add Day modules (title, day_number, syllabus_data, workbook_data)
- [x] Admin can publish/unpublish program
- [x] `programs.ts` server actions: create, list, publish, add template
- [x] Fixed async params for Next.js 15 (`await params`)

### ✅ Phase 5 — Student Syllabus View
- [x] `/syllabus` page — detects enrolled program, shows all modules
- [x] Progress bar (completed / total modules)
- [x] Module cards (Not Started / In Progress / Completed states)
- [x] `/syllabus/[templateId]` — individual module classroom
- [x] `SyllabusViewer.tsx` — renders content + workbook form
- [x] `submitWorkbookAction` — saves answers to `workbooks` table
- [x] `getStudentProgramAction` — checks `program_enrollments` first, fallback to `applications`
- [x] Fixed "No Active Program" bug (enrollment lookup priority)

### ✅ Bug Fixes (All Errors Resolved)
- [x] Role mismatch — admin/student/faculty totally independent sessions
- [x] `RoleMismatchRedirect` — no logout on mismatch, just redirect to correct role's sign-in
- [x] `BookOpen` undefined import in CMSBuilder
- [x] Async params in Next.js 15 (`params: Promise<{id: string}>`)
- [x] Missing `key` props in SelectInput map
- [x] Cohort dropdown removed (was redundant, now Program Format selector handles it)
- [x] `User sync pending` — retry mechanism added to `/apply/page.tsx`
- [x] 400 error on application submit — proper error logging added

---

## 5. WHAT IS PENDING (Full List)

### 🔴 CRITICAL PENDING — Blocks Core Flow

**P1. Student Approval Gate (UX Bug)**
- After admin approves, student still gets "No Active Program" sometimes
- Root cause: `getStudentProgramAction` checks `user.role === 'user'` but role in DB might still be 'student' or mismatch
- Need to verify role string consistency ('user' vs 'student')

**P2. AI Trigger V2 (Workbook Completion)**
- After student submits a workbook → call Gemini → update `ventures` table scores
- Currently: `submitWorkbookAction` saves answers but does NOT trigger AI V2
- Must NOT be a cron — fires only when user submits workbook

**P3. Faculty Platform (Not Started)**
- No faculty dashboard exists
- No `/faculty` route or layout
- Faculty onboarding exists in apply form but faculty have nowhere to go after approval

### 🟡 HIGH PRIORITY PENDING

**P4. Announcements System**
- DB table `announcements` exists in schema
- No UI for Faculty to CREATE announcements
- No UI for Students to VIEW announcements in "Mentors" section
- No announcement rendering in student sidebar "Mentors" menu item

**P5. Venture Builder Interactive Tools**
- `/venture` page exists with `VentureBuilderClient.tsx` (13KB) — needs verification
- Lean Canvas — is it interactive? Saving to DB?
- Personas workspace — is it built?
- Validation Board — is it built?
- Need to audit `VentureBuilderClient.tsx` fully

**P6. AI Co-Founder Chat**
- `chat_messages` table exists in schema
- `ai.ts` actions file exists (3.9KB) — needs audit of what's implemented
- No visible chat UI in the student dashboard currently

**P7. Ideas & Scoring Dashboard Section**
- Score cards on dashboard are pulling from `ventures` table (validation_score, readiness_score)
- These need to be populated properly by AI V1 on approval
- Currently AI V1 fires but needs to verify it actually saves scores back to DB

### 🟢 LATER / PHASE 6-9

**P8. Pitch Module**
- Sidebar link exists but no page/functionality
- Students upload pitch deck at end of course
- Admin/Faculty can view submissions

**P9. Proof of Work / Portfolio**
- Aggregate all student's completed work into one view
- Public or semi-public profile

**P10. Knowledge Hub**
- Currently "Coming Soon" placeholder
- Resource library for students

**P11. Admin Analytics Dashboard**
- Full user activity tracking
- Faculty performance tracking
- Program completion rates

**P12. Faculty Workbook Publishing**
- Admin grants permission → Faculty can publish workbooks for their program
- Currently only Admin can create workbook templates

**P13. Student Performance View for Faculty**
- Faculty can see each enrolled student's progress
- View submitted workbooks, scores

---

## 6. DATABASE SCHEMA (Current State)

```sql
-- TABLES:
users (id, clerk_id, email, full_name, role, approval_status, created_at)
  role: 'user' | 'admin' | 'faculty' | 'moderator'
  approval_status: 'pending' | 'approved' | 'rejected'

programs (id, name, type, description, published, created_at)
  type: '5-day' | '10-week' | '12-week'

applications (id, user_id, program_id, status, first_name, last_name, cohort, country, city, segment, work_experience JSONB, idea_data JSONB, submitted_at, updated_at)

program_enrollments (id, user_id, program_id, role, created_at)
  UNIQUE(user_id, program_id)

ventures (id, user_id, name, description, lean_canvas JSONB, personas JSONB, gtm, business_model, readiness_score, validation_score, stage, created_at)

workbook_templates (id, program_id, created_by, title, day_number, syllabus_data JSONB, workbook_data JSONB, created_at)

workbooks (id, user_id, venture_id, template_id, day_number, activity_name, sections_data JSONB, status, created_at, updated_at)
  status: 'pending' | 'completed'

community_posts (id, user_id, title, content, post_type, likes, media_urls JSONB, created_at)

chat_messages (id, user_id, persona, role, content, created_at)

announcements (id, program_id, faculty_id, title, content, meet_link, scheduled_at, created_at)
```

**Missing DB columns to add later:**
- `users.linkedin_url` (collected in onboarding but not stored separately)
- `ventures.ai_analysis_version` (track V1 vs V2)
- `announcements.is_live` / `announcements.recording_url`
- `programs.duration_label` (e.g. "5 Days", "10 Weeks")
- `workbook_templates.is_published` (currently all templates visible once created)

---

## 7. FILE STRUCTURE (Current)

```
src/
  app/
    (app)/
      layout.tsx              -- Shared layout with Sidebar for all authenticated routes
      dashboard/page.tsx      -- Student dashboard main page
      admin/
        page.tsx              -- Admin main dashboard (approvals + programs list)
        AdminApprovalsClient.tsx
        programs/
          page.tsx            -- List all programs
          [id]/
            page.tsx          -- Program detail (timeline)
            builder/
              [templateId]/
                page.tsx      -- CMS Builder page
      syllabus/
        page.tsx              -- Student syllabus landing (list of modules)
        [templateId]/
          page.tsx            -- Individual module classroom + workbook
      venture/
        page.tsx              -- Venture Builder page
        VentureBuilderClient.tsx
    actions/
      admin.ts                -- getPendingUsersAction, approveUserAction, rejectUserAction
      ai.ts                   -- generateVentureContentAction (Gemini calls)
      programs.ts             -- createProgramAction, getPublishedProgramsAction, etc.
      syllabus.ts             -- getStudentProgramAction, getSyllabusModulesAction, submitWorkbookAction
      venture.ts              -- getVentureByUserIdAction
    api/
      applications/route.ts   -- POST handler for application submission
      admin/route.ts          -- Admin API routes
      webhooks/route.ts       -- Clerk webhook → sync user to Supabase
    apply/page.tsx            -- Public onboarding form (multi-step)
    sign-in/ sign-up/         -- Clerk auth pages
    page.tsx                  -- Landing page with role selector
    layout.tsx
    globals.css
  components/
    admin/
      CMSBuilder.tsx          -- JSONB workbook template editor
      ProgramDetailsClient.tsx -- Program timeline (day cards)
    auth/
      RoleMismatchRedirect.tsx
    dashboard/
      VentureScoreCard.tsx/jsx
      QuickActions.tsx/jsx
      SprintProgress.jsx
      BadgesDisplay.jsx
    layout/
      Sidebar.tsx             -- Main navigation sidebar
    onboarding/
      SectionA.tsx            -- Personal info + role + program selection
      SectionB.tsx            -- Work experience
      SectionC.tsx            -- Idea details
      FormField.tsx           -- Reusable input components
      ProgressBar.tsx
      ConfirmationScreen.tsx
    syllabus/
      SyllabusViewer.tsx      -- Module classroom viewer
      ActivityCard.jsx
      DayCard.jsx
      WorkbookCanvas.jsx
      syllabusData.jsx        -- Static data (120KB) from old codebase
      weeklyData.jsx          -- Static data (89KB) from old codebase
      pathwayData.jsx         -- Static data (61KB) from old codebase
    venture/
      WorkbookToVenturePanel.jsx
    rbac/ idea/ knowledge/ pitch/ profile/ mentor/ mentors/ validation/ community/
      -- Various components from old beta codebase, not yet wired up
  lib/
    db/supabase.ts            -- Supabase client with service role key
  middleware.ts               -- Clerk auth middleware + route protection
```

---

## 8. AI INTEGRATION (Gemini)

**Model:** gemini-2.5-flash (per user preference)

**AI Trigger V1 (On Admin Approval):**
- Called in `approveUserAction` → `generateVentureContentAction`
- Generates: 'canvas', 'personas', 'validation'
- Saves results to `ventures` table (lean_canvas, personas, etc.)
- Also sets readiness_score, validation_score

**AI Trigger V2 (On Workbook Submit — PENDING):**
- Should fire in `submitWorkbookAction` after saving workbook answers
- Re-runs analysis with updated workbook data
- Updates venture scores (V2 version)

**AI Co-Founder Chat (PENDING):**
- Persona-based chat (e.g. "Investor Sim", "Product Strategist")
- Uses `chat_messages` table for history
- Context: user's venture data + workbook answers

---

## 9. KNOWN BUGS / EDGE CASES

1. **Role string inconsistency:** `users.role` uses 'user' not 'student'. The `program_enrollments.role` uses 'student'. This can cause confusion in `getStudentProgramAction` which checks `user.role !== 'user'`.

2. **Webhook delay:** Clerk webhook to Supabase can take 10-20 seconds on ngrok. `/apply` now has a 5-retry mechanism with 3s delays.

3. **Application created without program_id:** If user submits while program dropdown is empty (published=false), program_id is null. The enrollment fix handles this but old test accounts may still be broken.

4. **Faculty has no home:** Faculty accounts can be approved but there's no `/faculty` route. They'll get redirected to dashboard which only shows student view.

---

## 10. NEXT PRIORITIES (In Order)

1. **IMMEDIATE:** Verify the full student flow end-to-end works (signup → approve → syllabus shows)
2. **Faculty Platform:** Create `/faculty` route with announcements creation
3. **Announcements on Student side:** Show faculty announcements in "Mentors" tab
4. **AI Trigger V2:** Wire up workbook submission → Gemini → score update
5. **Venture Builder Audit:** Check what's actually working in VentureBuilderClient.tsx
6. **AI Co-Founder Chat:** Build chat UI + wire to Gemini with venture context
7. **Pitch Module:** Upload + display pitch decks
8. **Admin Analytics:** Full performance dashboard

---

## 11. UI/DESIGN RULES (Non-negotiable)

- Must match `C:\Users\Harshith M\Downloads\beta-venture-school` EXACTLY
- Same fonts, colors, spacing, layout
- Same sidebar navigation items
- Same card styles, button styles
- For Admin/Faculty features not in beta codebase → follow same design language/palette

---

## 12. IMPORTANT CODE RULES

- TypeScript everywhere (`.ts`, `.tsx`)
- Server Actions for all data mutations (not client-side fetch where possible)
- `currentUser()` from Clerk + supabase lookup on every server action for auth
- Never expose Supabase service role key to client
- All sensitive operations server-side only
- Comments on every file
- No redundant code — DRY principle
- Async params must be awaited in Next.js 15 (`const { id } = await params`)
