/**
 * Admin Dashboard — platform overview
 */
import React from 'react';
import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { supabase } from '@/lib/db/supabase';
import AdminDashboardOverviewClient from '@/modules/admin/components/AdminDashboardOverviewClient';
import { getAdminStatsAction, getPendingUsersAction, getProgramProgressAction } from '@/modules/admin/actions';

export default async function AdminPage() {
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');

  const { data: user } = await supabase
    .from('users')
    .select('role, full_name')
    .eq('clerk_id', userId)
    .single();

  if (!user || user.role !== 'admin') redirect('/?error=mismatch&expected=admin');

  const [stats, pendingUsers, programs] = await Promise.all([
    getAdminStatsAction(),
    getPendingUsersAction(),
    getProgramProgressAction(),
  ]);

  const programSummaries = programs.map(p => ({
    id: p.id,
    name: p.name,
    students: p.stats.students,
    syllabusName: (p.syllabus as any)?.name,
    completionPct: p.stats.avgCompletionPct,
  }));

  return (
    <div className="p-6">
      <AdminDashboardOverviewClient
      adminName={user.full_name || 'Admin'}
      stats={stats}
      pendingUsers={pendingUsers}
      programSummaries={programSummaries}
    />
    </div>
  );
}
