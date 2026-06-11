# modules/auth/

Auth utilities for the Venture School platform.

## Files

- **helpers.ts** — Shared auth utilities
  - `getAuthenticatedUser()` — get Clerk userId + Supabase user record in one call
  - `requireRole(role)` — throws if user doesn't have required role (use in server actions)
  - `requireAuth()` — throws if not signed in (any role)

## Usage in Server Actions

Instead of repeating the auth check pattern everywhere:
```ts
// BEFORE (old pattern repeated in every action)
const { userId } = await auth();
if (!userId) throw new Error('Unauthorized');
const { data: user } = await supabase.from('users').select('id, role').eq('clerk_id', userId).single();
if (!user || user.role !== 'admin') throw new Error('Forbidden');

// AFTER (clean, 1 line)
const user = await requireRole('admin');
```

## Auth Flow

1. User signs up via Clerk
2. Clerk webhook fires → `api/webhooks/clerk/route.ts` creates row in `users` table
3. User completes onboarding → `modules/onboarding/actions.ts` updates `role`, `approval_status`
4. Admin approves → `modules/admin/actions.ts` sets `approval_status = 'approved'`
5. `app/(app)/layout.tsx` uses `getAuthenticatedUser()` to gate access
