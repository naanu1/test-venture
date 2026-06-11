import React from 'react';
import { redirect } from 'next/navigation';
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';
import { getStudentProgramAction, getSyllabusProgressAction } from '@/modules/user/actions/syllabus';
import SyllabusHubClient from '@/modules/user/components/SyllabusHubClient';
import { BookOpen } from 'lucide-react';

export default async function SyllabusHubPage() {
  const { userId } = await auth();
  if (!userId) return null;

  const { data: user } = await supabase
    .from('users')
    .select('id, role')
    .eq('clerk_id', userId)
    .single();

  if (!user || user.role !== 'user') redirect('/?error=mismatch&expected=student');

  const program = await getStudentProgramAction();
  if (!program) {
    return (
      <div className="max-w-4xl mx-auto p-6 flex flex-col items-center justify-center min-h-[60vh] text-center">
        <BookOpen className="w-12 h-12 text-gray-300 mb-4" />
        <h1 className="text-xl font-bold text-gray-900 mb-2">No Active Program</h1>
        <p className="text-gray-500">You are not enrolled in a program yet.</p>
      </div>
    );
  }

  const progress = await getSyllabusProgressAction(program.id);

  return (
    <div className="p-6">
      <SyllabusHubClient
        programName={program.name}
        progressPercent={progress.percentComplete}
        approvedCount={progress.approvedCount}
        totalActivities={progress.totalActivities}
      />
    </div>
  );
}
