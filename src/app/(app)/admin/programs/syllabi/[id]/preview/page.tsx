import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { getSyllabusByIdAction } from '@/modules/admin/actions/syllabus';
import { buildPreviewMeta, buildPreviewModules } from '@/modules/admin/lib/syllabusPreview';
import SyllabusOverviewClient from '@/modules/user/components/SyllabusOverviewClient';
import { redirect } from 'next/navigation';
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';

export default async function SyllabusPreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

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
  const modules = buildPreviewModules(syllabus);
  const meta = buildPreviewMeta(syllabus);
  const previewBase = `/admin/programs/syllabi/${id}/preview`;

  return (
    <div className="max-w-5xl mx-auto p-6">
      <Link
        href={`/admin/programs/syllabi/${id}`}
        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Back to editor
      </Link>
      <SyllabusOverviewClient
        program={{ name: syllabus.name, description: syllabus.description }}
        modules={modules}
        meta={meta}
        dayLinkPrefix={`${previewBase}/days`}
        previewBanner="Admin preview — this is how students will see the syllabus overview."
      />
    </div>
  );
}
