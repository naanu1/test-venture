/**
 * app/(app)/faculty/students/page.tsx
 */
import React, { Suspense } from 'react';
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';
import { redirect } from 'next/navigation';
import { getMyStudentsAction, getStudentWorkbooksMonitoringAction } from '@/modules/faculty/actions';
import StudentsClient from '@/modules/faculty/components/StudentsClient';

function StudentsLoading() {
  return <div className="py-16 text-center text-gray-400 text-sm">Loading students...</div>;
}

export default async function FacultyStudentsPage() {
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');
  const { data: user } = await supabase.from('users').select('role').eq('clerk_id', userId).single();
  if (!user || user.role !== 'faculty') redirect('/');

  const [studentsRes, workbooksRes] = await Promise.allSettled([
    getMyStudentsAction(),
    getStudentWorkbooksMonitoringAction(),
  ]);

  return (
    <Suspense fallback={<StudentsLoading />}>
      <StudentsClient
        students={studentsRes.status === 'fulfilled' ? studentsRes.value : []}
        monitoredWorkbooks={workbooksRes.status === 'fulfilled' ? workbooksRes.value : []}
      />
    </Suspense>
  );
}
