# VENTURE SCHOOL V2 — COMPLETE CODEBASE MEMORY
> Last updated: 2026-06-03. Written after full file-by-file deep read of every source file.
> This is the SINGLE SOURCE OF TRUTH. Read this before touching any code.
> ALL corrections from deep read are applied here — don't trust older versions.

---

## 1. DOMAIN KNOWLEDGE — WHAT IS BEING BUILT

### The Business: AI-Powered Startup Accelerator Platform

Venture School is a **digital, AI-powered accelerator** that replaces human coaches with AI to guide startup founders through the process of validating, building, and pitching their startup ideas.

**Real-World Analogy**: Y Combinator or Techstars, but digital and AI-driven.

---

### Two Business Models (Two User Flows)

#### Flow 1: B2C — "5-Day Sprint" (Open to Anyone)
- Anyone on the internet can sign up for free
- No human review needed — AI handles everything
- User gets onboarded and enters a short 5-day intensive sprint
- AI guides them through validating and building their startup concept
- **Currently**: The `5-day` program type in the DB represents this

#### Flow 2: B2B — "10-Week Accelerator" (Paid Client Programs)
- A paying institution (e.g. Middlesex University via GTS) pays Venture School
- Their students/employees apply through a formal 3-step application
- A human Admin reviews and approves each applicant
- Students are blocked until admin approves — this is the **GATEKEEPER** model
- Students then follow a structured 10-week curriculum
- **Currently**: The `10-week` and `12-week` program types represent this

---

### The Complete User Journey (B2B Flow)

```
1. USER APPLIES → Fills 3-step application form
   - Step 1: Personal info (name, email, country, city, linkedin)
   - Step 2: Program selection + applicant type (founder/corporate)
   - Step 3: Work experience + startup idea (startup_name, problem_statement, etc.)

2. ADMIN APPROVES → Admin reads application, clicks Approve
   - AI V1 fires immediately: generates Lean Canvas + Customer Personas + Validation Scores
   - Student gets emailed and can now log in

3. STUDENT GRINDS → Daily login over 10 weeks
   - Reads the Syllabus (video + text + resources per module)
   - Fills in daily Workbook (text box questions = proof of work)
   - Submits workbook → status becomes 'pending'

4. FACULTY/ADMIN REVIEWS WORKBOOKS → Clicks "Mark Reviewed"
   - AI V2 fires: re-validates the startup using all completed workbook answers
   - Scores update on student's dashboard

5. STUDENT BUILDS VENTURE → Uses Venture Builder
   - Lean Canvas (9-field business plan)
   - Customer Personas (AI-generated from application + workbooks)
   - Business Model (AI-generated markdown)
   - Go-to-Market Strategy (AI-generated markdown)
   - Validation Scores (AI-generated, updated every workbook review)

6. SUPPORT SYSTEMS
   - AI Co-Founder chat: 4 AI personas for advice (investor, product, marketing, mentor)
   - Mentors page: shows faculty announcements (live sessions, meet links)
   - Ideas & Scoring: full AI analysis view (canvas, personas, strengths, risks, competitors, history)
   - Community: DB table exists, NO UI yet (planned feature)

7. FINAL PITCH → End of program
   - Student uploads pitch video URL (YouTube/Loom) + deck URL
   - Writes pitch summary
   - Submits for faculty/admin review
   - Pitch status: draft → submitted → reviewed
```

---

### Who the Roles Are

| Role | Who | Access |
|---|---|---|
| `admin` | Venture School staff | Full platform management |
| `faculty` | Instructors/Mentors from partner institutions | Their program's students + announcements |
| `user` | Student/Founder applicants | Their own learning journey |

---

## 2. TECH STACK (verified from package.json)

| Layer | Technology | Version |
|---|---|---|
| Framework | Next.js App Router + Turbopack | 16.2.6 |
| Language | TypeScript strict mode | 6.0.3 |
| UI Library | React | 19.2.4 |
| Auth | Clerk | @clerk/nextjs ^7.4.1 |
| Database | Supabase (PostgreSQL, service role key) | @supabase/supabase-js ^2.106.2 |
| AI | Google Gemini 2.5 Flash | @ai-sdk/google ^3.0.79 + ai ^6.0.191 |
| Styling | Tailwind CSS | ^4 |
| Icons | Lucide React | ^1.16.0 |
| Toast | react-hot-toast | ^2.6.0 |
| Markdown | react-markdown | ^10.1.0 |
| Animation | framer-motion | ^12.40.0 (installed but minimal use) |
| Validation | zod | ^4.4.3 (used for AI output schemas only) |
| Radix UI | @radix-ui/react-progress, tabs, slot | Various |
| Windows DNS fix | node-fetch | ^3.3.2 |
| Dev | cross-env | ^10.1.0 |

**Dev command**: `cross-env NODE_OPTIONS=--dns-result-order=ipv4first next dev`
(The IPv4 flag is REQUIRED on Windows or Supabase connections fail via IPv6)

---

## 3. ARCHITECTURE: MODULE PATTERN

### The Golden Rule
- `src/app/` = **THIN ROUTING SHELL ONLY** (5-30 lines per page, no business logic)
- `src/modules/` = **ALL BUSINESS LOGIC + UI** (Server Actions + Client Components)
- `src/lib/` = **SHARED INFRASTRUCTURE** (DB, layout, UI primitives)

### Import Rules
- Pages import from `@/modules/*/actions` and `@/modules/*/components/*`
- Client components import from `@/modules/*/actions` (Server Actions)
- Server Actions import from `@/lib/db/supabase` and `@/modules/ai/actions`
- NEVER import from `@/app/actions/` in new code (those are legacy re-export bridges)

---

## 4. COMPLETE DIRECTORY STRUCTURE (verified, every file)

```
src/
├── app/                          ← THIN ROUTING SHELL
│   ├── (app)/                    ← Protected route group (auth-gated)
│   │   ├── layout.tsx            ← Auth gate + role gate + Sidebar + TopBar
│   │   ├── admin/
│   │   │   ├── page.tsx          ← Admin dashboard (uses AdminDashboardClient)
│   │   │   ├── analytics/page.tsx ← STUB: "Coming Soon" placeholder
│   │   │   ├── programs/
│   │   │   │   ├── page.tsx      ← Program list (uses ProgramList)
│   │   │   │   └── [id]/
│   │   │   │       ├── page.tsx  ← Program detail (uses ProgramDetailsClient)
│   │   │   │       └── builder/[templateId]/page.tsx ← CMS builder (uses CMSBuilder)
│   │   │   └── users/page.tsx    ← User tracking (large: getAllUsersAction + inline UI)
│   │   ├── faculty/
│   │   │   ├── dashboard/page.tsx ← Faculty home (program list + stats)
│   │   │   ├── announcements/page.tsx ← Announcements (uses AnnouncementsClient)
│   │   │   └── students/page.tsx ← Student performance (uses StudentsClient)
│   │   └── user/
│   │       ├── dashboard/page.tsx ← Student home (scores, quick actions, idea profile)
│   │       ├── syllabus/
│   │       │   ├── page.tsx      ← Syllabus list with progress bar
│   │       │   └── [templateId]/page.tsx ← Module viewer (uses SyllabusViewer)
│   │       ├── venture/page.tsx  ← Venture builder (uses VentureBuilderClient)
│   │       ├── ai-cofounder/page.tsx ← AI chat (fully client-side, 4 personas)
│   │       ├── ideas/page.tsx    ← Full AI analysis view (Server Component)
│   │       ├── mentors/page.tsx  ← Shows announcements for student's program
│   │       ├── pitch/page.tsx    ← Pitch submission (video + deck + summary)
│   │       ├── portfolio/page.tsx ← STUB: "Coming Soon"
│   │       └── knowledge-hub/page.tsx ← STUB: "Coming Soon"
│   │
│   ├── actions/                  ← LEGACY RE-EXPORT BRIDGES (do not add new files here)
│   │   ├── admin.ts              ← re-exports @/modules/admin/actions
│   │   ├── ai.ts                 ← re-exports @/modules/ai/actions
│   │   ├── faculty.ts            ← re-exports @/modules/faculty/actions
│   │   ├── programs.ts           ← re-exports @/modules/programs/actions
│   │   ├── syllabus.ts           ← re-exports @/modules/user/actions/syllabus
│   │   └── venture.ts            ← re-exports @/modules/user/actions/venture
│   │
│   ├── admin-setup/page.tsx      ← Admin first-time setup (calls /api/auth/admin-setup-api)
│   ├── apply/page.tsx            ← Onboarding router (?role=student or faculty)
│   ├── sign-in/[[...sign-in]]/page.tsx ← Clerk built-in
│   ├── sign-up/[[...sign-up]]/page.tsx ← Clerk built-in
│   ├── layout.tsx                ← Root HTML + ClerkProvider
│   ├── page.tsx                  ← Landing page (role selector: student/faculty/admin)
│   ├── globals.css               ← Tailwind global styles
│   └── api/
│       ├── webhooks/clerk/route.ts ← Clerk→Supabase user sync (Svix verified)
│       ├── auth/
│       │   ├── role/route.ts        ← GET: returns user role from DB
│       │   ├── role-redirect/route.ts ← GET: redirect by role to dashboard
│       │   └── admin-setup-api/route.ts ← POST: set role=admin in DB
│       ├── applications/route.ts    ← POST: submit student/faculty application
│       ├── admin/applications/route.ts ← Admin: list applications
│       ├── admin/applications/[id]/route.ts ← Admin: single application
│       └── user/venture/route.ts    ← GET: get current user's venture
│
├── modules/                      ← CANONICAL BUSINESS LOGIC
│   ├── admin/
│   │   ├── actions.ts            ← All admin Server Actions (10 functions)
│   │   ├── types.ts              ← Admin TypeScript interfaces
│   │   ├── README.md
│   │   └── components/
│   │       ├── AdminDashboardClient.tsx ← 4-tab admin UI (Approvals/Students/Faculty/Workbooks)
│   │       ├── CMSBuilder.tsx    ← Workbook template editor (syllabus + questions)
│   │       ├── ProgramDetailsClient.tsx ← Program detail view
│   │       └── ProgramList.tsx   ← Program list with create/publish
│   │
│   ├── user/
│   │   ├── actions/
│   │   │   ├── venture.ts        ← Venture CRUD (updateVenture, createBlank, getStudent)
│   │   │   └── syllabus.ts       ← Syllabus/workbook actions (6 functions)
│   │   ├── types.ts
│   │   ├── README.md
│   │   └── components/
│   │       ├── VentureBuilderClient.tsx ← 5-tab venture builder (canvas/biz_model/personas/gtm/validation)
│   │       └── SyllabusViewer.tsx ← Module viewer + workbook submission form
│   │
│   ├── faculty/
│   │   ├── actions.ts            ← Faculty Server Actions (8 functions)
│   │   ├── types.ts
│   │   ├── README.md
│   │   └── components/
│   │       ├── AnnouncementsClient.tsx ← Announcement CRUD UI
│   │       └── StudentsClient.tsx ← Student progress view for faculty
│   │
│   ├── ai/
│   │   ├── actions.ts            ← 3 AI Server Actions
│   │   ├── prompts.ts            ← All AI prompts + buildVentureContext()
│   │   ├── schemas.ts            ← Zod schemas for AI output
│   │   └── README.md
│   │
│   ├── auth/
│   │   ├── helpers.ts            ← getAuthenticatedUser, requireRole, requireAuth
│   │   └── README.md
│   │
│   ├── onboarding/
│   │   ├── actions.ts            ← submitApplicationAction, getPublishedProgramsAction
│   │   ├── README.md
│   │   └── components/
│   │       ├── UserOnboarding.tsx   ← 3-step student form (submits via fetch /api/applications)
│   │       ├── FacultyOnboarding.tsx ← 2-step faculty form
│   │       ├── ConfirmationScreen.tsx ← Post-submit confirmation (also inline in UserOnboarding)
│   │       ├── ProgressBar.tsx   ← Step progress indicator
│   │       └── FormField.tsx     ← DUPLICATE of lib/ui/FormField.tsx — do not use, use lib/ui version
│   │
│   └── programs/
│       ├── actions.ts            ← Program + template CRUD (8 functions)
│       └── types.ts
│
└── lib/                          ← SHARED INFRASTRUCTURE
    ├── db/supabase.ts            ← Supabase service role client (node-fetch override)
    ├── layout/
    │   ├── Sidebar.tsx           ← Role-aware collapsible sidebar (collapsed/expanded, 240px/64px)
    │   └── TopBar.tsx            ← Breadcrumb + bell + Clerk UserButton
    ├── ui/
    │   ├── FormField.tsx         ← FormField, TextInput, TextAreaInput, SelectInput, RadioCard, ScaleSelector, SectionTitle, NavButtons, ProgressBar
    │   └── progress.jsx          ← Simple progress bar primitive
    ├── utils.ts                  ← Minimal (cn() helper)
    └── README.md
```

Also exists: `src/middleware.ts` — Clerk middleware protecting all non-public routes.

---

## 5. DATABASE SCHEMA (complete, verified)

### Public Routes (not protected by Clerk middleware)
```
'/', '/sign-in(.*)', '/sign-up(.*)', '/api/webhooks(.*)', 
'/apply(.*)', '/api/auth/role-redirect(.*)', '/admin-setup(.*)', '/api/auth/admin-setup-api(.*)'
```

### `users` table
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| clerk_id | TEXT UNIQUE | |
| email | TEXT UNIQUE | |
| full_name | TEXT | |
| role | TEXT | CHECK: 'user' / 'admin' / 'faculty' / 'moderator' |
| approval_status | TEXT | CHECK: 'pending' / 'approved' / 'rejected' |
| onboarding_completed | BOOLEAN | Set to true by /api/applications on submit |
| last_active | TIMESTAMPTZ | |
| created_at | TIMESTAMPTZ | |

### `programs` table
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| name | TEXT | |
| type | TEXT | CHECK: '5-day' / '10-week' / '12-week' (DB schema) — 'custom' may be added later |
| description | TEXT | |
| published | BOOLEAN | Only published programs shown in onboarding dropdown |
| created_at | TIMESTAMPTZ | |

### `program_enrollments` table
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| user_id | UUID FK → users | |
| program_id | UUID FK → programs | |
| role | TEXT | CHECK: 'student' / 'faculty' |
| can_create_workbooks | BOOLEAN | Faculty permission |
| can_review_workbooks | BOOLEAN | Faculty permission (triggers AI V2) |
| created_at | TIMESTAMPTZ | |
| UNIQUE | (user_id, program_id) | |

### `applications` table
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| user_id | UUID FK → users | |
| program_id | UUID FK → programs | |
| first_name | TEXT | |
| last_name | TEXT | |
| country | TEXT | |
| city | TEXT | |
| segment | TEXT | 'founder' / 'corporate' |
| idea_data | JSONB | {startup_name, one_liner, problem_statement, target_customer, idea_stage, biggest_challenge, motivation_score} |
| work_experience | JSONB | {company_name, current_role, years_experience, industry, background_tags} — for faculty also: {expertise, bio, zoom_link} |
| status | TEXT | 'new' / 'reviewed' / 'accepted' / 'rejected' |
| submitted_at | TIMESTAMPTZ | |
| updated_at | TIMESTAMPTZ | |

### `ventures` table
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| user_id | UUID FK → users | |
| name | TEXT | Startup name |
| description | TEXT | One-liner |
| stage | TEXT | 'idea' / 'mvp' / 'launched' / 'growing' |
| lean_canvas | JSONB | {problem, solution, unique_value, unfair_advantage, customer_segments, key_metrics, channels, cost_structure, revenue_streams, validation_analysis} |
| personas | JSONB | Array: [{name, age, occupation, pain_points, goals, behavior, quote}] |
| business_model | TEXT | Free-text markdown (AI generated) |
| gtm | TEXT | Free-text markdown (AI generated) |
| validation_score | INTEGER | 0-100 |
| readiness_score | INTEGER | 0-100 |
| ai_version | INTEGER | 0=none, 1=V1 after approval, 2+=after each workbook review |
| ai_analysis_history | JSONB | Array: [{version, timestamp, trigger, validation_score, readiness_score}] |
| pitch_video_url | TEXT | YouTube or Loom URL |
| pitch_deck_url | TEXT | Google Slides or Canva URL |
| pitch_summary | TEXT | Written pitch summary |
| pitch_status | TEXT | 'draft' / 'submitted' / 'reviewed' |
| created_at | TIMESTAMPTZ | |

### `workbook_templates` table (Admin CMS)
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| program_id | UUID FK → programs | |
| created_by | UUID FK → users | Admin user ID |
| title | TEXT | Module title |
| day_number | INTEGER | Order in program (1, 2, 3...) |
| syllabus_data | JSONB | **ACTUAL FORMAT**: `{text, videoUrl, resources: [{id, title, url}]}` |
| workbook_data | JSONB[] | **ACTUAL FORMAT**: `[{id, type, question, options?}]` where type: 'text'/'multiple_choice'/'textarea' |
| created_at | TIMESTAMPTZ | |

### `workbooks` table (Student submissions)
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| user_id | UUID FK → users | |
| template_id | UUID FK → workbook_templates | |
| venture_id | UUID FK → ventures | |
| day_number | INTEGER | Denormalized from template |
| activity_name | TEXT | Template title |
| sections_data | JSONB | Array: [{question_id, question, type, answer}] |
| status | TEXT | CHECK: 'pending' / 'completed' |
| created_at | TIMESTAMPTZ | |
| updated_at | TIMESTAMPTZ | |

### `announcements` table
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| faculty_id | UUID FK → users | |
| program_id | UUID FK → programs | |
| title | TEXT | |
| content | TEXT | (NOT description — stored as content in DB) |
| meet_link | TEXT | Optional Zoom/Meet URL |
| scheduled_at | TIMESTAMPTZ | (NOT session_date — stored as scheduled_at in DB) |
| created_at | TIMESTAMPTZ | |

**⚠️ IMPORTANT**: The `createAnnouncementAction` takes `{title, description, program_id, session_date?, zoom_link?}` but maps them: `description → content`, `session_date → scheduled_at`, `zoom_link → meet_link`.

### `chat_messages` table
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| user_id | UUID FK → users | |
| persona | TEXT | **ACTUAL VALUES**: 'investor' / 'product' / 'marketing' / 'mentor' |
| role | TEXT | CHECK: 'user' / 'assistant' |
| content | TEXT | |
| created_at | TIMESTAMPTZ | |

### `community_posts` table
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| user_id | UUID FK → users | |
| title | TEXT | |
| content | TEXT | |
| post_type | TEXT | Default 'update' |
| likes | INTEGER | Default 0 |
| media_urls | JSONB | Array of URLs |
| created_at | TIMESTAMPTZ | |

**Note**: Community posts table exists in DB but has ZERO frontend UI. Planned feature.

---

## 6. ALL SERVER ACTIONS — COMPLETE REFERENCE

### `modules/admin/actions.ts`
```
checkAdmin()                           — private helper, verifies role='admin'
getPendingUsersAction()                — users WHERE approval_status='pending' + nested applications
approveUserAction(userId)              — approve + create enrollment + fire AI V1 (canvas+personas+validation)
approveFacultyAction(userId, {can_create_workbooks, can_review_workbooks})
rejectUserAction(userId)               — set approval_status='rejected'
getAllUsersAction()                     — all users (role=user/faculty) + enrollments + ventures + workbooks (NO pagination)
getUserDetailAction(userId)            — full user detail (user + application + venture + workbooks)
reviewWorkbookAction(workbookId)       — mark 'completed' + fire AI V2 (validation update with workbook context)
getProgramWorkbooksAction(programId)   — all workbook submissions for a program
```

### `modules/user/actions/venture.ts`
```
updateVentureAction(ventureId, updates)   — ownership check (user owns it OR admin)
createBlankVentureAction()               — creates {name:'My New Startup', stage:'idea', description:''}
getStudentVentureAction()                — returns latest venture for current user
```

### `modules/user/actions/syllabus.ts`
```
getStudentProgramAction()                — enrollment → fallback to application → returns program object
getSyllabusModulesAction(programId)      — workbook_templates ordered by day_number
getModuleDetailsAction(templateId)       — full template (syllabus_data + workbook_data)
getStudentSubmissionAction(templateId)   — student's workbook for this template (or null)
getStudentAllSubmissionsAction()         — all {template_id, status} for current student
submitWorkbookAction(templateId, dayNumber, activityName, answers)  — upsert workbook
```

### `modules/faculty/actions.ts`
```
checkFaculty()                           — private helper, verifies role='faculty'
getMyAnnouncementsAction()               — faculty's own announcements + program name
createAnnouncementAction({title, description, program_id, session_date?, zoom_link?})
updateAnnouncementAction(id, updates)    — ownership check + update
deleteAnnouncementAction(id)             — ownership check + delete
getMyStudentsAction()                    — students in faculty's programs + workbooks + venture + canReview flag
getWorkbooksForReviewAction()            — pending workbooks where faculty has can_review_workbooks=true
reviewWorkbookAsFacultyAction(workbookId) — permission check → delegates to reviewWorkbookAction
getMyProgramsAction()                    — programs where this faculty is enrolled
```

### `modules/ai/actions.ts`
```
generateVentureContentAction(ventureId, type, ventureData)
  — type: 'canvas' | 'personas' | 'validation' | 'business_model' | 'gtm'
  — ownership check (user owns venture OR admin)
  — if ventureData null, fetches from DB
  — canvas/personas/validation: generateObject with Zod schema → save to DB
  — business_model/gtm: generateText → save to DB
  
sendAIChatMessageAction(persona, message, conversationHistory)
  — saves user message → generates response → saves assistant response
  — uses last 10 messages as context
  
getChatHistoryAction(persona)
  — returns last 50 messages for user+persona, ordered ASC
```

### `modules/programs/actions.ts`
```
getPublishedProgramsAction()               — public, no auth check! Returns published=true programs
getProgramsAction()                        — auth required, all programs
createProgramAction({name, type, description}) — admin only, published=false by default
getProgramByIdAction(id)                   — auth required
getWorkbookTemplatesAction(programId)      — auth required, ordered by day_number
createWorkbookTemplateAction(programId, dayNumber, title) — admin only
getWorkbookTemplateByIdAction(id)          — auth required
updateWorkbookTemplateAction(id, updates)  — admin only
toggleProgramPublishAction(id, published)  — admin only
```

### `modules/onboarding/actions.ts`
```
getPublishedProgramsAction()    — same as programs version, independent copy
submitApplicationAction(payload) — insert application + upsert enrollment + update user.onboarding_completed=true
```

### `modules/auth/helpers.ts`
```
getAuthenticatedUser()   — returns Supabase user by clerk_id, or null
requireRole(role)        — returns user or throws if wrong role
requireAuth()            — returns user or throws if not signed in
```

---

## 7. AI SYSTEM — COMPLETE DETAILS

### AI Model
- `google('gemini-2.5-flash')` — used for ALL AI calls
- Structured output via `generateObject` with Zod schema (canvas, personas, validation)
- Free text via `generateText` (business_model, gtm, chat)

### AI Trigger Points
| When | What Fires | Output |
|---|---|---|
| Admin approves student | AI V1: 3 parallel calls | canvas + personas + validation → venture.ai_version=1 |
| Admin/Faculty reviews workbook | AI V2: 1 call with workbook context | updated validation scores → ai_version++ + ai_analysis_history entry |
| User clicks AI Generate in Venture Builder | Direct: 1 call | whichever tab is active |
| User sends message in AI Co-Founder | Chat: 1 call | reply saved to chat_messages |

### AI Personas (CORRECTED — NOT mentor/investor/critic/strategist)
| Persona ID | Name in UI | Role | Persona Style |
|---|---|---|---|
| `investor` | Alex Chen | VC Investor | Analytical, direct, challenges market size & unit economics |
| `product` | Sarah Kim | Product Strategist | UX/product-market fit focused |
| `marketing` | Marcus Davis | Growth Expert | GTM, channels, customer acquisition tactics |
| `mentor` | Dr. Priya Patel | Startup Mentor | Empathetic, balanced advice + emotional support |

Default persona when page loads: **mentor** (PERSONAS[3])

### Zod Schemas (modules/ai/schemas.ts)
- `canvasSchema` — validates canvas output (9 fields)
- `personasSchema` — validates array of persona objects
- `validationSchema` — validates {analysis, validation_score, readiness_score, competitors, risks, strengths, recommendations}

### Prompt Functions (modules/ai/prompts.ts)
```
buildVentureContext(ventureData)   — constructs context string from venture + application data
CANVAS_PROMPT(context)             — generates 9-field Lean Canvas JSON
PERSONAS_PROMPT(context)           — generates 3 customer personas
VALIDATION_PROMPT(context)         — generates scores + analysis + competitors + risks + strengths
BUSINESS_MODEL_PROMPT(context)     — generates markdown business model
GTM_PROMPT(context)                — generates markdown GTM strategy
PERSONA_SYSTEM_PROMPTS             — {investor, product, marketing, mentor} system prompts
```

### Where AI Data is Stored
- `ventures.lean_canvas` — canvas object + validation_analysis nested inside it
- `ventures.personas` — array of persona objects
- `ventures.business_model` — markdown string
- `ventures.gtm` — markdown string
- `ventures.validation_score`, `ventures.readiness_score` — integers 0-100
- `ventures.ai_version` — integer (0=none, 1=V1, 2+=after reviews)
- `ventures.ai_analysis_history` — array of {version, timestamp, trigger, validation_score, readiness_score}
- `chat_messages` — all chat messages per user per persona

---

## 8. AUTH FLOW & LAYOUT GATE (app/(app)/layout.tsx)

Every page inside `(app)/` goes through this exact sequence:

```
1. auth() from Clerk → userId or redirect('/sign-in')
2. supabase.from('users').select(...).eq('clerk_id', userId)
3. if no user → show "Setting up your account..." spinner (Clerk webhook not yet fired)
4. if role !== 'admin' AND !onboarding_completed → redirect('/apply?role=...')
5. if approval_status === 'pending' → show "Pending Approval" amber screen (Clock icon)
6. if approval_status === 'rejected' → show "Application Not Approved" red screen
7. if role === 'user' → fetch enrolled program name for sidebar display
8. Render: <Sidebar> + <TopBar> + {children} + <Toaster position="top-right" />
```

**Sidebar dimensions**: 240px expanded, 64px collapsed (transition-all duration-300)
**Main content margin**: `lg:ml-[240px]` (fixed sidebar on large screens)
**Main content padding**: `p-4 lg:p-6`, max-width `1400px`

---

## 9. SIDEBAR NAVIGATION (lib/layout/Sidebar.tsx)

### Admin Navigation
```
/admin          (exact match)  — Dashboard (LayoutDashboard icon)
/admin/programs                — Program Builder (Layers icon)
[Management section header]
/admin/users                   — User Tracking (Users icon)
```

### Faculty Navigation
```
/faculty/dashboard             — Dashboard (LayoutDashboard icon)
/faculty/announcements         — Announcements (Megaphone icon)
/faculty/students              — Student Performance (Users icon)
```

### User (Founder) Navigation
```
/user/dashboard                — Dashboard (LayoutDashboard icon)

[Syllabus collapsible group — open by default]
  /user/syllabus               — My Syllabus (BookOpen icon)
  /user/venture                — Venture Builder (Rocket icon)
  /user/pitch                  — Pitch Module (Presentation icon)
  /user/portfolio              — Proof of Work (Trophy icon)

[Divider]
/user/ai-cofounder             — AI Co-Founder (Brain icon)
/user/ideas                    — Ideas & Scoring (TrendingUp icon)
/user/mentors                  — Mentors (GraduationCap icon)
/user/knowledge-hub            — Knowledge Hub (Sparkles icon)
```

**Role badge**: "🛡 Admin" (blue) / "🎓 Faculty" (purple) / "🚀 Founder" (green)
**Logo**: Uses external image from base44.com CDN

---

## 10. LANDING PAGE FLOW (app/page.tsx)

### Step 1: Select Role
Three buttons: Student/Founder (green), Faculty/Mentor (purple), Administrator (blue)

### Step 2: After Role Selected
- **New Application**: calls `signOut()` (if signed in) then redirects to `/sign-up?redirect_url=/apply?role=student`
- **Returning User**: 
  - If not signed in → redirects to `/sign-in?redirect_url=/api/auth/role-redirect?role=...`
  - If signed in → redirects directly to `/api/auth/role-redirect?role=...`

### Role Redirect Logic (api/auth/role-redirect)
- Queries Supabase for user's actual role
- Redirects to the correct dashboard (`/admin`, `/user/dashboard`, `/faculty/dashboard`)

---

## 11. ONBOARDING FORMS — DETAILED

### UserOnboarding (3 steps)
- Submits via `fetch('/api/applications', {method: 'POST', ...})`  — NOT server action
- Has localStorage persistence with key `'vs_student_onboarding_v2'`
- Has retry logic: 5 retries × 3s delay for 'User sync pending' error
- Fields collected:
  - Step 0: first_name, last_name, email, country, city, linkedin_url
  - Step 1: program_id, segment (founder/corporate), company_name, current_role, industry
  - Step 2: startup_name, one_liner, problem_statement, target_customer, idea_stage, biggest_challenge, motivation_score (1-5 scale)

### FacultyOnboarding (2 steps)
- Similar structure, faculty-specific fields (expertise, bio, etc.)
- Also submits via fetch to `/api/applications` with `role: 'faculty'`

### FormField Components (lib/ui/FormField.tsx) — CANONICAL
```
FormField          — wrapper with label + hint + error
TextInput          — controlled text input
TextAreaInput      — controlled textarea
SelectInput        — dropdown select
RadioCard          — clickable card radio button
ScaleSelector      — 1-5 motivation scale selector
SectionTitle       — form section header
NavButtons         — back/next/submit navigation
ProgressBar        — step progress indicator (also in lib/ui/FormField.tsx)
```

---

## 12. VENTURE BUILDER TABS (modules/user/components/VentureBuilderClient.tsx)

| Tab ID | Label | AI Type | AI Call |
|---|---|---|---|
| `canvas` | Canvas | `generateObject` | CANVAS_PROMPT → canvasSchema → saves lean_canvas |
| `biz_model` | Biz Model | `generateText` | BUSINESS_MODEL_PROMPT → saves business_model |
| `personas` | Personas | `generateObject` | PERSONAS_PROMPT → personasSchema → saves personas |
| `gtm` | GTM | `generateText` | GTM_PROMPT → saves gtm |
| `validation` | Validate | `generateObject` | VALIDATION_PROMPT → validationSchema → saves scores |

Default active tab: `'canvas'`

If no venture exists: shows "Initialize My Workspace" button → calls `createBlankVentureAction()`

Canvas has 9 editable fields: problem, solution, unique_value, unfair_advantage, customer_segments, key_metrics, channels, cost_structure, revenue_streams

---

## 13. SYLLABUS MODULE VIEWER (modules/user/components/SyllabusViewer.tsx)

### Data Structures Expected
```
syllabus_data: { text: string, videoUrl: string, resources: [{id, title, url}] }
workbook_data: [{id, type, question, options?}]  — type: 'text'/'textarea'/'multiple_choice'
sections_data: [{question_id, question, type, answer}]  — student answers
```

### Workbook Submission
- On submit: calls `submitWorkbookAction(templateId, dayNumber, title, answers)`
- If existing submission → UPDATE (status stays 'pending')
- If no existing → INSERT with status='pending'
- 'pending' = submitted, waiting for review. 'completed' = reviewed by admin/faculty

### Status Display
- `not_started` → grayed out circle with day number
- `pending` → shows "Under Review" amber badge
- `completed` → green checkmark

---

## 14. ADMIN CMS BUILDER (modules/admin/components/CMSBuilder.tsx)

### What it Stores
```typescript
syllabus_data: {
  text: string,          // Rich text lesson content (plain text currently)
  videoUrl: string,      // YouTube/Loom URL
  resources: [{id: string, title: string, url: string}]  // External resource links
}

workbook_data: [{
  id: string,            // Date.now().toString()
  type: string,          // 'text' | 'textarea' | 'multiple_choice'
  question: string,
  options?: string[]     // Only for multiple_choice type
}]
```

### ⚠️ KNOWN BUG IN CMSBuilder.tsx line 35
```typescript
// BUG: uses toast.error for success message!
toast.error('Module saved successfully!');  // Should be toast.success()
```

---

## 15. ADMIN DASHBOARD — 4 TABS

| Tab | What It Shows |
|---|---|
| `approvals` | Pending users + faculty with approve/reject buttons. Faculty cards show permission checkboxes. Expandable application details. |
| `users` | All approved students as UserRow components (name, email, program, workbook count, scores, status badge) |
| `faculty` | Same UserRow layout for faculty members |
| `workbooks` | Pending workbooks with submission preview. "Mark Reviewed" button triggers AI V2. |

Stats shown: Total Students, Total Faculty, Pending Approval

---

## 16. WEBHOOK & USER SYNC

### Clerk Webhook (api/webhooks/clerk/route.ts)
- Verified via Svix (CLERK_WEBHOOK_SECRET env var)
- `user.created` → insert into users: {clerk_id, email, full_name, role='user'}
- `user.deleted` → delete from users WHERE clerk_id
- Returns 200 even for unhandled event types

### User Sync Flow
1. Clerk creates user → fires `user.created` webhook
2. Webhook inserts user into Supabase users table
3. If webhook hasn't fired yet → layout.tsx shows "Setting up your account..." spinner
4. UserOnboarding retries 5 times if it gets 'User sync pending' error from /api/applications

---

## 17. WHAT IS BUILT vs WHAT IS A STUB

### ✅ FULLY BUILT & WORKING
- Landing page (role selector, new app / returning user)
- Admin dashboard (4 tabs: approvals, students, faculty, workbooks)
- Admin program builder (program list, program detail, CMS builder)
- Admin user tracking (users page)
- Faculty announcements (CRUD)
- Faculty student view (workbook progress + review button)
- Faculty dashboard (basic)
- Student dashboard (scores, quick actions, idea profile)
- Student syllabus (module list with progress)
- Student syllabus module viewer (content + workbook form)
- Student venture builder (5 tabs with AI generation)
- Student AI Co-Founder chat (4 personas, persisted history)
- Student Ideas & Scoring (full analysis view)
- Student Mentors page (shows announcements for enrolled program)
- Student Pitch module (video + deck + summary + submit for review)
- AI V1 (fires on admin approval)
- AI V2 (fires on workbook review)
- Clerk auth + Supabase user sync
- Role-based routing and access control
- Faculty permission system (can_create/review_workbooks)

### ❌ STUB — UI NOT BUILT (page file exists but shows "Coming Soon")
- `/admin/analytics` — analytics/reporting for admin
- `/user/portfolio` — "Proof of Work" portfolio
- `/user/knowledge-hub` — learning resources hub

### ❌ DB EXISTS, NO UI
- `community_posts` — Community feed feature

### ❌ TECH IMPROVEMENTS NEEDED
- No rate limiting on AI endpoints (generateVentureContentAction, sendAIChatMessageAction)
- No pagination on `getAllUsersAction()` (loads ALL users, will be slow at 500+)
- No Sentry / error monitoring
- Supabase RLS not enabled (service role key bypasses, but gap for defense-in-depth)
- No Zod validation on Server Action inputs (only AI outputs are validated)
- No `.env.example` file
- `any` types used heavily — types.ts files created but need population
- CMSBuilder toast.error bug (uses error toast for success message)

---

## 18. KNOWN ISSUES & GOTCHAS

1. **Windows DNS fix required**: `NODE_OPTIONS=--dns-result-order=ipv4first` in dev script. The custom `node-fetch` override in `lib/db/supabase.ts` is ALSO required. Do NOT remove either.

2. **Service role key ONLY**: supabase client uses `SUPABASE_SERVICE_ROLE_KEY`. Never use anon key. This client MUST only be used server-side.

3. **AI takes 30-60 seconds**: Gemini 2.5 Flash generates complex structured output slowly. This is normal. Don't add shorter timeouts.

4. **AI approval doesn't block user approval**: The `try/catch` around AI V1 in `approveUserAction` means if AI fails, the user is still approved. Correct behavior.

5. **getAllUsersAction no pagination**: Loads ALL users in one query. Fine up to ~300 users. Needs `.range()` pagination for production scale.

6. **onboarding/components/FormField.tsx is a duplicate**: The canonical version is `lib/ui/FormField.tsx`. The onboarding one should be deleted but is harmless.

7. **`modules/auth/helpers.ts`** — named `helpers.ts` not `actions.ts`. Only export `getAuthenticatedUser`, `requireRole`, `requireAuth`. These are NOT widely used in the codebase yet — most action files do their own `auth()` + DB lookup inline.

8. **`getPublishedProgramsAction` exists in TWO places**: `modules/programs/actions.ts` AND `modules/onboarding/actions.ts`. Both are correct and independent.

9. **CMSBuilder bug**: Line 35 uses `toast.error('Module saved successfully!')` — wrong toast type, should be `toast.success()`.

10. **`workbook_templates.syllabus_data` actual format**: `{text, videoUrl, resources}` — NOT `{video_url, reading_material, key_concepts, learning_objectives}` as some older docs say. The CMSBuilder defines the actual structure.

11. **Clerk middleware**: Uses `clerkMiddleware` from `@clerk/nextjs/server`. Deprecation warning about `proxy.ts` exists but is low priority.

12. **framer-motion installed but barely used**: It's in package.json but doesn't drive the main animations (Tailwind's `animate-in` classes handle those).

13. **@radix-ui/react-tabs installed but not used in main UI**: The tab UIs (VentureBuilder, AdminDashboard) are built with plain buttons + conditional rendering, NOT Radix tabs.

14. **Sidebar hardcoded logo URL**: Uses `https://media.base44.com/images/public/69c308cde27b1610be1d49a0/f6d1cf660_vs_logo.png` — external CDN dependency.

15. **Syllabus page fallback**: If no `program_enrollments` row, it falls back to checking `applications.program_id`. This handles edge cases where enrollment wasn't created properly.

---

## 19. HOW TO ADD NEW FEATURES

### Pattern 1: New Admin Feature (new tab or section)
```
1. Add Server Action to: src/modules/admin/actions.ts
2. Add UI to: src/modules/admin/components/AdminDashboardClient.tsx
   — Add new Tab type if needed
   — Add tab button in the tabs row
   — Add tab content panel
3. If data needs to be fetched server-side: update src/app/(app)/admin/page.tsx
4. Add TypeScript interfaces to: src/modules/admin/types.ts
```

### Pattern 2: New Student Page (entirely new page)
```
1. Create: src/app/(app)/user/[feature]/page.tsx (thin shell, Server Component)
   — auth() check
   — DB fetch (parallel with Promise.all if multiple)
   — Return <FeatureClient ... />
2. Create: src/modules/user/components/[Feature]Client.tsx (UI logic, 'use client')
3. Add Server Actions to: src/modules/user/actions/[existing or new].ts
4. Add sidebar entry: src/lib/layout/Sidebar.tsx → USER_BOTTOM_NAV or USER_SYLLABUS_SUBNAV
5. Add TypeScript interfaces: src/modules/user/types.ts
```

### Pattern 3: New Faculty Feature
```
1. Add Server Action to: src/modules/faculty/actions.ts
2. Add/update Component in: src/modules/faculty/components/
3. Update page shell if needed: src/app/(app)/faculty/[feature]/page.tsx
```

### Pattern 4: New DB Table
```
1. Add migration in Supabase SQL Editor
2. Add Server Actions in relevant module's actions.ts
3. Add TypeScript interfaces in module's types.ts
4. Add UI in module's components/
5. Update CODEBASE_MEMORY.md schema section
```

### Pattern 5: New AI Generation Type
```
1. Add prompt function to: src/modules/ai/prompts.ts
2. Add Zod schema if structured output: src/modules/ai/schemas.ts
3. Add new type case to: src/modules/ai/actions.ts → generateVentureContentAction()
4. Add new venture column if needed: Supabase migration + ventures schema above
5. Add "AI Generate" button in relevant UI component
```

---

## 20. ENVIRONMENT VARIABLES REQUIRED

```bash
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
CLERK_WEBHOOK_SECRET=
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/api/auth/role-redirect
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/api/auth/role-redirect

# Supabase
NEXT_PUBLIC_SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=

# Google AI (Gemini)
GOOGLE_GENERATIVE_AI_API_KEY=
```

---

## 21. CODING PATTERNS & CONVENTIONS

### Server Components (pages)
```typescript
export default async function PageName() {
  const { userId } = await auth();
  if (!userId) return null;  // or redirect
  
  const { data: user } = await supabase.from('users').select('id, role').eq('clerk_id', userId).single();
  if (!user || user.role !== 'user') redirect('/');
  
  // Parallel DB queries
  const [res1, res2] = await Promise.all([...]);
  
  return <ClientComponent prop1={res1.data} prop2={res2.data} />;
}
```

### Server Actions
```typescript
"use server";

// Always have role check helper at top of file
async function checkAdmin() {
  const { userId } = await auth();
  if (!userId) throw new Error('Unauthorized');
  // ...check role...
  return user;
}

export async function someAction(param: string) {
  await checkAdmin();  // or checkFaculty()
  try {
    const { data, error } = await supabase.from('table').select('...').eq('id', param);
    if (error) throw new Error('...');
    revalidatePath('/path');
    return { success: true, data };
  } catch (err) {
    throw new Error('...');
  }
}
```

### Client Components
```typescript
'use client';
import { useState, useTransition } from 'react';
import { toast } from 'react-hot-toast';
import { someAction } from '@/modules/[role]/actions';

export default function SomeClient({ initialData }: Props) {
  const [isPending, startTransition] = useTransition();
  
  const handleAction = () => {
    startTransition(async () => {
      try {
        await someAction(...);
        toast.success('Done!');
      } catch (err: any) {
        toast.error(err.message);
      }
    });
  };
  // ...
}
```

### Styling Conventions
- All styling is pure Tailwind CSS classes
- Rounded corners: `rounded-xl` (medium) or `rounded-2xl` (large cards) or `rounded-full` (pills/avatars)
- Border style: `border border-gray-200` (standard), `border border-dashed border-gray-200` (empty states)
- Card pattern: `bg-white border border-gray-200 rounded-2xl p-5`
- Active state on buttons/tabs: `bg-gray-900 text-white` (dark solid)
- Hover state: `hover:bg-gray-100` (light) or `hover:bg-gray-900` (dark)
- Status badges: `px-2 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider`
- Loading spinners: `<Loader2 className="w-4 h-4 animate-spin" />`
- Page titles: `text-2xl font-bold tracking-tight text-gray-900`
- Section labels: `text-xs font-bold text-gray-500 uppercase tracking-widest`

---

## 22. FEATURES TO BUILD (PRIORITIZED)

### High Priority (Core Platform)
1. **Admin Analytics** — `/admin/analytics` page: program stats, enrollment numbers, AI score distribution, workbook completion rates
2. **Portfolio / Proof of Work** — `/user/portfolio`: shows completed workbooks timeline, AI score progression, venture milestones
3. **Knowledge Hub** — `/user/knowledge-hub`: learning resources, articles, video library (can be static first)
4. **Community Feed** — `/user/community`: community_posts table already exists; needs create/read/like UI
5. **AI Pitch Deck Generator** — extend pitch page to auto-generate a slide outline from workbook answers

### Medium Priority (Enhancements)
6. **Pagination for getAllUsersAction** — add `.range(offset, offset+49)` + page param
7. **Rate limiting on AI** — Upstash or simple DB counter
8. **Admin workbooks filter by program** — current `getProgramWorkbooksAction` doesn't filter by program properly
9. **Faculty workbook review in StudentsClient** — currently shown but needs proper modal/flow
10. **Notification system** — email or in-app when approved/workbook reviewed/pitch reviewed
11. **Student workbook history** — show previous submitted answers, not just current

### Lower Priority (Polish & Security)
12. **Supabase RLS** — add policies matching Server Action logic
13. **Zod input validation** — add to all Server Action inputs
14. **Error monitoring** — Sentry setup
15. **Fix CMSBuilder toast bug** — `toast.error` → `toast.success` on save
16. **TypeScript types** — populate types.ts files to replace `any`
17. **`.env.example`** — create for new developers

---

## 23. QUICK REFERENCE: WHERE IS WHAT

| I want to change... | File |
|---|---|
| Admin approval logic | `src/modules/admin/actions.ts` → `approveUserAction()` |
| Admin dashboard UI | `src/modules/admin/components/AdminDashboardClient.tsx` |
| Workbook template editor | `src/modules/admin/components/CMSBuilder.tsx` |
| Program list + create | `src/modules/admin/components/ProgramList.tsx` |
| Program detail view | `src/modules/admin/components/ProgramDetailsClient.tsx` |
| Venture Builder (5 tabs) | `src/modules/user/components/VentureBuilderClient.tsx` |
| Syllabus module viewer | `src/modules/user/components/SyllabusViewer.tsx` |
| Student workbook submission | `src/modules/user/actions/syllabus.ts` → `submitWorkbookAction()` |
| AI prompts (all generation) | `src/modules/ai/prompts.ts` |
| AI generation logic | `src/modules/ai/actions.ts` → `generateVentureContentAction()` |
| AI Co-Founder personas | `src/modules/ai/prompts.ts` → `PERSONA_SYSTEM_PROMPTS` |
| AI Co-Founder chat UI | `src/app/(app)/user/ai-cofounder/page.tsx` |
| Ideas & Scoring page | `src/app/(app)/user/ideas/page.tsx` |
| Pitch module | `src/app/(app)/user/pitch/page.tsx` |
| Student application form | `src/modules/onboarding/components/UserOnboarding.tsx` |
| Faculty application form | `src/modules/onboarding/components/FacultyOnboarding.tsx` |
| Application submission API | `src/app/api/applications/route.ts` |
| Faculty announcements | `src/modules/faculty/components/AnnouncementsClient.tsx` |
| Faculty student view | `src/modules/faculty/components/StudentsClient.tsx` |
| Faculty dashboard | `src/app/(app)/faculty/dashboard/page.tsx` |
| Sidebar navigation | `src/lib/layout/Sidebar.tsx` |
| Top bar | `src/lib/layout/TopBar.tsx` |
| Auth gate (layout) | `src/app/(app)/layout.tsx` |
| Database connection | `src/lib/db/supabase.ts` |
| Form field components | `src/lib/ui/FormField.tsx` |
| Landing page | `src/app/page.tsx` |
| Clerk webhook sync | `src/app/api/webhooks/clerk/route.ts` |
| Middleware / public routes | `src/middleware.ts` |
| Program CRUD | `src/modules/programs/actions.ts` |
| User dashboard | `src/app/(app)/user/dashboard/page.tsx` |
| Syllabus module list | `src/app/(app)/user/syllabus/page.tsx` |
| Global CSS | `src/app/globals.css` |

---

## 24. NEXT.JS 16 SPECIFICS (IMPORTANT)

This codebase uses **Next.js 16.2.6** — newer than most AI training data. Key things that differ:

- `params` in dynamic routes are **Promises**: `params: Promise<{id: string}>` → must `await params`
  - Example: `const { templateId } = await params;` (NOT `params.templateId` directly)
- Server Actions must have `"use server"` at the very top of the file
- `auth()` from `@clerk/nextjs/server` returns a promise in this version: `const { userId } = await auth()`
- `headers()` from `next/headers` is also async: `await headers()`
- `cookies()` from `next/headers` is also async: `await cookies()`
- Route Groups `(app)`, `(auth)` etc. are standard Next.js App Router features
- `revalidatePath('/path')` is the standard cache invalidation pattern after mutations

---

## 25. FILE SIZE REFERENCE (for context on complexity)

| File | Approx Size | Complexity |
|---|---|---|
| AdminDashboardClient.tsx | ~430 lines | HIGH |
| UserOnboarding.tsx | ~314 lines | HIGH |
| VentureBuilderClient.tsx | ~282 lines | MEDIUM-HIGH |
| CMSBuilder.tsx | ~267 lines | MEDIUM-HIGH |
| ProgramDetailsClient.tsx | ~260 lines | MEDIUM |
| SyllabusViewer.tsx | ~254 lines | MEDIUM |
| AnnouncementsClient.tsx | ~250 lines | MEDIUM |
| StudentsClient.tsx | ~250 lines | MEDIUM |
| faculty/actions.ts | ~229 lines | MEDIUM |
| admin/actions.ts | ~331 lines | HIGH |
| ai/actions.ts | ~228 lines | MEDIUM |
| ideas/page.tsx | ~284 lines | MEDIUM |
| ai-cofounder/page.tsx | ~175 lines | MEDIUM |
| user/dashboard/page.tsx | ~242 lines | MEDIUM |
| syllabus/page.tsx | ~207 lines | MEDIUM |
| Sidebar.tsx | ~193 lines | MEDIUM |
