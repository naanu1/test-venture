'use client';

import React, { useState, useTransition, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Users, Eye, EyeOff, Download, Search, Filter, Loader2, Sparkles,
  ChevronRight, GraduationCap, Shield,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import {
  approveUserAction, rejectUserAction, approveFacultyAction, runInitialAiAnalysisAction,
} from '@/modules/admin/actions';
import MemberDetailPanel from '@/modules/member/components/MemberDetailPanel';
import FacultyDetailPanel from '@/modules/admin/components/FacultyDetailPanel';
import AdminSubNav from '@/modules/admin/components/AdminSubNav';
import { countWorkbookProgress } from '@/modules/user/lib/workbook';

const STATUS_STYLE: Record<string, string> = {
  new: 'bg-gray-100 text-gray-700',
  reviewed: 'bg-blue-50 text-blue-700',
  accepted: 'bg-green-50 text-green-700',
  rejected: 'bg-red-50 text-red-700',
  pending: 'bg-amber-50 text-amber-700',
  approved: 'bg-green-50 text-green-700',
};

const STAGE_LABELS: Record<string, string> = {
  just_idea: 'Just an idea', validated: 'Validated', mvp: 'MVP', revenue: 'Revenue',
  concept: 'Just an idea', idea: 'Idea',
};

function maskPII(text: string, show: boolean) {
  if (show || !text) return text;
  if (text.includes('@')) return '•••••@•••••.•••';
  return '••••• •••••';
}

export default function AdminManageUsersClient({
  members: initialMembers,
  pendingUsers: initialPending,
}: {
  members: any[];
  pendingUsers: any[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [members, setMembers] = useState(initialMembers);
  const [pending, setPending] = useState(initialPending);
  const [showPII, setShowPII] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState(searchParams.get('role') || 'all');
  const [selected, setSelected] = useState<any>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const filtered = useMemo(() => {
    return members.filter(m => {
      const app = Array.isArray(m.applications) ? m.applications[0] : m.applications;
      const idea = app?.idea_data || {};
      const q = search.toLowerCase();
      const matchSearch = !q || [m.full_name, m.email, idea.startup_name, app?.first_name].some(
        v => v?.toLowerCase().includes(q)
      );
      const matchRole = roleFilter === 'all' || m.role === roleFilter;
      const matchStatus = statusFilter === 'all'
        || (statusFilter === 'pending' ? m.approval_status === 'pending' : app?.status === statusFilter || m.approval_status === statusFilter);
      return matchSearch && matchRole && matchStatus;
    });
  }, [members, search, statusFilter, roleFilter]);

  const handleQuickApprove = (userId: string, role: string) => {
    setProcessingId(userId);
    startTransition(async () => {
      try {
        if (role === 'faculty') {
          await approveFacultyAction(userId);
        } else {
          await approveUserAction(userId);
        }
        setPending(p => p.filter(u => u.id !== userId));
        setMembers(prev => prev.map(m => m.id === userId ? { ...m, approval_status: 'approved' } : m));
        toast.success('Approved successfully');
        router.refresh();
      } catch (err: any) {
        toast.error(err.message);
      }
      setProcessingId(null);
    });
  };

  const exportCsv = () => {
    const rows = [['Name', 'Email', 'Role', 'Program', 'Stage', 'Status', 'Validation', 'Workbooks', 'AI V1']];
    filtered.forEach(m => {
      const app = Array.isArray(m.applications) ? m.applications[0] : m.applications;
      const idea = app?.idea_data || {};
      const v = m.ventures?.[0];
      const wb = countWorkbookProgress(m.workbooks || []);
      rows.push([
        m.full_name || '', m.email || '', m.role,
        app?.programs?.name || m.program_enrollments?.[0]?.programs?.name || '',
        STAGE_LABELS[idea.idea_stage] || idea.idea_stage || '',
        app?.status || m.approval_status || '',
        String(v?.validation_score ?? ''), `${wb.approved}/${wb.submitted}`,
        app?.initial_ai_completed ? 'Yes' : 'No',
      ]);
    });
    const blob = new Blob([rows.map(r => r.map(c => `"${c}"`).join(',')).join('\n')], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'members.csv';
    a.click();
  };

  const studentCount = members.filter(m => m.role === 'user').length;
  const facultyCount = members.filter(m => m.role === 'faculty').length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Manage Users</h1>
        <p className="text-gray-500 mt-0.5">
          {members.length} members · {studentCount} students · {facultyCount} faculty · Double-click to view full profile
        </p>
      </div>

      <AdminSubNav />

      {pending.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
          <p className="text-sm font-semibold text-amber-800 mb-3">{pending.length} pending approval</p>
          <div className="space-y-2">
            {pending.map(u => (
              <div key={u.id} className="flex items-center justify-between bg-white rounded-xl p-3 border border-amber-100">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold ${u.role === 'faculty' ? 'bg-purple-600' : 'bg-green-600'}`}>
                    {(u.full_name || '?')[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{u.full_name}</p>
                    <p className="text-xs text-gray-500">{u.email}</p>
                  </div>
                  <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${u.role === 'faculty' ? 'bg-purple-50 text-purple-700' : 'bg-green-50 text-green-700'}`}>
                    {u.role === 'faculty' ? 'Faculty' : 'Student'}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setSelected(u)} className="text-xs font-semibold text-gray-600 hover:underline">Review</button>
                  <button onClick={() => handleQuickApprove(u.id, u.role)} disabled={processingId === u.id}
                    className="px-3 py-1.5 text-xs font-semibold bg-[hsl(var(--primary))] text-white rounded-lg disabled:opacity-50">
                    Approve
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-gray-500" />
            <p className="font-semibold text-gray-900">All Members</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={() => setShowPII(s => !s)} className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-gray-200 rounded-lg hover:bg-gray-50">
              {showPII ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {showPII ? 'Hide PII' : 'Show PII'}
            </button>
            <button onClick={exportCsv} className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-gray-200 rounded-lg hover:bg-gray-50">
              <Download className="w-3.5 h-3.5" /> Export CSV
            </button>
          </div>
        </div>

        <div className="px-5 py-3 border-b border-gray-50 flex flex-wrap gap-2 items-center">
          <Filter className="w-4 h-4 text-gray-400" />
          <div className="relative flex-1 min-w-[180px] max-w-xs">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name, email, startup..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg" />
          </div>
          <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)} className="text-sm border border-gray-200 rounded-lg px-3 py-2">
            <option value="all">All roles</option>
            <option value="user">Students</option>
            <option value="faculty">Faculty</option>
          </select>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="text-sm border border-gray-200 rounded-lg px-3 py-2">
            <option value="all">All statuses</option>
            <option value="pending">Pending approval</option>
            <option value="new">New</option>
            <option value="reviewed">Reviewed</option>
            <option value="accepted">Accepted</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50">
                {['Name', 'Role', 'Program', 'Stage / Role', 'Score', 'Workbooks', 'Status', ''].map(h => (
                  <th key={h || 'actions'} className="text-left px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr><td colSpan={8} className="px-5 py-12 text-center text-gray-400">No members found</td></tr>
              ) : filtered.map(m => {
                const app = Array.isArray(m.applications) ? m.applications[0] : m.applications;
                const idea = app?.idea_data || {};
                const we = app?.work_experience || {};
                const v = m.ventures?.[0];
                const wb = countWorkbookProgress(m.workbooks || []);
                const program = app?.programs?.name || m.program_enrollments?.[0]?.programs?.name || '—';
                const status = app?.status || (m.approval_status === 'pending' ? 'pending' : m.approval_status);
                const needsAi = m.role === 'user' && m.approval_status === 'approved' && !app?.initial_ai_completed;
                const stageOrRole = m.role === 'faculty'
                  ? (we.current_role || we.expertise || 'Faculty')
                  : (STAGE_LABELS[idea.idea_stage] || idea.idea_stage || '—');

                return (
                  <tr key={m.id} onDoubleClick={() => setSelected(m)} className="hover:bg-gray-50/80 cursor-pointer">
                    <td className="px-5 py-3">
                      <p className="font-medium text-gray-900">{maskPII(m.full_name || `${app?.first_name || ''} ${app?.last_name || ''}`.trim(), showPII)}</p>
                      <p className="text-xs text-gray-500">{maskPII(m.email, showPII)}</p>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-1 rounded-full ${m.role === 'faculty' ? 'bg-purple-50 text-purple-700' : 'bg-green-50 text-green-700'}`}>
                        {m.role === 'faculty' ? <GraduationCap className="w-3 h-3" /> : <Shield className="w-3 h-3" />}
                        {m.role === 'faculty' ? 'Faculty' : 'Student'}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-gray-600 max-w-[120px] truncate">{program}</td>
                    <td className="px-5 py-3 text-gray-600 capitalize text-xs">{stageOrRole}</td>
                    <td className="px-5 py-3 font-semibold text-blue-600">{v?.validation_score ?? '—'}</td>
                    <td className="px-5 py-3 text-xs">
                      <span className="font-bold text-gray-900">{wb.approved}</span>
                      <span className="text-gray-400"> / {wb.submitted} sub</span>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full ${STATUS_STYLE[status] || STATUS_STYLE.new}`}>{status}</span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        {needsAi && (
                          <button
                            onClick={e => { e.stopPropagation(); setProcessingId(m.id); startTransition(async () => {
                              try { await runInitialAiAnalysisAction(m.id); toast.success('AI V1 complete'); router.refresh(); }
                              catch (err: any) { toast.error(err.message); }
                              setProcessingId(null);
                            }); }}
                            disabled={processingId === m.id}
                            className="flex items-center gap-1 px-2 py-1 text-[10px] font-bold bg-[hsl(var(--primary))] text-white rounded-lg disabled:opacity-50"
                          >
                            {processingId === m.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                            AI V1
                          </button>
                        )}
                        <button onClick={() => setSelected(m)} className="text-xs font-semibold text-[hsl(var(--primary))] hover:underline flex items-center gap-1">
                          View <ChevronRight className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {selected && selected.role === 'faculty' ? (
        <FacultyDetailPanel
          facultyUserId={selected.id}
          initialName={selected.full_name}
          initialEmail={selected.email}
          onClose={() => setSelected(null)}
          onUpdated={() => router.refresh()}
        />
      ) : selected ? (
        <MemberDetailPanel
          memberUserId={selected.id}
          memberRole={selected.role}
          viewerRole="admin"
          initialName={selected.full_name}
          initialEmail={selected.email}
          onClose={() => setSelected(null)}
          onUpdated={() => router.refresh()}
        />
      ) : null}
    </div>
  );
}
