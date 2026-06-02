# VENTURE SCHOOL V2 — CODEBASE ARCHITECTURE & RESTRUCTURING PLAN
> Generated: 2026-06-01 | Focus: Modularity, Scalability, and Clean Architecture

## 1. Honest Assessment: Is it possible without breaking?

**Yes, it is 100% possible to restructure this codebase cleanly without breaking current functionality.** 

Right now, the codebase follows a standard "flat" Next.js App Router structure. However, for an enterprise-level application with strict role boundaries (Admin, User, Faculty), this flat structure feels "scattered" because a single feature (like Faculty Announcements) requires jumping between three different folders:
1. **Routing:** `src/app/(app)/faculty/announcements/page.tsx`
2. **Frontend UI:** `src/components/faculty/AnnouncementsClient.tsx`
3. **Backend Logic:** `src/app/actions/faculty.ts`

**The Solution (Domain-Driven Structure):**
We can move to a **Feature-Module Architecture**. We will create a `src/modules/` directory. All frontend components, backend server actions, types, and business logic for a specific role will live in *one single place*. 

The `src/app/` folder will remain *only* for defining the URL routes, acting as a thin shell that imports from `src/modules/`. This guarantees clear frontend/backend differentiation and complete module independence.

---

## 2. Current Codebase Flaws & Redundancies

### 🔴 Architectural Mixes (The "Clumsy" Parts)
1. **Bloated Server Actions:** Files like `src/app/actions/admin.ts` and `faculty.ts` are massive dump files for *all* backend operations for that role. They mix DB calls, business logic, and API interactions.
2. **Shared Layout Bleed:** The `src/app/(app)/layout.tsx` file tries to handle navigation for all three roles simultaneously. If an Admin accidentally visits a User route, the layout doesn't strictly block them; it relies on the individual page component to kick them out.
3. **Duplicated UI Logic:** We have `src/components/onboarding/FormField.tsx` and `src/components/shared/FormField.tsx`. They are redundant.
4. **Poor Type Definitions:** Types are defined inline or using `any` (e.g., `ventureData: any` in AI actions), which leads to bugs (like the `meet_link` vs `zoom_link` issue found in the previous audit).

### 🗑️ Redundant / Dead Files to Delete
To clean the codebase, these unused or duplicate files must be purged:
1. `src/components/ui/progress.jsx` (Old React JS component, unused)
2. `src/components/onboarding/FormField.tsx` (Duplicate of shared FormField)
3. `refactor.js` (Root directory, one-off script)
4. `src/app/api/auth/role/route.ts` (Not strictly needed, `currentUser` logic handles this)
5. Any remaining `.jsx` files from the V1 codebase.

---

## 3. Enterprise Scalability & Security Review

| Aspect | Current State | Enterprise Grade? | Required Fixes |
|---|---|---|---|
| **Security (AuthZ)** | Server actions verify roles via Supabase DB checks on every call. | ✅ Yes, but brittle. | Create centralized middleware/decorator for Server Actions to guarantee role checks (e.g., `withAdminAuth(action)`). |
| **Security (DB)** | Uses Service Role Key bypassing Row Level Security (RLS). | ⚠️ Acceptable for MVC | Long-term enterprise requires enabling Supabase RLS policies tied to Clerk JWTs. For now, Server Action security is sufficient if strictly enforced. |
| **Error Handling** | Basic `try/catch` with console logs. | ❌ No | Need a centralized error handling and logging utility (e.g., Sentry integration readiness). |
| **Backend Separation** | Server Actions (`"use server"`) act as the backend. | ✅ Yes (Next.js standard) | Must be moved to `module/[domain]/actions.ts` to keep them physically separated from UI components. |
| **Crash Proofing** | Turbopack panics due to dynamic imports in actions. | ❌ No | Static imports and strict type-checking required. |

---

## 4. The Clean Architecture Plan (Target State)

We will implement this folder structure. **Notice how Admin, User, Faculty, Auth, and Onboarding are completely independent.**

```text
src/
├── app/                      # THIN ROUTING SHELL (URL structure only)
│   ├── (auth)/               # Next.js routes for sign-in/sign-up
│   ├── (onboarding)/         # Next.js routes for applications
│   ├── admin/                # Next.js routes for admin pages
│   ├── faculty/              # Next.js routes for faculty pages
│   └── user/                 # Next.js routes for user pages
│
├── modules/                  # CORE BUSINESS LOGIC & UI (The actual app)
│   ├── admin/
│   │   ├── components/       # Frontend UI (AdminDashboard, UserTable)
│   │   ├── actions.ts        # Backend Server Actions (Approve user, etc)
│   │   └── types.ts          # Admin specific TypeScript interfaces
│   │
│   ├── user/
│   │   ├── components/       # Frontend UI (SyllabusViewer, VentureBuilder)
│   │   ├── actions.ts        # Backend Server Actions (Submit workbook, etc)
│   │   └── types.ts          # User specific TypeScript interfaces
│   │
│   ├── faculty/
│   │   ├── components/       # Frontend UI (Announcements, StudentList)
│   │   ├── actions.ts        # Backend Server Actions
│   │   └── types.ts          # Faculty specific TypeScript interfaces
│   │
│   ├── auth/
│   │   ├── components/       # Frontend UI (Role redirect loaders)
│   │   └── actions.ts        # Backend (Webhook syncing with Supabase)
│   │
│   └── onboarding/
│       ├── components/       # Frontend UI (Application forms)
│       └── actions.ts        # Backend (Submit application)
│
└── lib/                      # GLOBAL SHARED UTILITIES
    ├── db/                   # Supabase client
    ├── ui/                   # Shared UI components (Buttons, FormFields)
    └── utils/                # Date formatting, generic helpers
```

---

## 5. Step-by-Step Implementation Strategy (No Breakages)

To guarantee the app continues working during this massive refactor, we will do it incrementally.

### Phase 1: Preparation & Cleanup (Safe)
1. Delete all identified dead/redundant files (`progress.jsx`, duplicate `FormField.tsx`, `refactor.js`).
2. Create the `src/modules/` directory structure.
3. Centralize shared UI components into `src/lib/ui/`.

### Phase 2: Backend Relocation (Invisible to Users)
1. Extract Admin backend logic from `src/app/actions/admin.ts` into `src/modules/admin/actions.ts`.
2. Extract User logic from `src/app/actions/venture.ts` and `syllabus.ts` into `src/modules/user/actions.ts`.
3. Extract Faculty logic from `src/app/actions/faculty.ts` into `src/modules/faculty/actions.ts`.
4. Update imports in the current components to point to the new module actions. *(Test: Everything should still work exactly as before).*

### Phase 3: Frontend Relocation (Invisible to Users)
1. Move `src/components/admin/*` to `src/modules/admin/components/`.
2. Move `src/components/user/*` to `src/modules/user/components/`.
3. Move `src/components/faculty/*` to `src/modules/faculty/components/`.
4. Update the `src/app/` page files to import from the new module locations. *(Test: UI renders perfectly).*

### Phase 4: Route Isolation (Security & Scalability)
1. Break apart the massive `src/app/(app)/layout.tsx` into separate, isolated layouts:
   - `src/app/admin/layout.tsx` (Strictly enforces Admin role, loads Admin sidebar)
   - `src/app/user/layout.tsx` (Strictly enforces User role, loads User sidebar)
   - `src/app/faculty/layout.tsx` (Strictly enforces Faculty role, loads Faculty sidebar)
2. Move page routes out of the shared `(app)` folder into their respective top-level folders.

> [!IMPORTANT]
> **User Review Required**
> Do you approve this architectural restructuring plan? 
> 
> Note: Before executing this structural refactor, we must fix the critical AI environment variable and database bugs identified in `issues.md`, otherwise the code we are moving will still be broken. Would you like me to fix the immediate bugs first, and then execute this structural refactor?
