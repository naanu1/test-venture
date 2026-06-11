/**
 * app/(app)/faculty/dashboard/page.tsx
 * Faculty main dashboard — server component.
 */
import React from 'react';
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';
import { redirect } from 'next/navigation';
import { getFacultyDashboardDataAction } from '@/modules/faculty/actions';
import FacultyDashboardClient from '@/modules/faculty/components/FacultyDashboardClient';

export default async function FacultyDashboardPage() {
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');

  const { data: user } = await supabase.from('users').select('role').eq('clerk_id', userId).single();
  if (!user || user.role !== 'faculty') redirect('/?error=mismatch&expected=faculty');

  const data = await getFacultyDashboardDataAction();

  return <FacultyDashboardClient data={data} />;
}
