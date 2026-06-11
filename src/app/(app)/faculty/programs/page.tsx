/**
 * app/(app)/faculty/programs/page.tsx
 * Faculty programme progress — syllabus structure and student stats.
 */
import React from 'react';
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';
import { redirect } from 'next/navigation';
import { getFacultyProgramsProgressAction } from '@/modules/faculty/actions';
import FacultyProgramsClient from '@/modules/faculty/components/FacultyProgramsClient';

export default async function FacultyProgramsPage() {
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');

  const { data: user } = await supabase.from('users').select('role').eq('clerk_id', userId).single();
  if (!user || user.role !== 'faculty') redirect('/');

  const programs = await getFacultyProgramsProgressAction();

  return <FacultyProgramsClient programs={programs} />;
}
