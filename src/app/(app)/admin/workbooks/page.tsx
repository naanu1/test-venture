import React from 'react';
import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { supabase } from '@/lib/db/supabase';
import AdminWorkbooksClient from '@/modules/admin/components/AdminWorkbooksClient';
import { getAllWorkbooksAdminAction } from '@/modules/admin/actions';

export default async function AdminWorkbooksPage() {
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');

  const { data: user } = await supabase.from('users').select('role').eq('clerk_id', userId).single();
  if (!user || user.role !== 'admin') redirect('/?error=mismatch&expected=admin');

  const { workbooks, summary } = await getAllWorkbooksAdminAction();

  return (
    <div className="p-6">
      <AdminWorkbooksClient workbooks={workbooks} summary={summary} />
    </div>
  );
}
