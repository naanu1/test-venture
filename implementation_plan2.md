# VENTURE SCHOOL V2 — COMPLETE OVERHAUL PLAN

> **Goal:** Fix every issue, complete every feature, clean the codebase, and produce a production-grade MVP
> **Tracking ID:** `VS2-OVERHAUL-2026-05-29`

---

## DEFECT ANALYSIS (Current State Audit)

### 🔴 CRITICAL DEFECTS

| # | Defect | Root Cause | Impact |
|---|---|---|---|
| D1 | Onboarding is ONE form for all 3 roles — messy, confusing | All roles share `/apply` with conditional blocks | Users can select wrong role, no independent flows |
| D2 | "Returning User" sends admin to `/dashboard` which rejects them | Landing page doesn't check user's actual DB role before redirect | Broken flow for returning users |
| D3 | No faculty dashboard AT ALL | Never built — no `/faculty` route exists | Faculty approved but have nowhere to go |
| D4 | Admin can't see user progress/workbook submissions | No tracking UI in admin dashboard | Admin is blind to platform activity |
| D5 | After workbook submit, no AI V2 trigger | `submitWorkbookAction` saves but doesn't call Gemini | Scores never update after Day 1 |
| D6 | Role string inconsistency: `users.role='user'` vs `program_enrollments.role='student'` | Code uses both interchangeably | `getStudentProgramAction` breaks silently |

### 🟡 STRUCTURAL DEFECTS

| # | Defect | Details |
|---|---|---|
| S1 | No modular folder structure | Admin/User/Faculty code mixed together, no separation |
| S2 | Redundant `.jsx` files everywhere | 270KB+ of static data files (syllabusData, weeklyData, pathwayData) never used |
| S3 | Duplicate component files | `VentureScoreCard.tsx` AND `.jsx`, `QuickActions.tsx` AND `.jsx` |
| S4 | No comments on any file | Zero documentation in code |
| S5 | `components/` has 19 subfolders — many are empty or dead code from beta | rbac, idea, knowledge, pitch, profile, mentor, mentors, region, community |
| S6 | Sidebar shows same nav for all roles | Faculty sees student nav items |
| S7 | No TopBar component exists (imported but may be missing) | `layout.tsx` imports `TopBar` |
| S8 | UI is plain/generic — doesn't match beta codebase styling | Missing gradients, animations, proper color palette |

### 🟢 WORKING FEATURES (DO NOT BREAK)

| Feature | Files | Status |
|---|---|---|
| Clerk auth + webhook sync | `middleware.ts`, `api/webhooks/route.ts` | ✅ Working |
| Landing page role selector | `app/page.tsx` | ✅ Working (needs redirect fix) |
| Admin approvals | `admin/page.tsx`, `AdminApprovalsClient.tsx`, `actions/admin.ts` | ✅ Working |
| Program creation + publish | `admin/programs/`, `actions/programs.ts` | ✅ Working |
| CMS Builder (workbook templates) | `CMSBuilder.tsx`, `ProgramDetailsClient.tsx` | ✅ Working |
| Student syllabus view | `syllabus/page.tsx`, `syllabus/[templateId]/page.tsx` | ✅ Working |
| Workbook submission | `SyllabusViewer.tsx`, `actions/syllabus.ts` | ✅ Working |
| Venture Builder (Canvas/Personas/GTM/Validation) | `VentureBuilderClient.tsx` | ✅ Working |
| AI generation (V1) | `actions/ai.ts` | ✅ Working |

---

## PHASE 0: CODEBASE CLEANUP & RESTRUCTURE
> **Priority:** FIRST — before any feature work
> **Goal:** Clean folder structure, remove dead code, add comments

### Target Folder Structure
```
src/
  app/
    (app)/
      layout.tsx                    -- Shared layout (Sidebar + TopBar + auth gate)
      admin/                        -- ADMIN MODULE
        page.tsx                    -- Admin home: Approvals + Stats
        programs/                   -- Program management
          page.tsx
          [id]/page.tsx
          [id]/builder/[templateId]/page.tsx
        users/page.tsx              -- [NEW] User management + tracking
        analytics/page.tsx          -- [NEW] Analytics dashboard
      user/                         -- USER (FOUNDER) MODULE  
        dashboard/page.tsx          -- User home dashboard
        syllabus/page.tsx           -- Syllabus landing
        syllabus/[templateId]/page.tsx
        venture/page.tsx            -- Venture builder
        ai-cofounder/page.tsx       -- [NEW] AI chat
        ideas/page.tsx              -- [NEW] Ideas & scoring
        mentors/page.tsx            -- [NEW] View announcements
        pitch/page.tsx              -- [NEW] Pitch module
      faculty/                      -- FACULTY MODULE
        dashboard/page.tsx          -- [NEW] Faculty home
        announcements/page.tsx      -- [NEW] Create/manage announcements
        students/page.tsx           -- [NEW] Monitor student performance
    actions/
      admin.ts                      -- Admin server actions
      user.ts                       -- [NEW] User-specific actions
      faculty.ts                    -- [NEW] Faculty-specific actions
      ai.ts                         -- AI generation actions
      programs.ts                   -- Program CRUD
      syllabus.ts                   -- Syllabus data access
      venture.ts                    -- Venture CRUD
    api/
      applications/route.ts
      webhooks/route.ts
    apply/
      page.tsx                      -- Smart router: detects role → shows correct onboarding
    page.tsx                        -- Landing page
  components/
    shared/                         -- Reusable across ALL roles
      FormField.tsx                 -- Input components
      ScoreCard.tsx                 -- Score display card
      ProgressBar.tsx
      EmptyState.tsx                -- [NEW] Reusable empty state
    layout/
      Sidebar.tsx                   -- Role-aware sidebar
      TopBar.tsx                    -- Top navigation bar
    admin/
      CMSBuilder.tsx
      ProgramDetailsClient.tsx
      ApprovalsTable.tsx            -- [RENAME from AdminApprovalsClient]
      UserTracker.tsx               -- [NEW] User progress tracker
    user/
      SyllabusViewer.tsx            -- [MOVE from components/syllabus/]
      VentureBuilderClient.tsx      -- [MOVE from app/venture/]
      AIChatClient.tsx              -- [NEW] AI co-founder chat UI
    faculty/
      AnnouncementForm.tsx          -- [NEW] Create announcement
      StudentTable.tsx              -- [NEW] Student performance table
    onboarding/
      AdminOnboarding.tsx           -- [NEW] Simple admin signup
      UserOnboarding.tsx            -- [NEW] Multi-step user onboarding
      FacultyOnboarding.tsx         -- [NEW] Faculty-specific onboarding
  lib/
    db/supabase.ts
    utils.ts                        -- [NEW] Shared utilities
```

### Files to DELETE (Dead Code)
```
components/syllabus/syllabusData.jsx      -- 89KB static data, never used by dynamic system
components/syllabus/weeklyData.jsx        -- 120KB static data, never used
components/syllabus/pathwayData.jsx       -- 61KB static data, never used
components/syllabus/ActivityCard.jsx      -- Old beta component, replaced by SyllabusViewer
components/syllabus/DayCard.jsx           -- Old beta component, replaced
components/syllabus/WorkbookCanvas.jsx    -- Old beta component, replaced
components/dashboard/VentureScoreCard.jsx -- Duplicate of .tsx version
components/dashboard/QuickActions.jsx     -- Duplicate of .tsx version
components/dashboard/BadgesDisplay.jsx    -- Not used anywhere
components/dashboard/SprintProgress.jsx   -- Not used anywhere
components/venture/WorkbookToVenturePanel.jsx -- Not wired up
components/GuidedTour.jsx                 -- Beta leftover, not used
components/ProtectedRoute.jsx             -- Beta leftover (Clerk handles this)
components/UserNotRegisteredError.jsx     -- Not used
components/rbac/                          -- Empty/unused folder
components/idea/                          -- Empty/unused folder
components/knowledge/                     -- Empty/unused folder
components/pitch/                         -- Empty/unused folder
components/profile/                       -- Empty/unused folder
components/mentor/                        -- Empty/unused folder  
components/mentors/                       -- Empty/unused folder
components/region/                        -- Empty/unused folder
components/community/                     -- Empty/unused folder
components/validation/                    -- Empty/unused folder
components/landing/                       -- Beta leftover
```

> **⚠️ Rule: Files that ARE working (listed in green table above) will be MOVED, not deleted.**

---

## PHASE 1: INDEPENDENT ONBOARDING PER ROLE
> **Priority:** 🔴 CRITICAL — this is the #1 user complaint

### Current Problem
- Single `/apply` page with `SectionA + SectionB + SectionC` for ALL roles
- Role selection buried inside SectionA form
- Admin gets forced through student onboarding fields
- No independent flow per role

### Solution

#### Landing Page (`app/page.tsx`) — FIX
- Step 1: User selects role (Student / Faculty / Admin) — **KEEP AS-IS**
- Step 2: "New Application" or "Returning User"
  - **Returning User FIX:** Instead of blindly sending to `/dashboard` or `/admin`, make a server-side check:
    1. If signed in → fetch `users.role` from DB
    2. If role matches selected role → send to correct dashboard (`/admin`, `/user/dashboard`, `/faculty/dashboard`)
    3. If role DOESN'T match → show toast: "You don't have a {selectedRole} account. Please create one."
    4. If NOT signed in → send to `/sign-in` with correct redirect
  - **New Application:** Route to `/apply?role={selectedRole}`

#### `/apply` Page — SPLIT INTO 3 FLOWS

**Admin Onboarding (`role=admin`):**
- NO multi-step form. Just Clerk signup/signin
- After Clerk auth → auto-create user in DB with `role='admin'`, `approval_status='approved'`
- Redirect to `/admin`
- Fields: just first_name, last_name, email (from Clerk)

**User (Founder) Onboarding (`role=student`):**
- Step 1: Personal info (name, email, country, city, linkedin)
- Step 2: Program selection (from published programs) + applicant type (founder/corporate)
- Step 3: Work experience + idea details
- On submit → create application → set `approval_status='pending'` → show confirmation
- Force onboarding completion: store `onboarding_completed=false` in localStorage, check on every app layout load

**Faculty Onboarding (`role=faculty`):**
- Step 1: Personal info (name, email, country, city, linkedin)  
- Step 2: Teaching details (expertise, programs they can teach, experience)
- On submit → create application → set `approval_status='pending'` → show confirmation

---

## PHASE 2: ADMIN MODULE (Complete)
> **Priority:** 🔴 — Admin is the backbone

### [MODIFY] Admin Dashboard (`admin/page.tsx`)
- **Tab 1: Approvals** — Pending users & faculty queue (WORKING, keep)
- **Tab 2: All Users** — [NEW] List of all approved users with:
  - Name, email, role, program enrolled, approval date
  - Workbook completion count / total
  - Last active date
  - Click to see detailed progress
- **Tab 3: All Faculty** — [NEW] List of approved faculty
- **Tab 4: Analytics** — [NEW]
  - Total users, faculty, programs
  - Completion rates per program
  - Active vs inactive users

### [KEEP] Program Builder (`admin/programs/`)
- Already working — no changes needed
- CMSBuilder, ProgramDetailsClient, publish/unpublish — all good

### [NEW] User Tracking Page (`admin/users/page.tsx`)
- Table of all users grouped by program
- Each row: user name, email, program, workbooks completed/total, validation score, readiness score
- Click user → modal with full details (application data, workbook answers, venture data)

### Server Actions (`actions/admin.ts`) — ADD
- `getAllUsersAction()` — fetch all users with their progress data
- `getUserDetailAction(userId)` — full user detail with application + workbooks + venture
- `getAnalyticsAction()` — aggregate stats

---

## PHASE 3: USER (FOUNDER) MODULE (Complete)
> **Priority:** 🔴 — Core user experience

### [MODIFY] User Dashboard (`user/dashboard/page.tsx`)
- Welcome message with user name
- Score cards: Validation Score, Readiness Score, Deliverables completed
- Current program info card
- Quick actions: Continue Syllabus, Open Venture Builder, Chat with AI
- Idea profile from application

### [KEEP] Syllabus (`user/syllabus/`)
- Already working — just MOVE files from `(app)/syllabus/` to `(app)/user/syllabus/`
- Update all internal links

### [KEEP] Venture Builder (`user/venture/`)
- Already working — MOVE from `(app)/venture/` to `(app)/user/venture/`
- VentureBuilderClient with Canvas, Personas, Business Model, GTM, Validation tabs — all working

### [NEW] AI Co-Founder (`user/ai-cofounder/page.tsx`)
- Chat interface with Gemini
- Context: user's venture data + workbook answers
- Personas: "Product Strategist", "Investor Sim", "Marketing Expert"
- Uses `chat_messages` table (already exists in DB)
- Server action: `sendAIMessageAction(persona, message)`

### [NEW] Ideas & Scoring (`user/ideas/page.tsx`)
- Display all AI-generated analysis:
  - Validation score (circular gauge)
  - Readiness score (circular gauge)
  - Competitors list
  - Risks list
  - Analysis text
- Version history: V1 (initial) vs V2 (after workbook)
- Data source: `ventures` table

### [NEW] Mentors Page (`user/mentors/page.tsx`)
- List announcements from faculty for user's enrolled program
- Each card: title, faculty name, date/time, description, Zoom link button
- Filter: upcoming vs past sessions
- Server action: `getAnnouncementsAction(programId)`

### [NEW] Pitch Module (`user/pitch/page.tsx`)
- Upload pitch deck (PDF/PPTX)
- Record pitch video (or paste YouTube link)
- AI review of pitch deck content
- Status: draft → submitted → reviewed

### Wire AI Trigger V2
- In `submitWorkbookAction` → after saving workbook → call `generateVentureContentAction` with type='validation'
- This updates scores in `ventures` table
- Dashboard auto-refreshes with new scores

---

## PHASE 4: FACULTY MODULE (New)
> **Priority:** 🟡 — Faculty is currently completely broken

### [NEW] Faculty Dashboard (`faculty/dashboard/page.tsx`)
- Welcome message
- Stats: total students in their programs, pending announcements, upcoming sessions
- Recent student submissions for review
- Quick actions: Create Announcement, View Students

### [NEW] Announcements (`faculty/announcements/page.tsx`)
- Form: title, description, program (dropdown), date/time, Zoom/Meet link
- List of existing announcements with edit/delete
- Server actions:
  - `createAnnouncementAction(data)`
  - `getMyAnnouncementsAction()`
  - `deleteAnnouncementAction(id)`

### [NEW] Student Monitor (`faculty/students/page.tsx`)
- Table of students enrolled in faculty's assigned programs
- Columns: name, email, program, workbooks completed, score, last active
- Click row → see submitted workbook answers
- Server action: `getStudentsForFacultyAction()`

---

## PHASE 5: SIDEBAR & LAYOUT FIX
> **Priority:** 🔴 — Currently shows wrong nav for wrong roles

### Sidebar (`components/layout/Sidebar.tsx`) — REWRITE

**Admin Sidebar:**
- Dashboard (`/admin`)
- Program Builder (`/admin/programs`)
- User Management (`/admin/users`)
- Analytics (`/admin/analytics`)

**User (Founder) Sidebar:**
- Dashboard (`/user/dashboard`)
- Syllabus (collapsible)
  - My Syllabus (`/user/syllabus`)
  - Venture Builder (`/user/venture`)
  - Pitch Module (`/user/pitch`)
  - Proof of Work (`/user/portfolio`)
- AI Co-Founder (`/user/ai-cofounder`)
- Ideas & Scoring (`/user/ideas`)
- Mentors (`/user/mentors`)
- Knowledge Hub (`/user/knowledge-hub`)

**Faculty Sidebar:**
- Dashboard (`/faculty/dashboard`)
- Announcements (`/faculty/announcements`)
- Student Performance (`/faculty/students`)
- Programs (`/faculty/programs`) — view only

### App Layout (`(app)/layout.tsx`) — FIX
- Pass `user.role` to Sidebar correctly
- Route protection: 
  - If role=admin and path starts with `/user/` → redirect to `/admin`
  - If role=user and path starts with `/admin/` → redirect to `/user/dashboard`
  - If role=faculty and path starts with `/admin/` → redirect to `/faculty/dashboard`

---

## PHASE 6: UI POLISH
> **Priority:** 🟡 — Make it look premium, match beta codebase

### Color Palette (from beta codebase)
- Primary: `#1a1a2e` (dark navy) for sidebar/headers
- Accent: `#6C63FF` (purple) for buttons/highlights  
- Success: `#10B981` (green)
- Warning: `#F59E0B` (amber)
- Background: `#F8FAFC` (light gray)
- Cards: `#FFFFFF` with subtle shadows

### Typography
- Font family: Inter (Google Fonts) — already in beta
- Headings: bold, tight tracking
- Body: medium weight, relaxed leading

### Micro-animations
- Card hover: subtle lift + shadow
- Button click: scale down slightly
- Page transitions: fade in
- Score gauges: animated fill on load
- Sidebar collapse: smooth width transition (already exists)

### Specific UI Fixes
- Dashboard cards: add gradient borders, subtle shadows
- Score cards: circular gauge with animated fill (not just number)
- Syllabus module cards: better visual hierarchy
- Workbook form: polished inputs with focus states
- Admin tables: zebra striping, hover states, action buttons

---

## PHASE 7: SECURITY & ROBUSTNESS
> **Priority:** 🟡 — Before production deploy

### Server-Side Security
- [x] All data mutations via Server Actions (already done)
- [x] Clerk `currentUser()` on every action (already done)
- [x] Supabase Service Role Key never exposed to client (already done)
- [ ] Add rate limiting to API routes
- [ ] Validate all user inputs with Zod on server side
- [ ] Add CSRF protection headers
- [ ] Sanitize all user-generated content before rendering

### Error Handling
- [ ] Every server action: try/catch with proper error messages
- [ ] Client components: error boundaries
- [ ] API routes: consistent error response format
- [ ] Loading states for every async operation
- [ ] Toast notifications instead of `alert()` calls

### Performance
- [ ] Lazy load heavy components (VentureBuilder, CMSBuilder)
- [ ] Image optimization via Next.js Image component
- [ ] Database indexes on frequently queried columns
- [ ] Connection pooling for Supabase

---

## PHASE 8: DATABASE FIXES
> **Priority:** Run BEFORE any code changes

### SQL Migration Script
```sql
-- Fix role constraint: allow 'student' alongside 'user'
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
ALTER TABLE users ADD CONSTRAINT users_role_check 
  CHECK (role IN ('user', 'admin', 'faculty', 'moderator'));

-- Add missing columns for tracking
ALTER TABLE programs DROP CONSTRAINT IF EXISTS programs_type_check;
ALTER TABLE programs ADD CONSTRAINT programs_type_check 
  CHECK (type IN ('5-day', '10-week', '12-week', 'custom'));

-- Add onboarding_completed flag to users
ALTER TABLE users ADD COLUMN IF NOT EXISTS onboarding_completed BOOLEAN DEFAULT false;

-- Add is_published to workbook_templates
ALTER TABLE workbook_templates ADD COLUMN IF NOT EXISTS is_published BOOLEAN DEFAULT false;

-- Add last_active to users for tracking
ALTER TABLE users ADD COLUMN IF NOT EXISTS last_active TIMESTAMP WITH TIME ZONE;

-- Ensure announcements has is_active flag
ALTER TABLE announcements ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;
```

---

## EXECUTION ORDER

```
Phase 0 (Cleanup)           → 1-2 hours
Phase 8 (DB fixes)          → 15 mins (run SQL)
Phase 1 (Onboarding)        → 2-3 hours
Phase 5 (Sidebar/Layout)    → 1-2 hours  
Phase 2 (Admin complete)    → 2-3 hours
Phase 3 (User complete)     → 3-4 hours
Phase 4 (Faculty)           → 2-3 hours
Phase 6 (UI polish)         → 2-3 hours
Phase 7 (Security)          → 1-2 hours
```

**Total estimated: ~16-22 hours of focused work**

---

## VERIFICATION PLAN

### After Each Phase:
1. Run `npm run dev` — no build errors
2. Test the specific feature end-to-end
3. Check browser console for React warnings
4. Verify no broken imports

### End-to-End Test Flows:
1. **Admin flow:** Landing → Select Admin → Create Account → Admin Dashboard → Create Program → Publish → Create Workbook → Approve User → View User Progress
2. **User flow:** Landing → Select Student → Create Account → Onboarding (3 steps) → Wait for Approval → Dashboard → Syllabus → Complete Workbook → AI V2 triggers → Venture Builder → AI Chat → Pitch Upload
3. **Faculty flow:** Landing → Select Faculty → Create Account → Onboarding → Wait for Approval → Faculty Dashboard → Create Announcement → Monitor Students
4. **Cross-role:** Verify Admin sees user's workbook submissions, Faculty sees student progress, User sees faculty announcements
