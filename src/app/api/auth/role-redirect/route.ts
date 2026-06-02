import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';

const ROLE_DASHBOARD: Record<string, string> = {
  admin: '/admin',
  user: '/user/dashboard',
  faculty: '/faculty/dashboard',
};

const ROLE_SETUP_PATH: Record<string, string> = {
  admin: '/admin-setup',
  user: '/apply?role=student',
  faculty: '/apply?role=faculty',
  student: '/apply?role=student',
};

export async function GET(req: Request) {
  try {
    const { userId } = await auth();
    const url = new URL(req.url);
    const requestedRole = url.searchParams.get('role');

    if (!userId) {
      return NextResponse.redirect(new URL('/sign-in', req.url));
    }

    const { data: user } = await supabase
      .from('users')
      .select('role')
      .eq('clerk_id', userId)
      .single();

    if (!user || !user.role) {
      if (requestedRole && ROLE_SETUP_PATH[requestedRole]) {
        return NextResponse.redirect(new URL(ROLE_SETUP_PATH[requestedRole], req.url));
      }
      return NextResponse.redirect(new URL('/?error=missing_role', req.url));
    }

    const dbRoleExpected = requestedRole === 'student' ? 'user' : requestedRole;

    if (requestedRole && user.role !== dbRoleExpected) {
      // Role mismatch — redirect them to their ACTUAL dashboard instead of an error page
      const actualDashboard = ROLE_DASHBOARD[user.role] || '/user/dashboard';
      return NextResponse.redirect(new URL(actualDashboard, req.url));
    }

    const dashboardUrl = ROLE_DASHBOARD[user.role] || '/user/dashboard';
    return NextResponse.redirect(new URL(dashboardUrl, req.url));
  } catch (err) {
    return NextResponse.redirect(new URL('/?error=server_error', req.url));
  }
}
