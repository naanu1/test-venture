/**
 * app/(app)/faculty/dashboard/page.tsx
 * 
 * Faculty main dashboard — server component.
 * Shows: welcome, quick stats, pending workbook submissions, upcoming sessions.
 */
import React from 'react';
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';
import { redirect } from 'next/navigation';
import { GraduationCap, Users, Megaphone, BookOpen, ArrowRight, Clock } from 'lucide-react';
import Link from 'next/link';
import { getMyStudentsAction, getWorkbooksForReviewAction, getMyAnnouncementsAction } from '@/app/actions/faculty';

export default async function FacultyDashboardPage() {
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');

  const { data: user } = await supabase.from('users').select('*').eq('clerk_id', userId).single();
  if (!user || user.role !== 'faculty') redirect('/?error=mismatch&expected=faculty');

  // Fetch data concurrently
  const [studentsRes, workbooksRes, announcementsRes] = await Promise.allSettled([
    getMyStudentsAction(),
    getWorkbooksForReviewAction(),
    getMyAnnouncementsAction(),
  ]);

  const students = studentsRes.status === 'fulfilled' ? studentsRes.value : [];
  const pendingWorkbooks = workbooksRes.status === 'fulfilled' ? workbooksRes.value : [];
  const announcements = announcementsRes.status === 'fulfilled' ? announcementsRes.value : [];

  const firstName = user.full_name?.split(' ')[0] || 'Faculty';
  const upcomingAnnouncements = announcements.filter((a: any) => a.scheduled_at && new Date(a.scheduled_at) >= new Date());

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Faculty Dashboard</h1>
        <p className="text-gray-500 mt-0.5 text-sm">Welcome back, {firstName} · Mentor & Review Panel</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'My Students', value: students.length, icon: Users, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Pending Reviews', value: pendingWorkbooks.length, icon: BookOpen, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Announcements', value: announcements.length, icon: Megaphone, color: 'text-purple-600', bg: 'bg-purple-50' },
          { label: 'Upcoming Sessions', value: upcomingAnnouncements.length, icon: Clock, color: 'text-blue-600', bg: 'bg-blue-50' },
        ].map(s => (
          <div key={s.label} className="bg-white border border-gray-200 rounded-2xl p-5 flex items-center gap-4">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${s.bg}`}>
              <s.icon className={`w-5 h-5 ${s.color}`} />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{s.value}</p>
              <p className="text-xs text-gray-500">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid sm:grid-cols-2 gap-3">
        <Link href="/faculty/announcements" className="group flex items-center gap-4 p-4 bg-white border border-gray-200 rounded-2xl hover:border-gray-400 hover:shadow-sm transition-all">
          <div className="w-10 h-10 rounded-xl bg-gray-100 group-hover:bg-purple-600 flex items-center justify-center transition-colors">
            <Megaphone className="w-5 h-5 text-gray-600 group-hover:text-white transition-colors" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-gray-900">Create Announcement</p>
            <p className="text-xs text-gray-500">Schedule a session or post an update</p>
          </div>
          <ArrowRight className="w-4 h-4 text-gray-400 group-hover:translate-x-0.5 transition-all" />
        </Link>
        <Link href="/faculty/students" className="group flex items-center gap-4 p-4 bg-white border border-gray-200 rounded-2xl hover:border-gray-400 hover:shadow-sm transition-all">
          <div className="w-10 h-10 rounded-xl bg-gray-100 group-hover:bg-green-600 flex items-center justify-center transition-colors">
            <Users className="w-5 h-5 text-gray-600 group-hover:text-white transition-colors" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-gray-900">View Students</p>
            <p className="text-xs text-gray-500">Monitor progress and review workbooks</p>
          </div>
          <ArrowRight className="w-4 h-4 text-gray-400 group-hover:translate-x-0.5 transition-all" />
        </Link>
      </div>

      {/* Pending Workbook Reviews */}
      {pendingWorkbooks.length > 0 && (
        <div className="bg-white border border-amber-200 rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-amber-100 bg-amber-50 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-amber-600" />
            <p className="font-semibold text-amber-900">{pendingWorkbooks.length} Workbook{pendingWorkbooks.length > 1 ? 's' : ''} Awaiting Review</p>
          </div>
          <div className="divide-y divide-gray-50">
            {pendingWorkbooks.slice(0, 5).map((wb: any) => (
              <div key={wb.id} className="flex items-center gap-4 px-5 py-4">
                <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-sm font-bold text-gray-500 flex-shrink-0">
                  {(wb.users?.full_name || '?')[0].toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900">{wb.users?.full_name}</p>
                  <p className="text-xs text-gray-500">{wb.workbook_templates?.title || `Day ${wb.day_number}`}</p>
                </div>
                <Link href="/faculty/students" className="text-xs px-3 py-1.5 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors font-medium">Review</Link>
              </div>
            ))}
          </div>
          {pendingWorkbooks.length > 5 && (
            <div className="px-5 py-3 border-t border-gray-100 text-center">
              <Link href="/faculty/students" className="text-sm text-amber-600 font-medium hover:text-amber-700">View all {pendingWorkbooks.length} submissions →</Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
