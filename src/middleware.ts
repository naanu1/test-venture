/**
 * middleware.ts
 * 
 * Clerk authentication middleware.
 * Protects all platform routes. Public routes are the landing page and auth pages only.
 * Webhook endpoint is always public (no Clerk session on webhook calls).
 */
import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

const isPublicRoute = createRouteMatcher([
  '/',
  '/sign-in(.*)',
  '/sign-up(.*)',
  '/api/webhooks(.*)',
  '/apply(.*)',
  '/api/auth/role-redirect(.*)',
  '/admin-setup(.*)',
  '/api/auth/admin-setup-api(.*)',
]);

export default clerkMiddleware(async (auth, req) => {
  if (!isPublicRoute(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
};
