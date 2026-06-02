import React from 'react';
import { getStudentProgramAction, getModuleDetailsAction, getStudentSubmissionAction } from '@/app/actions/syllabus';
import SyllabusViewer from '@/components/syllabus/SyllabusViewer';
import { redirect } from 'next/navigation';
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';

export default async function ClassroomPage({ params }: { params: Promise<{ templateId: string }> }) {
  const { templateId } = await params;
  
  const { userId } = await auth();
  if (!userId) return null;

  const { data: user } = await supabase
    .from('users')
    .select('role')
    .eq('clerk_id', userId)
    .single();

  if (!user || user.role !== 'user') {
    redirect('/?error=mismatch&expected=student');
  }

  const program = await getStudentProgramAction();
  if (!program) {
    redirect('/user/syllabus');
  }

  const moduleData = await getModuleDetailsAction(templateId);
  const submissionData = await getStudentSubmissionAction(templateId);

  // Security check: ensure the module belongs to the program the student is enrolled in
  if (!moduleData || moduleData.program_id !== program.id) {
    redirect('/user/syllabus');
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      <SyllabusViewer 
        program={program} 
        moduleData={moduleData} 
        submissionData={submissionData} 
      />
    </div>
  );
}
