import React from 'react';
import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { supabase } from '@/lib/db/supabase';
import AdminManageUsersClient from '@/modules/admin/components/AdminManageUsersClient';
import { getAllMembersAction, getPendingUsersAction } from '@/modules/admin/actions';

export default async function AdminUsersPage() {
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');

  const { data: user } = await supabase
    .from('users')
    .select('role')
    .eq('clerk_id', userId)
    .single();

  if (!user || user.role !== 'admin') redirect('/?error=mismatch&expected=admin');

  const [members, pendingUsers] = await Promise.all([
    getAllMembersAction(),
    getPendingUsersAction(),
  ]);

  return (
    <div className="p-6">
      <AdminManageUsersClient members={members} pendingUsers={pendingUsers} />
    </div>
  );
}
