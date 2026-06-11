import React from 'react';
import { getSyllabusByIdAction } from '@/modules/admin/actions/syllabus';
import SyllabusDayEditorClient from '@/modules/admin/components/SyllabusDayEditorClient';
import { redirect } from 'next/navigation';
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';

export default async function SyllabusDayEditorPage({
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
  const day = syllabus.days?.find(d => d.id === dayId);

  if (!day) {
    return <div className="p-6">Day not found</div>;
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <SyllabusDayEditorClient syllabus={syllabus} initialDay={day} />
    </div>
  );
}
