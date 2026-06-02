import React from 'react';
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';
import VentureBuilderClient from './VentureBuilderClient';
import { redirect } from 'next/navigation';

export default async function VentureBuilderPage() {
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');

  // Secure Server-Side Data Fetching
  const { data: user } = await supabase
    .from('users')
    .select('id')
    .eq('clerk_id', userId)
    .single();

  if (!user) return null;

  // Fetch the venture
  const { data: venture } = await supabase
    .from('ventures')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  // If no venture exists, we might need a blank state, but usually
  // an application triggers a venture creation. For now, pass null if none.
  
  return (
    <VentureBuilderClient initialVenture={venture} />
  );
}
