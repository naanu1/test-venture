import React from 'react';
import { getProgramByIdAction, getWorkbookTemplateByIdAction } from '@/modules/programs/actions';
import CMSBuilder from '@/modules/admin/components/CMSBuilder';
import { redirect } from 'next/navigation';
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';

export default async function CMSBuilderPage({ params }: { params: Promise<{ id: string, templateId: string }> }) {
  const { id, templateId } = await params;
  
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
  const template = await getWorkbookTemplateByIdAction(templateId);

  if (!program || !template) {
    return <div>Module not found</div>;
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <CMSBuilder program={program} template={template} />
    </div>
  );
}
