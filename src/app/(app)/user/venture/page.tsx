import React from 'react';
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';
import VentureBuilderClient from '@/modules/user/components/VentureBuilderClient';
import { redirect } from 'next/navigation';

export default async function VentureBuilderPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');

  const params = await searchParams;
  const initialTab = params.tab;

  const { data: user } = await supabase
    .from('users')
    .select('id')
    .eq('clerk_id', userId)
    .single();

  if (!user) return null;

  const { data: venture } = await supabase
    .from('ventures')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  const { data: application } = await supabase
    .from('applications')
    .select('idea_data, work_experience, city, country')
    .eq('user_id', user.id)
    .order('submitted_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  return (
    <VentureBuilderClient initialVenture={venture} initialTab={initialTab} application={application} />
  );
}
