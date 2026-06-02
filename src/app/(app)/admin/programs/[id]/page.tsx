import React from 'react';
import { getProgramByIdAction, getWorkbookTemplatesAction } from '@/app/actions/programs';
import ProgramDetailsClient from '@/components/admin/ProgramDetailsClient';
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

  const program = await getProgramByIdAction(id);
  const templates = await getWorkbookTemplatesAction(id);

  if (!program) {
    return <div>Program not found</div>;
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto p-6">
      <ProgramDetailsClient program={program} initialTemplates={templates} />
    </div>
  );
}
