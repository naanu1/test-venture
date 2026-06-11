'use client';

import React from 'react';
import Link from 'next/link';
import {
  Users, Rocket, BookOpen, Layers, Clock, Activity, TrendingUp,
  CheckCircle2, ChevronRight, GraduationCap,
} from 'lucide-react';
import AdminSubNav from '@/modules/admin/components/AdminSubNav';

function MetricCard({ label, value, icon: Icon, color, sub }: {
  label: string; value: string | number; icon: React.ElementType; color: string; sub?: string;
}) {
  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-5">
      <div className="flex items-start justify-between mb-3">
        <p className="text-xs font-semibold text-gray-500">{label}</p>
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${color}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <p className="text-3xl font-bold text-gray-900">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1 truncate">{sub}</p>}
    </div>
  );
}

function QuickLink({ href, icon: Icon, title, desc, color }: {
  href: string; icon: React.ElementType; title: string; desc: string; color: string;
}) {
  return (
    <Link href={href}
      className="group flex items-start gap-4 bg-white border border-gray-200 rounded-2xl p-5 hover:border-[hsl(var(--primary))]/30 hover:shadow-sm transition-all">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-bold text-gray-900 group-hover:text-[hsl(var(--primary))] transition-colors">{title}</p>
        <p className="text-sm text-gray-500 mt-0.5">{desc}</p>
      </div>
      <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-[hsl(var(--primary))] shrink-0 mt-1" />
    </Link>
  );
}

export default function AdminDashboardOverviewClient({
  adminName,
  stats,
  pendingUsers,
  programSummaries,
}: {
  adminName: string;
  stats: any;
  pendingUsers: any[];
  programSummaries: { id: string; name: string; students: number; syllabusName?: string; completionPct: number }[];
}) {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-500 mt-0.5">Welcome back, {adminName} · Platform overview</p>
      </div>

      <AdminSubNav />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Total Users" value={stats.totalUsers} icon={Users} color="bg-green-50 text-green-600" />
        <MetricCard label="Faculty" value={stats.totalFaculty} icon={GraduationCap} color="bg-purple-50 text-purple-600" />
        <MetricCard label="Ventures" value={stats.totalVentures} icon={Rocket} color="bg-blue-50 text-blue-600" />
        <MetricCard label="Active Today" value={stats.activeToday} icon={Activity} color="bg-emerald-50 text-emerald-600"
          sub={stats.activeTodayUsers?.slice(0, 2).map((u: any) => u.email).join(', ')} />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Pending Approvals" value={stats.pendingApprovals} icon={Clock} color="bg-amber-50 text-amber-600" />
        <MetricCard label="Workbooks Pending" value={stats.workbookInReview + stats.workbookSubmitted} icon={BookOpen} color="bg-orange-50 text-orange-600" />
        <MetricCard label="Initial AI Done" value={`${stats.initialAiCompleted}/${stats.totalUsers}`} icon={TrendingUp} color="bg-teal-50 text-teal-600" />
        <MetricCard label="Active Programmes" value={stats.activePrograms} icon={Layers} color="bg-indigo-50 text-indigo-600" />
      </div>

      {pendingUsers.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="font-semibold text-amber-900">{pendingUsers.length} awaiting approval</p>
            <Link href="/admin/users" className="text-sm font-semibold text-[hsl(var(--primary))] hover:underline">
              Manage Users →
            </Link>
          </div>
          <div className="space-y-2">
            {pendingUsers.slice(0, 5).map(u => (
              <div key={u.id} className="flex items-center justify-between bg-white rounded-xl px-4 py-3 border border-amber-100">
                <div>
                  <p className="font-medium text-gray-900 text-sm">{u.full_name}</p>
                  <p className="text-xs text-gray-500">{u.email} · {u.role === 'faculty' ? 'Faculty' : 'Student'}</p>
                </div>
                <span className="text-[10px] font-bold uppercase px-2 py-1 rounded-full bg-amber-100 text-amber-700">Pending</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {programSummaries.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-900">Programmes at a glance</h2>
            <Link href="/admin/program-progress" className="text-sm font-semibold text-[hsl(var(--primary))] hover:underline">
              View all →
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {programSummaries.map(p => (
              <div key={p.id} className="bg-white border border-gray-200 rounded-2xl p-5">
                <p className="font-bold text-gray-900">{p.name}</p>
                <p className="text-xs text-gray-500 mt-0.5">{p.syllabusName || 'No syllabus attached'}</p>
                <div className="flex items-center gap-4 mt-3 text-sm">
                  <span><strong>{p.students}</strong> students</span>
                  <span className="text-[hsl(var(--primary))] font-semibold">{p.completionPct}% avg completion</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <h2 className="font-bold text-gray-900 mb-4">Quick access</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <QuickLink href="/admin/users" icon={Users} title="Manage Users" color="bg-green-50 text-green-600"
            desc="Review applicants, approve users & faculty, view profiles & AI analysis" />
          <QuickLink href="/admin/program-progress" icon={Layers} title="Program Progress" color="bg-indigo-50 text-indigo-600"
            desc="Track syllabus completion and student progress per programme" />
          <QuickLink href="/admin/workbooks" icon={BookOpen} title="Workbooks" color="bg-amber-50 text-amber-600"
            desc="Review submissions, analytics by programme and syllabus day" />
          <QuickLink href="/admin/ventures" icon={Rocket} title="Ventures" color="bg-blue-50 text-blue-600"
            desc="Browse all ventures, scores, canvas, pitch status" />
          <QuickLink href="/admin/programs" icon={Layers} title="Manage Programmes" color="bg-purple-50 text-purple-600"
            desc="Create programmes, attach syllabi, configure CMS" />
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-white border border-gray-200 rounded-2xl p-5 flex items-center gap-3">
          <CheckCircle2 className="w-8 h-8 text-green-500" />
          <div>
            <p className="text-2xl font-bold text-gray-900">{stats.workbookApproved}</p>
            <p className="text-xs text-gray-500">Workbooks approved</p>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-2xl p-5 flex items-center gap-3">
          <TrendingUp className="w-8 h-8 text-blue-500" />
          <div>
            <p className="text-2xl font-bold text-gray-900">{stats.pitchesSubmitted}</p>
            <p className="text-xs text-gray-500">Pitches submitted</p>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-2xl p-5 flex items-center gap-3">
          <Rocket className="w-8 h-8 text-purple-500" />
          <div>
            <p className="text-2xl font-bold text-gray-900">{stats.avgValidationScore || '—'}</p>
            <p className="text-xs text-gray-500">Avg validation score</p>
          </div>
        </div>
      </div>
    </div>
  );
}
