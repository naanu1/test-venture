import React from 'react';
import { getProgramsAction } from '@/modules/programs/actions';
import { getSyllabiAction } from '@/modules/admin/actions/syllabus';
import ManageProgramsClient from '@/modules/admin/components/ManageProgramsClient';
import { redirect } from 'next/navigation';
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';

export default async function AdminProgramsPage() {
  const { userId } = await auth();
  if (!userId) return null;

  const { data: user } = await supabase
    .from('users')
    .select('role')
    .eq('clerk_id', userId)
    .single();

  if (!user || user.role !== 'admin') {
    redirect('/?error=mismatch&expected=admin');
  }

  const [programs, syllabi] = await Promise.all([
    getProgramsAction(),
    getSyllabiAction(),
  ]);

  return (
    <div className="max-w-7xl mx-auto p-6">
      <ManageProgramsClient initialPrograms={programs} initialSyllabi={syllabi} />
    </div>
  );
}
