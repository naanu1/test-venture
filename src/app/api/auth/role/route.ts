/**
 * api/auth/role/route.ts
 * 
 * Secure API endpoint to check the current signed-in user's role from DB.
 * Called by the landing page "Returning User" button to verify role before redirect.
 * Returns: { role: string | null }
 */
import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ role: null });
    }

    const { data: user } = await supabase
      .from('users')
      .select('role, approval_status, onboarding_completed')
      .eq('clerk_id', userId)
      .single();

    if (!user) {
      return NextResponse.json({ role: null });
    }

    return NextResponse.json({
      role: user.role,
      approval_status: user.approval_status,
      onboarding_completed: user.onboarding_completed,
    });
  } catch {
    return NextResponse.json({ role: null });
  }
}
