import React from 'react';
import { getProgramByIdAction, getWorkbookTemplatesAction } from '@/modules/programs/actions';
import { getSyllabiAction } from '@/modules/admin/actions/syllabus';
import ManageProgramDetailClient from '@/modules/admin/components/ManageProgramDetailClient';
import { redirect } from 'next/navigation';
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';

export default async function ProgramManagementPage({ params }: { params: Promise<{ id: string }> }) {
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

  const [program, templates, syllabi] = await Promise.all([
    getProgramByIdAction(id),
    getWorkbookTemplatesAction(id),
    getSyllabiAction(),
  ]);

  if (!program) {
    return <div className="p-6">Program not found</div>;
  }

  return (
    <div className="max-w-5xl mx-auto p-6">
      <ManageProgramDetailClient
        program={program}
        syllabi={syllabi}
        templateCount={templates.length}
      />
    </div>
  );
}
