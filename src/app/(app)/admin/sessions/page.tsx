import React from 'react';
import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { supabase } from '@/lib/db/supabase';
import { getAllSessionsAdminAction } from '@/modules/admin/actions';
import AdminSessionsClient from '@/modules/admin/components/AdminSessionsClient';

export default async function AdminSessionsPage() {
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');

  const { data: user } = await supabase.from('users').select('role').eq('clerk_id', userId).single();
  if (!user || user.role !== 'admin') redirect('/?error=mismatch&expected=admin');

  const { sessions, stats } = await getAllSessionsAdminAction();

  return (
    <div className="p-6">
      <AdminSessionsClient sessions={sessions} stats={stats} />
    </div>
  );
}
