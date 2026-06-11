import React from 'react';
import {
  getStudentProgramAction,
  getModuleDetailsAction,
  getStudentSubmissionAction,
} from '@/modules/user/actions/syllabus';
import WorkbookActivityView from '@/modules/user/components/WorkbookActivityView';
import { redirect } from 'next/navigation';
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';

export default async function WorkbookActivityPage({
  params,
}: {
  params: Promise<{ templateId: string; activityId: string }>;
}) {
  const { templateId, activityId } = await params;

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
  if (!program) redirect('/user/syllabus');

  const moduleData = await getModuleDetailsAction(templateId);
  if (!moduleData || moduleData.program_id !== program.id) {
    redirect('/user/syllabus');
  }

  const sd = moduleData.syllabus_data || {};
  const activities: any[] = sd.activities || [];
  const activityIndex = activities.findIndex(a => a.id === activityId);
  const activity = activityIndex >= 0 ? activities[activityIndex] : null;

  if (!activity) {
    redirect(`/user/syllabus/${templateId}`);
  }

  const nextActivityId =
    activityIndex < activities.length - 1 ? activities[activityIndex + 1].id : null;

  const submissionData = await getStudentSubmissionAction(templateId, activityId);

  return (
    <div className="max-w-4xl mx-auto p-6">
      <WorkbookActivityView
        program={program}
        moduleData={moduleData}
        activity={activity}
        dayNumber={moduleData.day_number}
        activityIndex={activityIndex}
        totalActivities={activities.length}
        nextActivityId={nextActivityId}
        submissionData={submissionData}
        submissionStatus={submissionData?.status}
      />
    </div>
  );
}
