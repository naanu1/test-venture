import React from 'react';
import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { supabase } from '@/lib/db/supabase';
import AdminProgramProgressClient from '@/modules/admin/components/AdminProgramProgressClient';
import { getProgramProgressAction } from '@/modules/admin/actions';

export default async function AdminProgramProgressPage() {
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');

  const { data: user } = await supabase.from('users').select('role').eq('clerk_id', userId).single();
  if (!user || user.role !== 'admin') redirect('/?error=mismatch&expected=admin');

  const programs = await getProgramProgressAction();

  return (
    <div className="p-6">
      <AdminProgramProgressClient programs={programs} />
    </div>
  );
}
