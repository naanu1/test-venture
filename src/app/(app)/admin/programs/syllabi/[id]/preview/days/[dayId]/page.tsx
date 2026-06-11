import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { getSyllabusByIdAction } from '@/modules/admin/actions/syllabus';
import { buildPreviewModules, syllabusDayToModule } from '@/modules/admin/lib/syllabusPreview';
import SyllabusDayView from '@/modules/user/components/SyllabusDayView';
import { redirect, notFound } from 'next/navigation';
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';

export default async function SyllabusPreviewDayPage({
  params,
}: {
  params: Promise<{ id: string; dayId: string }>;
}) {
  const { id, dayId } = await params;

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

  const modules = buildPreviewModules(syllabus);
  const moduleData = syllabusDayToModule(day, syllabus);
  const dayIndex = modules.findIndex(m => m.id === dayId);
  const nextModuleId = dayIndex >= 0 && dayIndex < modules.length - 1 ? modules[dayIndex + 1].id : null;
  const previewBase = `/admin/programs/syllabi/${id}/preview`;

  return (
    <div className="max-w-5xl mx-auto p-6">
      <Link
        href={`${previewBase}`}
        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Back to preview
      </Link>
      <SyllabusDayView
        program={{ name: syllabus.name }}
        moduleData={moduleData}
        nextModuleId={nextModuleId}
        previewBase={previewBase}
        previewBanner="Admin preview — this is how students will see this day."
      />
    </div>
  );
}
