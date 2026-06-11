import React from 'react';
import { redirect } from 'next/navigation';
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';
import { getStudentProgramAction, getSyllabusProgressAction } from '@/modules/user/actions/syllabus';
import SyllabusCompleteClient from '@/modules/user/components/SyllabusCompleteClient';

export default async function SyllabusCompletePage() {
  const { userId } = await auth();
  if (!userId) return null;

  const { data: user } = await supabase.from('users').select('id, role').eq('clerk_id', userId).single();
  if (!user || user.role !== 'user') redirect('/?error=mismatch&expected=student');

  const program = await getStudentProgramAction();
  if (!program) redirect('/user/syllabus');

  const progress = await getSyllabusProgressAction(program.id);

  return (
    <div className="p-6">
      <SyllabusCompleteClient days={progress.days} progressPercent={progress.percentComplete} />
    </div>
  );
}
