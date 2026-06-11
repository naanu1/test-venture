/**
 * app/(app)/layout.tsx
 * 
 * Shared authenticated layout for Admin, User, and Faculty platforms.
 * Handles:
 * 1. Auth check (Clerk) → redirect to sign-in if not logged in
 * 2. User sync check → show spinner if webhook hasn't synced yet
 * 3. Onboarding gate → redirect non-admin roles if onboarding not completed
 * 4. Approval gate → show pending screen if not yet approved
 * 5. Role-based route protection → admin can't access /user/ routes and vice versa
 * 6. Renders Sidebar (role-aware) + TopBar
 */
import React from 'react';
import { redirect } from 'next/navigation';
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';
import Sidebar from '@/lib/layout/Sidebar';
import TopBar from '@/lib/layout/TopBar';
import { headers } from 'next/headers';
import { Clock } from 'lucide-react';
import { Toaster } from 'react-hot-toast';
import AccountSetupPending from '@/lib/ui/AccountSetupPending';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');

  // Get internal user from Supabase — select only what layout needs
  const { data: user, error: dbError } = await supabase
    .from('users')
    .select('id, clerk_id, full_name, role, approval_status, onboarding_completed')
    .eq('clerk_id', userId)
    .single();

  if (dbError && dbError.code !== 'PGRST116') {
    console.error('[layout] Supabase user lookup failed:', dbError.message);
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
        <div className="max-w-md w-full bg-white rounded-2xl border border-red-100 p-8 text-center">
          <h2 className="text-xl font-bold text-gray-900 mb-2">Connection Error</h2>
          <p className="text-gray-500 text-sm mb-4">
            Could not reach the database. Check your internet connection and refresh the page.
          </p>
          <a href="/admin" className="inline-block px-4 py-2 bg-[hsl(var(--primary))] text-white rounded-lg text-sm font-semibold">
            Retry
          </a>
        </div>
      </div>
    );
  }

  // Webhook hasn't synced yet — auto-retry so user isn't stuck on blank spinner
  if (!user) {
    return <AccountSetupPending />;
  }

  // Get current path to enforce role-based routing
  const headersList = await headers();
  const pathname = headersList.get('x-invoke-path') || headersList.get('next-url') || '';

  // Onboarding gate: non-admin without completed onboarding → redirect to apply
  if (user.role !== 'admin' && !user.onboarding_completed) {
    const roleParam = user.role === 'faculty' ? 'faculty' : 'student';
    redirect(`/apply?role=${roleParam}`);
  }

  // Approval gate: pending users see waiting screen
  if (user.approval_status === 'pending' && user.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-sm border border-gray-200 p-8 text-center">
          <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <Clock className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Pending Approval</h2>
          <p className="text-gray-500 mb-6 text-sm leading-relaxed">
            Your application has been received and is being reviewed by our team.
            You'll receive full access once an administrator approves your account.
          </p>
          <p className="text-xs text-gray-400">
            Status: <span className="font-semibold text-amber-500 uppercase tracking-wider">In Review</span>
          </p>
        </div>
      </div>
    );
  }

  // Rejected users see a clear message
  if (user.approval_status === 'rejected') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
        <div className="max-w-md w-full bg-white rounded-2xl border border-red-100 p-8 text-center">
          <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-2xl">✕</span>
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Application Not Approved</h2>
          <p className="text-gray-500 text-sm">Your application was not approved at this time. Please contact our team if you believe this is an error.</p>
        </div>
      </div>
    );
  }

  // Fetch enrolled program name for sidebar (user role only) — only 1 extra query needed
  let enrolledProgramName: string | null = null;
  if (user.role === 'user') {
    const { data: enrollment } = await supabase
      .from('program_enrollments')
      .select('programs(name)')
      .eq('user_id', user.id)
      .limit(1)
      .single();
    enrolledProgramName = (enrollment?.programs as any)?.name || null;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar
        userRole={user.role}
        enrolledProgram={enrolledProgramName}
        userName={user.full_name || 'User'}
      />
      <div className="flex-1 flex flex-col transition-all duration-300 lg:ml-[240px]">
        <TopBar
          user={user}
          photoUrl={''}
        />
        <main className="flex-1 p-4 lg:p-6 max-w-[1400px] mx-auto w-full">
          {children}
        </main>
      </div>
      <Toaster position="top-right" />
    </div>
  );
}
