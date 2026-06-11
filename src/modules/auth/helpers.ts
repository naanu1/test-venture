/**
 * modules/auth/helpers.ts
 *
 * Shared auth utilities used across modules.
 * Wraps Clerk + Supabase user lookup into reusable helpers.
 *
 * Functions:
 * - getAuthenticatedUser() — get Clerk userId + Supabase user record
 * - requireRole(role)      — get user record and throw if wrong role
 */
import { cache } from 'react';
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';

export type UserRecord = {
  id: string;
  clerk_id: string;
  full_name: string | null;
  email: string;
  role: 'user' | 'admin' | 'faculty';
  approval_status: 'pending' | 'approved' | 'rejected';
  onboarding_completed: boolean;
};

/**
 * Get the currently signed-in user's Supabase record.
 * Returns null if not signed in or not yet synced.
 */
export async function getAuthenticatedUser(): Promise<UserRecord | null> {
  return getCachedAuthenticatedUser();
}

const getCachedAuthenticatedUser = cache(async (): Promise<UserRecord | null> => {
  const { userId } = await auth();
  if (!userId) return null;

  const { data } = await supabase
    .from('users')
    .select('id, clerk_id, full_name, email, role, approval_status, onboarding_completed')
    .eq('clerk_id', userId)
    .single();

  return data as UserRecord | null;
});

/**
 * Get the user and throw if they don't have the required role.
 * Use this inside Server Actions that need role protection.
 */
export async function requireRole(requiredRole: 'admin' | 'faculty' | 'user'): Promise<UserRecord> {
  const user = await getAuthenticatedUser();
  if (!user) throw new Error('Unauthorized');
  if (user.role !== requiredRole) throw new Error(`Forbidden: requires ${requiredRole} role`);
  return user;
}

/**
 * Get the user and throw if not signed in (any role accepted).
 */
export async function requireAuth(): Promise<UserRecord> {
  const user = await getAuthenticatedUser();
  if (!user) throw new Error('Unauthorized');
  return user;
}
