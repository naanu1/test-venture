/**
 * app/(app)/faculty/announcements/page.tsx
 * 
 * Faculty Announcements page — server component that loads data,
 * renders AnnouncementsClient for interactive create/edit/delete.
 */
import React from 'react';
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';
import { redirect } from 'next/navigation';
import { getMyAnnouncementsAction, getMyProgramsAction } from '@/modules/faculty/actions';
import AnnouncementsClient from '@/modules/faculty/components/AnnouncementsClient';

export default async function AnnouncementsPage() {
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');
  const { data: user } = await supabase.from('users').select('role').eq('clerk_id', userId).single();
  if (!user || user.role !== 'faculty') redirect('/');

  const [announcements, programs] = await Promise.allSettled([
    getMyAnnouncementsAction(),
    getMyProgramsAction(),
  ]);

  return (
    <AnnouncementsClient
      initialAnnouncements={announcements.status === 'fulfilled' ? announcements.value : []}
      programs={(programs.status === 'fulfilled' ? programs.value : []) as any[]}
    />
  );
}
