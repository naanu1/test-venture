import React from 'react';
import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { supabase } from '@/lib/db/supabase';
import AdminVenturesClient from '@/modules/admin/components/AdminVenturesClient';
import { getAllVenturesAdminAction } from '@/modules/admin/actions';

export default async function AdminVenturesPage() {
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');

  const { data: user } = await supabase.from('users').select('role').eq('clerk_id', userId).single();
  if (!user || user.role !== 'admin') redirect('/?error=mismatch&expected=admin');

  const ventures = await getAllVenturesAdminAction();

  return (
    <div className="p-6">
      <AdminVenturesClient ventures={ventures} />
    </div>
  );
}
