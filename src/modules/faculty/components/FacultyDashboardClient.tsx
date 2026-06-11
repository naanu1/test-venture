'use client';

import React from 'react';
import Link from 'next/link';
import { Users, Megaphone, BookOpen, Clock, ArrowRight, Layers } from 'lucide-react';
import FacultySubNav from '@/modules/faculty/components/FacultySubNav';

export default function FacultyDashboardClient({
  data,
}: {
  data: {
    faculty: { full_name?: string };
    stats: {
      studentCount: number;
      submittedWorkbooks: number;
      awaitingAdminReview: number;
      sessionCount: number;
      upcomingSessions: number;
      programCount: number;
    };
    monitoredWorkbooks: any[];
    announcements: any[];
    programs: any[];
  };
}) {
  const firstName = data.faculty.full_name?.split(' ')[0] || 'Faculty';
  const upcoming = data.announcements.filter(
    (a: any) => a.scheduled_at && new Date(a.scheduled_at) >= new Date()
  );
  const recentSubmissions = data.monitoredWorkbooks.filter(w =>
    ['submitted', 'in_review', 'pending'].includes(w.status)
  );

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Faculty Dashboard</h1>
        <p className="text-gray-500 mt-0.5 text-sm">
          Welcome back, {firstName} · Mentor & Student Monitoring
        </p>
      </div>

      <FacultySubNav />

      {data.stats.programCount === 0 && (
        <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl text-sm text-amber-800">
          No programme assigned yet. Your admin must assign you on Manage Faculty before you can see students and syllabus.
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'My Programmes', value: data.stats.programCount, icon: Layers, color: 'text-purple-600', bg: 'bg-purple-50' },
          { label: 'My Students', value: data.stats.studentCount, icon: Users, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Submissions', value: data.stats.submittedWorkbooks, icon: BookOpen, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Sessions', value: data.stats.sessionCount, icon: Megaphone, color: 'text-indigo-600', bg: 'bg-indigo-50' },
          { label: 'Upcoming', value: data.stats.upcomingSessions, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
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

      <div className="grid sm:grid-cols-3 gap-3">
        <Link href="/faculty/programs" className="group flex items-center gap-4 p-4 bg-white border border-gray-200 rounded-2xl hover:border-[hsl(var(--primary))]/40 hover:shadow-sm transition-all">
          <div className="w-10 h-10 rounded-xl bg-gray-100 group-hover:bg-[hsl(var(--primary))] flex items-center justify-center transition-colors">
            <Layers className="w-5 h-5 text-gray-600 group-hover:text-white transition-colors" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-gray-900">My Programmes & Syllabus</p>
            <p className="text-xs text-gray-500">View curriculum your students follow</p>
          </div>
          <ArrowRight className="w-4 h-4 text-gray-400 group-hover:translate-x-0.5 transition-all" />
        </Link>
        <Link href="/faculty/announcements" className="group flex items-center gap-4 p-4 bg-white border border-gray-200 rounded-2xl hover:border-[hsl(var(--primary))]/40 hover:shadow-sm transition-all">
          <div className="w-10 h-10 rounded-xl bg-gray-100 group-hover:bg-[hsl(var(--primary))] flex items-center justify-center transition-colors">
            <Megaphone className="w-5 h-5 text-gray-600 group-hover:text-white transition-colors" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-gray-900">Schedule Session</p>
            <p className="text-xs text-gray-500">Students see sessions on Mentors</p>
          </div>
          <ArrowRight className="w-4 h-4 text-gray-400 group-hover:translate-x-0.5 transition-all" />
        </Link>
        <Link href="/faculty/students" className="group flex items-center gap-4 p-4 bg-white border border-gray-200 rounded-2xl hover:border-[hsl(var(--primary))]/40 hover:shadow-sm transition-all">
          <div className="w-10 h-10 rounded-xl bg-gray-100 group-hover:bg-[hsl(var(--primary))] flex items-center justify-center transition-colors">
            <Users className="w-5 h-5 text-gray-600 group-hover:text-white transition-colors" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-gray-900">Monitor Students</p>
            <p className="text-xs text-gray-500">Progress, ventures & submissions</p>
          </div>
          <ArrowRight className="w-4 h-4 text-gray-400 group-hover:translate-x-0.5 transition-all" />
        </Link>
      </div>

      {data.programs.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <p className="font-semibold text-gray-900">Assigned Programmes</p>
          </div>
          <div className="divide-y divide-gray-50">
            {data.programs.map((p: any) => (
              <div key={p.id} className="flex items-center justify-between px-5 py-3.5">
                <div>
                  <p className="text-sm font-medium text-gray-900">{p.name}</p>
                  <p className="text-xs text-gray-500">{p.type}{p.syllabi?.name ? ` · ${p.syllabi.name}` : ''}</p>
                </div>
                <Link href={`/faculty/programs/${p.id}/view`} className="text-xs font-semibold text-[hsl(var(--primary))] hover:underline">
                  View Syllabus →
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {recentSubmissions.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
            <p className="font-semibold text-gray-900">Recent Student Submissions</p>
            <span className="text-xs text-gray-500">{data.stats.awaitingAdminReview} awaiting admin review</span>
          </div>
          <div className="divide-y divide-gray-50">
            {recentSubmissions.slice(0, 5).map((wb: any) => (
              <div key={wb.id} className="flex items-center gap-4 px-5 py-4">
                <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-sm font-bold text-gray-500 flex-shrink-0">
                  {(wb.users?.full_name || '?')[0].toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900">{wb.users?.full_name}</p>
                  <p className="text-xs text-gray-500">{wb.workbook_templates?.title || `Day ${wb.day_number}`} · {(wb.status || '').replace('_', ' ')}</p>
                </div>
                <Link href="/faculty/students?tab=submissions" className="text-xs px-3 py-1.5 border border-gray-200 rounded-lg hover:bg-gray-50 font-medium">
                  View
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {upcoming.length > 0 && (
        <div className="bg-white border border-blue-200 rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-blue-100 bg-blue-50">
            <p className="font-semibold text-blue-900">Upcoming Sessions</p>
          </div>
          <div className="divide-y divide-gray-50">
            {upcoming.slice(0, 3).map((a: any) => (
              <div key={a.id} className="px-5 py-3.5">
                <p className="text-sm font-medium text-gray-900">{a.title}</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {new Date(a.scheduled_at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                  {a.programs?.name ? ` · ${a.programs.name}` : ''}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
