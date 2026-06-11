import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';
import { redirect, notFound } from 'next/navigation';
import { getFacultyProgramOverviewAction } from '@/modules/faculty/actions';
import SyllabusDayView from '@/modules/user/components/SyllabusDayView';

export default async function FacultyProgramDayViewPage({
  params,
}: {
  params: Promise<{ programId: string; dayId: string }>;
}) {
  const { programId, dayId } = await params;
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');

  const { data: user } = await supabase.from('users').select('role').eq('clerk_id', userId).single();
  if (!user || user.role !== 'faculty') redirect('/');

  try {
    const overview = await getFacultyProgramOverviewAction(programId);
    const moduleData = overview.modules.find((m: { id: string }) => m.id === dayId);
    if (!moduleData) notFound();

    const dayIndex = overview.modules.findIndex((m: { id: string }) => m.id === dayId);
    const nextModuleId = dayIndex >= 0 && dayIndex < overview.modules.length - 1
      ? overview.modules[dayIndex + 1].id
      : null;
    const previewBase = `/faculty/programs/${programId}/view`;

    return (
      <div className="max-w-5xl mx-auto p-6">
        <Link href={previewBase} className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to syllabus overview
        </Link>
        <SyllabusDayView
          program={overview.program}
          moduleData={moduleData}
          nextModuleId={nextModuleId}
          previewBase={previewBase}
          previewBanner="Faculty view — same day content students see."
        />
      </div>
    );
  } catch {
    notFound();
  }
}
