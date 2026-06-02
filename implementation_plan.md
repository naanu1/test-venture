# VENTURE SCHOOL V2 — FINAL DEFINITIVE PLAN
> **This is the last plan. After user approval, everything is implementation only.**
> **Generated after full codebase audit on 2026-05-31**

---

## AUDIT FINDINGS SUMMARY

### What's Actually Working (100% Done)
| Feature | Files | Status |
|---|---|---|
| Clerk auth + middleware | `middleware.ts`, `sign-in/`, `sign-up/` | ✅ Done |
| Webhook user sync | `api/webhooks/clerk/route.ts` | ✅ Done |
| Landing page (role selector) | `app/page.tsx` | ✅ Done |
| Returning user login + role check | `app/page.tsx`, `api/auth/role/route.ts` | ✅ Done |
| Apply page (smart router) | `app/apply/page.tsx` | ✅ Done |
| User onboarding (3-step) | `components/onboarding/UserOnboarding.tsx` | ✅ Done |
| Faculty onboarding (2-step) | `components/onboarding/FacultyOnboarding.tsx` | ✅ Done |
| Admin onboarding | `components/onboarding/AdminOnboarding.tsx` | ✅ Done |
| App layout (auth/approval gates) | `(app)/layout.tsx` | ✅ Done |
| Role-aware Sidebar | `components/layout/Sidebar.tsx` | ✅ Done |
| TopBar | `components/layout/TopBar.tsx` | ✅ Done |
| Admin dashboard (3 tabs: Approvals, Students, Faculty) | `components/admin/AdminDashboardClient.tsx` | ✅ Done |
| Admin program builder | `(app)/admin/programs/` + CMSBuilder.tsx | ✅ Done |
| Program details + CMS builder | `ProgramDetailsClient.tsx`, `CMSBuilder.tsx` | ✅ Done |
| Program list page | `components/admin/ProgramList.tsx` | ✅ Done |
| Admin approve/reject + faculty permissions | `actions/admin.ts` | ✅ Done |
| AI V1 on approval | `actions/admin.ts` → `approveUserAction` | ✅ Done |
| AI V2 on workbook review | `actions/admin.ts` → `reviewWorkbookAction` | ✅ Done |
| User dashboard | `(app)/user/dashboard/page.tsx` | ✅ Done |
| User syllabus | `(app)/user/syllabus/page.tsx` | ✅ Done |
| User syllabus viewer | `(app)/user/syllabus/[templateId]/page.tsx` | ✅ Done |
| Venture Builder | `(app)/user/venture/` | ✅ Done |
| AI Co-Founder chat | `(app)/user/ai-cofounder/page.tsx` | ✅ Done |
| Ideas & Scoring | `(app)/user/ideas/page.tsx` | ✅ Done |
| Mentors page (view sessions) | `(app)/user/mentors/page.tsx` | ✅ Done |
| Pitch module | `(app)/user/pitch/page.tsx` | ✅ Done |
| Faculty dashboard | `(app)/faculty/dashboard/page.tsx` | ✅ Done |
| Faculty announcements | `(app)/faculty/announcements/page.tsx` | ✅ Done |
| Faculty students monitor | `(app)/faculty/students/page.tsx` | ✅ Done |
| Faculty server actions | `actions/faculty.ts` | ✅ Done |
| AI actions | `actions/ai.ts` | ✅ Done |
| User venture API | `api/user/venture/route.ts` | ✅ Done |

---

## PROBLEM 1: CODEBASE CLEANUP

### Files to DELETE (confirmed unused via import scanning)

#### `src/components/admin/` — DELETE THESE FILES:
| File | Reason |
|---|---|
| `AnalyticsDashboard.jsx` | Never imported anywhere in codebase |
| `ApplicantFormModal.jsx` | Never imported anywhere |
| `ApplicantProgressPanel.jsx` | Never imported anywhere |
| `AuditLogTable.jsx` | Only imported by `MentorAdminPanel.jsx` (which itself is unused) |
| `EmailSettingsPanel.jsx` | Only imported by `MentorAdminPanel.jsx` (which itself is unused) |
| `IdeaIntelligenceKPI.jsx` | Never imported anywhere |
| `KnowledgeHubAdmin.jsx` | Never imported anywhere |
| `LandingPageAdmin.jsx` | Never imported anywhere |
| `MentorAdminPanel.jsx` | Never imported anywhere |
| `MentorFormModal.jsx` | Only imported by `MentorAdminPanel.jsx` (which itself is unused) |
| `RegionPageAdmin.jsx` | Never imported anywhere |
| `SyllabusAdmin.jsx` | Never imported anywhere |
| `UserAdminPanel.jsx` | Never imported anywhere |
| `WorkbookAdmin.jsx` | Never imported anywhere |

#### `src/app/(app)/admin/` — DELETE:
| File | Reason |
|---|---|
| `AdminApprovalsClient.tsx` | **Old superceded file** — replaced by `components/admin/AdminDashboardClient.tsx`. Not imported by `admin/page.tsx`. |

#### `src/components/onboarding/` — DELETE THESE FILES:
| File | Reason |
|---|---|
| `SectionA.tsx` | Old beta onboarding — NOT imported by anything. New flow uses `UserOnboarding.tsx` |
| `SectionB.tsx` | Same — dead code |
| `SectionC.tsx` | Same — dead code |
| `SectionAccount.tsx` | Same — dead code. Only references itself |

#### `src/components/dashboard/` — DELETE ENTIRE FOLDER:
| File | Reason |
|---|---|
| `QuickActions.tsx` | Only defined, never imported by any page |
| `VentureScoreCard.tsx` | Only defined, never imported by any page |

#### `src/components/user/` — DELETE:
| File | Reason |
|---|---|
| `SyllabusViewer.tsx` | **Exact duplicate** (MD5 verified) of `components/syllabus/SyllabusViewer.tsx`. The page imports from `syllabus/` path, not `user/` |

#### `src/components/auth/` — DELETE:
| File | Reason |
|---|---|
| `RoleMismatchRedirect.tsx` | Only defined, never imported anywhere |

#### `src/app/(app)/venture/` — DELETE ENTIRE FOLDER:
| Files | Reason |
|---|---|
| `page.tsx` (redirect only) | Redirects to `/user/venture` — this redirect can be removed now that old routes are gone |
| `VentureBuilderClient.tsx` | Legacy copy, `@ts-nocheck` applied, the real one is in `(app)/user/venture/` |

#### `src/app/(app)/syllabus/` — DELETE ENTIRE FOLDER:
| Files | Reason |
|---|---|
| `page.tsx` (redirect only) | Redirects to `/user/syllabus` — redirect wrapper is unnecessary noise |
| `[templateId]/page.tsx` | This file IS used — **DO NOT DELETE** — it serves the actual syllabus viewer |

> **CORRECTION:** `(app)/syllabus/[templateId]/page.tsx` CANNOT be deleted because `SyllabusViewer.tsx` imports from `@/components/syllabus/SyllabusViewer` — the import path resolves correctly. BUT we also need user-specific access at `/user/syllabus/[templateId]/`. Check:

**Decision:** Keep `(app)/syllabus/[templateId]/page.tsx` (it serves the workbook viewer with auth). Delete only `(app)/syllabus/page.tsx` (the pure redirect wrapper).

#### `src/app/(app)/dashboard/` — DELETE:
| File | Reason |
|---|---|
| `page.tsx` | Pure redirect to `/user/dashboard` — can be removed once all links updated |

#### `src/components/ui/` — PRUNE UNUSED SHADCN COMPONENTS:
> These JSX files add bloat (20KB+ combined) and are not imported by any `.tsx` or `.ts` file:

| File | Reason |
|---|---|
| `select.jsx` | Not imported in any tsx/ts file |
| `input.jsx` | Not imported in any tsx/ts file |
| `badge.jsx` | Not imported in any tsx/ts file |
| `dialog.jsx` | Not imported in any tsx/ts file |
| `sheet.jsx` | Not imported in any tsx/ts file |
| `separator.jsx` | Not imported in any tsx/ts file |
| `avatar.jsx` | Not imported in any tsx/ts file |
| `toast.jsx` | Not imported |
| `toaster.jsx` | Not imported |
| `accordion.jsx` | Not imported |
| `alert-dialog.jsx` | Not imported |
| `alert.jsx` | Not imported |
| `aspect-ratio.jsx` | Not imported |
| `breadcrumb.jsx` | Not imported |
| `calendar.jsx` | Not imported |
| `carousel.jsx` | Not imported |
| `chart.jsx` | Not imported |
| `checkbox.jsx` | Not imported |
| `collapsible.jsx` | Not imported |
| `command.jsx` | Not imported |
| `context-menu.jsx` | Not imported |
| `drawer.jsx` | Not imported |
| `dropdown-menu.jsx` | Not imported |
| `form.jsx` | Not imported |
| `hover-card.jsx` | Not imported |
| `input-otp.jsx` | Not imported |
| `label.jsx` | Not imported |
| `menubar.jsx` | Not imported |
| `navigation-menu.jsx` | Not imported |
| `pagination.jsx` | Not imported |
| `popover.jsx` | Not imported |
| `radio-group.jsx` | Not imported |
| `resizable.jsx` | Not imported |
| `scroll-area.jsx` | Not imported |
| `skeleton.jsx` | Not imported |
| `slider.jsx` | Not imported |
| `sonner.jsx` | Not imported |
| `switch.jsx` | Not imported |
| `toggle-group.jsx` | Not imported |
| `toggle.jsx` | Not imported |
| `tooltip.jsx` | Not imported |
| `use-toast.jsx` | Not imported |

> **Keep only these UI files** (actually imported by tsx files):
> - `card.jsx` — used by VentureBuilderClient.tsx (x4)
> - `button.jsx` — used by VentureBuilderClient.tsx (x2)  
> - `tabs.jsx` — used by VentureBuilderClient.tsx (x2)
> - `textarea.jsx` — used by VentureBuilderClient.tsx (x2)
> - `progress.jsx` — used once
> - `sidebar.jsx` — may be used by layout

> **Note:** The VentureBuilderClient uses shadcn JSX components. These will be refactored to use plain HTML/Tailwind (removing JSX dependency entirely), allowing us to delete ALL unused UI components.

---

## PROBLEM 2: SIGNUP/LOGIN SESSION FIX

### Current Issue
When a returning user's session expires:
- Clerk's `useUser()` returns `isSignedIn = false`
- Clicking "Returning User" → the code sends them to `/sign-in?redirect_url=/api/auth/role-redirect?role=${selectedRole}`
- **Bug:** `/api/auth/role-redirect` does NOT exist as a route — this redirect goes nowhere

### Fix Required
1. **Create `/api/auth/role-redirect/route.ts`** — a GET route that:
   - Reads `?role=` param from query
   - Looks up user's actual DB role
   - If role matches → redirect to correct dashboard
   - If not → redirect to `/` with error message
   
2. **Fix landing page `handleReturningUser`** — add proper redirect_url that goes to the new route

3. **Add `/apply` to middleware public routes** — currently `/apply` is not public, so if Clerk redirects to it, user may get stuck

4. **Fix sign-in/sign-up pages** — add `afterSignInUrl` and `afterSignUpUrl` props to Clerk components so after auth, user goes to the right place (not Clerk's default redirect)

### Files to MODIFY for login fix:
| File | Change |
|---|---|
| `src/app/page.tsx` | Fix `redirect_url` in `handleReturningUser` to use `/api/auth/role-redirect?role=${selectedRole}` |
| `src/app/api/auth/role-redirect/route.ts` | **CREATE NEW** — server-side redirect after login |
| `src/app/sign-in/[[...sign-in]]/page.tsx` | Add `afterSignInUrl="/"` and `signUpUrl="/sign-up"` |
| `src/app/sign-up/[[...sign-up]]/page.tsx` | Add `afterSignUpUrl="/"` and `signInUrl="/sign-in"` |
| `src/middleware.ts` | Add `/apply(.*)` and `/api/auth/role-redirect(.*)` to public routes |

---

## PROBLEM 3: PENDING FEATURES (vs original plan)

### Fully Implemented ✅
All of Phase 0 (structure), Phase 1 (onboarding), Phase 5 (sidebar/layout), Phase 2 (admin), Phase 3 (user complete), Phase 4 (faculty) are **done**.

### Partially Implemented ⚠️
| Feature | Status | What's Missing |
|---|---|---|
| Admin analytics | Empty directory exists, no page | Need `(app)/admin/analytics/page.tsx` with stats |
| Admin users dedicated page | Empty directory, handled inline in AdminDashboardClient | Fine as-is (inline tabs work) |
| AI V2 trigger on workbook submit | Admin/Faculty can trigger manually, but auto-trigger from `submitWorkbookAction` not wired | Need to add call in `actions/syllabus.ts` |
| User portfolio/proof-of-work page | Sidebar link exists but no page | Need `(app)/user/portfolio/page.tsx` |
| Knowledge Hub page | Sidebar link exists but no page | Need `(app)/user/knowledge-hub/page.tsx` |
| Workbook review UI for admin | Done inline in AdminDashboardClient students tab | Already works, just UI could be richer |

### NOT Implemented ❌ (from original plan)
| Feature | Phase | Priority |
|---|---|---|
| **`/user/portfolio` (Proof of Work)** | Phase 3 | 🔴 High — sidebar link broken |
| **`/user/knowledge-hub`** | Phase 3 | 🔴 High — sidebar link broken |
| **`/admin/analytics/page.tsx`** | Phase 2 | 🟡 Medium |
| **AI V2 auto-trigger in `submitWorkbookAction`** | Phase 3 | 🔴 High — core feature |
| **Zod input validation** | Phase 7 | 🟡 Medium |
| **Toast notifications** (replace `alert()`) | Phase 7 | 🟡 Medium |
| **Rate limiting** | Phase 7 | 🟢 Low |
| **Faculty programs view page** | Phase 4 | 🟢 Low |

---

## EXECUTION PLAN (After Approval)

### Step 1: CLEANUP (DELETE FILES)
Delete all files listed in Problem 1. No code changes, pure deletion.

### Step 2: REFACTOR VentureBuilderClient
Remove shadcn JSX dependency → rewrite with plain Tailwind HTML. This allows deleting all unused UI components.

### Step 3: LOGIN FIX
Implement `/api/auth/role-redirect/route.ts` and fix `page.tsx` + middleware.

### Step 4: MISSING PAGES
- `(app)/user/portfolio/page.tsx`
- `(app)/user/knowledge-hub/page.tsx`
- `(app)/admin/analytics/page.tsx`

### Step 5: AI V2 AUTO-TRIGGER
Wire workbook submit → AI analysis update in `actions/syllabus.ts`.

### Step 6: REPLACE alert() WITH TOASTS
Go through all client components and replace `alert()` with proper toast notifications.

---

## FINAL CLEAN FILE STRUCTURE (after cleanup)

```
src/
  app/
    (app)/
      layout.tsx                         ✅ KEEP
      admin/
        page.tsx                         ✅ KEEP  
        programs/page.tsx                ✅ KEEP
        programs/[id]/page.tsx           ✅ KEEP
        programs/[id]/builder/[id]/page.tsx ✅ KEEP
        analytics/page.tsx               🆕 CREATE
      user/
        dashboard/page.tsx               ✅ KEEP
        syllabus/page.tsx                ✅ KEEP
        syllabus/[templateId]/page.tsx   ✅ KEEP
        venture/page.tsx                 ✅ KEEP
        venture/VentureBuilderClient.tsx ✅ KEEP (refactor)
        ai-cofounder/page.tsx            ✅ KEEP
        ideas/page.tsx                   ✅ KEEP
        mentors/page.tsx                 ✅ KEEP
        pitch/page.tsx                   ✅ KEEP
        portfolio/page.tsx               🆕 CREATE
        knowledge-hub/page.tsx           🆕 CREATE
      faculty/
        dashboard/page.tsx               ✅ KEEP
        announcements/page.tsx           ✅ KEEP
        students/page.tsx                ✅ KEEP
      venture/                           🗑️ DELETE ENTIRE FOLDER
      syllabus/page.tsx                  🗑️ DELETE (redirect)
      syllabus/[templateId]/page.tsx     ✅ KEEP (actual viewer)
      dashboard/page.tsx                 🗑️ DELETE (redirect)
    actions/
      admin.ts                           ✅ KEEP
      ai.ts                              ✅ KEEP
      faculty.ts                         ✅ KEEP
      programs.ts                        ✅ KEEP
      syllabus.ts                        🔧 MODIFY (add AI V2 trigger)
      venture.ts                         ✅ KEEP
    api/
      applications/route.ts             ✅ KEEP
      webhooks/clerk/route.ts           ✅ KEEP
      admin/applications/route.ts       ✅ KEEP
      admin/applications/[id]/route.ts  ✅ KEEP
      auth/role/route.ts                ✅ KEEP
      auth/role-redirect/route.ts       🆕 CREATE
      user/venture/route.ts             ✅ KEEP
    apply/page.tsx                       ✅ KEEP
    page.tsx                             🔧 MODIFY (fix redirect_url)
    sign-in/[[...sign-in]]/page.tsx      🔧 MODIFY (add afterSignInUrl)
    sign-up/[[...sign-up]]/page.tsx      🔧 MODIFY (add afterSignUpUrl)
  components/
    admin/
      AdminDashboardClient.tsx          ✅ KEEP
      CMSBuilder.tsx                    ✅ KEEP
      ProgramDetailsClient.tsx          ✅ KEEP
      ProgramList.tsx                   ✅ KEEP
      AnalyticsDashboard.jsx            🗑️ DELETE
      ApplicantFormModal.jsx            🗑️ DELETE
      ApplicantProgressPanel.jsx        🗑️ DELETE
      AuditLogTable.jsx                 🗑️ DELETE
      EmailSettingsPanel.jsx            🗑️ DELETE
      IdeaIntelligenceKPI.jsx           🗑️ DELETE
      KnowledgeHubAdmin.jsx             🗑️ DELETE
      LandingPageAdmin.jsx              🗑️ DELETE
      MentorAdminPanel.jsx              🗑️ DELETE
      MentorFormModal.jsx               🗑️ DELETE
      RegionPageAdmin.jsx               🗑️ DELETE
      SyllabusAdmin.jsx                 🗑️ DELETE
      UserAdminPanel.jsx                🗑️ DELETE
      WorkbookAdmin.jsx                 🗑️ DELETE
    auth/
      RoleMismatchRedirect.tsx          🗑️ DELETE (entire folder)
    dashboard/                          🗑️ DELETE ENTIRE FOLDER
      QuickActions.tsx
      VentureScoreCard.tsx
    faculty/
      AnnouncementsClient.tsx           ✅ KEEP
      StudentsClient.tsx                ✅ KEEP
    layout/
      Sidebar.tsx                       ✅ KEEP
      TopBar.tsx                        ✅ KEEP
    onboarding/
      UserOnboarding.tsx                ✅ KEEP
      FacultyOnboarding.tsx             ✅ KEEP
      AdminOnboarding.tsx               ✅ KEEP
      ConfirmationScreen.tsx            ✅ KEEP
      FormField.tsx                     ✅ KEEP (onboarding-specific)
      ProgressBar.tsx                   ✅ KEEP
      SectionA.tsx                      🗑️ DELETE
      SectionB.tsx                      🗑️ DELETE
      SectionC.tsx                      🗑️ DELETE
      SectionAccount.tsx                🗑️ DELETE
    shared/
      FormField.tsx                     ✅ KEEP
    syllabus/
      SyllabusViewer.tsx                ✅ KEEP (canonical)
    ui/
      card.jsx                          ✅ KEEP (used by VentureBuilderClient)
      button.jsx                        ✅ KEEP (used by VentureBuilderClient)
      tabs.jsx                          ✅ KEEP (used by VentureBuilderClient)
      textarea.jsx                      ✅ KEEP (used by VentureBuilderClient)
      progress.jsx                      ✅ KEEP
      sidebar.jsx                       ✅ KEEP (check if used)
      [all others]                      🗑️ DELETE (44 unused files)
    user/
      SyllabusViewer.tsx                🗑️ DELETE (identical duplicate)
    venture/                            🗑️ DELETE ENTIRE FOLDER (if any)
  lib/
    db/supabase.ts                      ✅ KEEP
  middleware.ts                         🔧 MODIFY (add /apply to public routes)
```

---

## TOTAL DELETIONS SUMMARY

| Category | Files to Delete | Approximate Size Saved |
|---|---|---|
| Admin `.jsx` beta components | 14 files | ~175KB |
| Old admin `AdminApprovalsClient.tsx` | 1 file | ~4KB |
| Old onboarding sections | 4 files | ~30KB |
| Dashboard folder | 2 files | ~2.5KB |
| Auth folder | 1 file | ~2KB |
| Duplicate `user/SyllabusViewer.tsx` | 1 file | ~11KB |
| Old `venture/` redirect folder | 2 files | ~13KB |
| Old `syllabus/page.tsx` redirect | 1 file | ~0.2KB |
| Old `dashboard/page.tsx` redirect | 1 file | ~0.2KB |
| Unused UI `.jsx` components | 44 files | ~90KB |
| **TOTAL** | **~71 files** | **~330KB** |

---

> [!IMPORTANT]
> **Order matters:** Delete files FIRST (Step 1), then refactor VentureBuilderClient to remove shadcn deps (Step 2), THEN delete UI files (Step 3). If you delete UI files before refactoring, VentureBuilderClient will break.

> [!WARNING]
> **Do NOT delete `(app)/syllabus/[templateId]/page.tsx`** — it serves the actual workbook viewer. Only delete `(app)/syllabus/page.tsx` (the pure redirect).

> [!NOTE]
> **`ui/sidebar.jsx`** — verify before deleting. The `Sidebar.tsx` component may import from it. If it does, keep it.
