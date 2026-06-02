/**
 * app/(app)/faculty/students/page.tsx
 * 
 * Faculty Student Performance Monitoring — server + client hybrid.
 * Lists all students in faculty's programs with workbook progress and AI scores.
 * If faculty has can_review_workbooks permission, shows "Mark Reviewed" button.
 */
import React from 'react';
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';
import { redirect } from 'next/navigation';
import { getMyStudentsAction, getWorkbooksForReviewAction } from '@/app/actions/faculty';
import StudentsClient from '@/components/faculty/StudentsClient';

export default async function FacultyStudentsPage() {
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');
  const { data: user } = await supabase.from('users').select('role').eq('clerk_id', userId).single();
  if (!user || user.role !== 'faculty') redirect('/');

  const [studentsRes, pendingWorkbooksRes] = await Promise.allSettled([
    getMyStudentsAction(),
    getWorkbooksForReviewAction(),
  ]);

  return (
    <StudentsClient
      students={studentsRes.status === 'fulfilled' ? studentsRes.value : []}
      pendingWorkbooks={pendingWorkbooksRes.status === 'fulfilled' ? pendingWorkbooksRes.value : []}
    />
  );
}
