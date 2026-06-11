import React from 'react';
import { getSyllabusByIdAction } from '@/modules/admin/actions/syllabus';
import WorkbookEditorClient from '@/modules/admin/components/WorkbookEditorClient';
import { redirect } from 'next/navigation';
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';

export default async function WorkbookEditorPage({
  params,
}: {
  params: Promise<{ id: string; activityId: string }>;
}) {
  const { id, activityId } = await params;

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

  const syllabus = await getSyllabusByIdAction(id);
  let activity = null;
  let day = null;

  for (const d of syllabus.days || []) {
    const found = d.activities?.find(a => a.id === activityId);
    if (found) {
      activity = found;
      day = d;
      break;
    }
  }

  if (!activity || !day) {
    return <div className="p-6">Activity not found</div>;
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <WorkbookEditorClient
        syllabusId={syllabus.id}
        dayId={day.id}
        dayTitle={day.title}
        dayNumber={day.day_number}
        initialActivity={activity}
      />
    </div>
  );
}
