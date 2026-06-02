/**
 * app/(app)/admin/page.tsx
 * 
 * Admin main dashboard — server component.
 * Fetches pending applications and renders AdminDashboardClient.
 * Admin-only: redirects non-admins.
 */
import React from 'react';
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';
import { redirect } from 'next/navigation';
import AdminDashboardClient from '@/components/admin/AdminDashboardClient';
import { getPendingUsersAction, getAllUsersAction } from '@/app/actions/admin';

export default async function AdminPage() {
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');

  // Verify admin role
  const { data: user } = await supabase
    .from('users')
    .select('role, full_name')
    .eq('clerk_id', userId)
    .single();

  if (!user || user.role !== 'admin') {
    redirect('/?error=mismatch&expected=admin');
  }

  const [pendingUsers, allUsers, workbooksRes] = await Promise.allSettled([
    getPendingUsersAction(),
    getAllUsersAction(),
    supabase.from('workbooks').select('id, status, day_number, activity_name, created_at, updated_at, sections_data, users(full_name, email), workbook_templates(title, day_number)').order('created_at', { ascending: false })
  ]);

  const pending = pendingUsers.status === 'fulfilled' ? pendingUsers.value : [];
  const users = allUsers.status === 'fulfilled' ? allUsers.value : [];
  const workbooks = workbooksRes.status === 'fulfilled' ? workbooksRes.value.data || [] : [];

  // Quick stats
  const studentCount = users.filter((u: any) => u.role === 'user').length;
  const facultyCount = users.filter((u: any) => u.role === 'faculty').length;
  const pendingCount = pending.length;

  return (
    <AdminDashboardClient
      adminName={user.full_name || 'Admin'}
      pendingUsers={pending}
      allUsers={users}
      workbooks={workbooks}
      stats={{ students: studentCount, faculty: facultyCount, pending: pendingCount }}
    />
  );
}
