# app/

Thin routing shell. Pages here are 5-30 lines max.

Route groups:
- (auth)/       ? Sign-in, Sign-up (Clerk UI)
- (app)/        ? All protected dashboard routes (requires auth)

API routes:
- api/webhooks/clerk/  ? Clerk to Supabase user sync
- api/auth/            ? Role checking and redirects

