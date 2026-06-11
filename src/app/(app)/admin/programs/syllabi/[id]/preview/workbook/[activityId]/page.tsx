import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { getSyllabusByIdAction } from '@/modules/admin/actions/syllabus';
import { syllabusDayToModule } from '@/modules/admin/lib/syllabusPreview';
import WorkbookActivityView from '@/modules/user/components/WorkbookActivityView';
import { redirect, notFound } from 'next/navigation';
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';

export default async function SyllabusPreviewWorkbookPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string; activityId: string }>;
  searchParams: Promise<{ dayId?: string }>;
}) {
  const { id, activityId } = await params;
  const { dayId } = await searchParams;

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
  const day = (syllabus.days || []).find(d => d.id === dayId);
  if (!day) notFound();

  const activities = day.activities || [];
  const activityIndex = activities.findIndex(a => a.id === activityId);
  const activity = activityIndex >= 0 ? activities[activityIndex] : null;
  if (!activity) notFound();

  const moduleData = syllabusDayToModule(day, syllabus);
  const nextActivityId =
    activityIndex < activities.length - 1 ? activities[activityIndex + 1].id : null;
  const previewBase = `/admin/programs/syllabi/${id}/preview`;
  const dayPreviewHref = `${previewBase}/days/${dayId}`;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <Link
        href={dayPreviewHref}
        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 mb-4"
      >
        <ArrowLeft className="w-4 h-4" /> Back to day preview
      </Link>
      <WorkbookActivityView
        program={{ name: syllabus.name }}
        moduleData={moduleData}
        activity={activity}
        dayNumber={day.day_number}
        activityIndex={activityIndex}
        totalActivities={activities.length}
        nextActivityId={nextActivityId}
        previewMode
        dayBackHref={dayPreviewHref}
        nextActivityHref={
          nextActivityId
            ? `${previewBase}/workbook/${nextActivityId}?dayId=${dayId}`
            : null
        }
      />
    </div>
  );
}
