import React from 'react';
import {
  getStudentProgramAction,
  getModuleDetailsAction,
  getStudentSubmissionAction,
  getSyllabusModulesAction,
} from '@/modules/user/actions/syllabus';
import SyllabusDayView from '@/modules/user/components/SyllabusDayView';
import SyllabusViewer from '@/modules/user/components/SyllabusViewer';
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

  if (!moduleData || moduleData.program_id !== program.id) {
    redirect('/user/syllabus');
  }

  const sd = moduleData.syllabus_data || {};
  const hasRichActivities = Array.isArray(sd.activities) && sd.activities.length > 0;

  if (hasRichActivities) {
    const allModules = await getSyllabusModulesAction(program.id);
    const currentIdx = allModules.findIndex(m => m.id === templateId);
    const nextModuleId = currentIdx >= 0 && currentIdx < allModules.length - 1
      ? allModules[currentIdx + 1].id
      : null;

    return (
      <div className="max-w-5xl mx-auto p-6">
        <SyllabusDayView
          program={program}
          moduleData={moduleData}
          nextModuleId={nextModuleId}
        />
      </div>
    );
  }

  const submissionData = await getStudentSubmissionAction(templateId);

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
