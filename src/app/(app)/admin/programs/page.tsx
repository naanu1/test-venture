import React from 'react';
import { getProgramsAction } from '@/app/actions/programs';
import ProgramList from '@/components/admin/ProgramList';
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

  const programs = await getProgramsAction();

  return (
    <div className="space-y-6 max-w-6xl mx-auto p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Program Builder</h1>
          <p className="text-gray-500">Create and manage accelerator programs and courses.</p>
        </div>
      </div>

      <ProgramList initialPrograms={programs} />
    </div>
  );
}
