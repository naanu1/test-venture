import React from 'react';
import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { supabase } from '@/lib/db/supabase';
import { getFacultyManagementDataAction } from '@/modules/admin/actions';
import AdminFacultyClient from '@/modules/admin/components/AdminFacultyClient';

export default async function AdminFacultyPage() {
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');

  const { data: user } = await supabase
    .from('users')
    .select('role')
    .eq('clerk_id', userId)
    .single();

  if (!user || user.role !== 'admin') {
    redirect('/?error=mismatch&expected=admin');
  }

  const { faculty, programs, studentsByProgram } = await getFacultyManagementDataAction();

  return (
    <div className="p-6">
      <AdminFacultyClient
        faculty={faculty}
        programs={programs}
        studentsByProgram={studentsByProgram}
      />
    </div>
  );
}
