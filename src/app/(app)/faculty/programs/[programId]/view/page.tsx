import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';
import { redirect, notFound } from 'next/navigation';
import { getFacultyProgramOverviewAction } from '@/modules/faculty/actions';
import SyllabusOverviewClient from '@/modules/user/components/SyllabusOverviewClient';
import FacultySubNav from '@/modules/faculty/components/FacultySubNav';

export default async function FacultyProgramViewPage({
  params,
}: {
  params: Promise<{ programId: string }>;
}) {
  const { programId } = await params;
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');

  const { data: user } = await supabase.from('users').select('role').eq('clerk_id', userId).single();
  if (!user || user.role !== 'faculty') redirect('/');

  try {
    const overview = await getFacultyProgramOverviewAction(programId);
    if (!overview.modules?.length) {
      return (
        <div className="max-w-4xl mx-auto p-6 text-center py-16">
          <p className="text-gray-500">Curriculum is being prepared for this programme.</p>
          <Link href="/faculty/programs" className="text-sm text-[hsl(var(--primary))] mt-4 inline-block">← Back to Programmes</Link>
        </div>
      );
    }

    return (
      <div className="max-w-5xl mx-auto p-6 space-y-6">
        <Link href="/faculty/programs" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900">
          <ArrowLeft className="w-4 h-4" /> Back to Programmes
        </Link>
        <FacultySubNav />
        <SyllabusOverviewClient
          program={overview.program}
          modules={overview.modules}
          meta={overview.meta as any}
          dayLinkPrefix={overview.dayLinkPrefix}
          previewBanner="Faculty view — same curriculum your students follow."
        />
      </div>
    );
  } catch {
    notFound();
  }
}
