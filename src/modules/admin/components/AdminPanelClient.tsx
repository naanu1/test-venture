'use client';

import React, { useState, useTransition, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  Users, Rocket, Activity, Calendar, BarChart3, Eye, EyeOff, Download,
  Search, Filter, Loader2, Sparkles, CheckCircle2, XOctagon, BookOpen,
  TrendingUp, Lightbulb, RefreshCw, ChevronRight,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import {
  approveUserAction, rejectUserAction, approveFacultyAction, reviewWorkbookAction,
  runInitialAiAnalysisAction, runBatchInitialAiAction,
} from '@/modules/admin/actions';
import AdminApplicantDetailModal from '@/modules/admin/components/AdminApplicantDetailModal';
import { countWorkbookProgress } from '@/modules/user/lib/workbook';

type Tab = 'analytics' | 'applicants' | 'cohort' | 'workbooks' | 'ventures';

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
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}

export default function AdminPanelClient({
  adminName,
  stats,
  applicants: initialApplicants,
  pendingUsers,
  workbooks: initialWorkbooks,
  ventures,
  initialTab,
}: {
  adminName: string;
  stats: any;
  applicants: any[];
  pendingUsers: any[];
  workbooks: any[];
  ventures: any[];
  initialTab?: string;
}) {
  const router = useRouter();
  const validTabs: Tab[] = ['analytics', 'applicants', 'cohort', 'workbooks', 'ventures'];
  const [tab, setTab] = useState<Tab>(
    validTabs.includes(initialTab as Tab) ? (initialTab as Tab) : 'applicants'
  );
  const [applicants, setApplicants] = useState(initialApplicants);
  const [workbooks, setWorkbooks] = useState(initialWorkbooks);
  const [pending, setPending] = useState(pendingUsers);
  const [showPII, setShowPII] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedApplicant, setSelectedApplicant] = useState<any>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const filteredApplicants = useMemo(() => {
    return applicants.filter(a => {
      const app = a.applications?.[0];
      const idea = app?.idea_data || {};
      const q = search.toLowerCase();
      const matchSearch = !q || [
        a.full_name, a.email, idea.startup_name, app?.first_name, app?.last_name,
      ].some(v => v?.toLowerCase().includes(q));
      const matchStatus = statusFilter === 'all'
        || (statusFilter === 'pending' ? a.approval_status === 'pending' : app?.status === statusFilter);
      return matchSearch && matchStatus;
    });
  }, [applicants, search, statusFilter]);

  const handleBatchAi = () => {
    setProcessingId('batch-ai');
    startTransition(async () => {
      try {
        const result = await runBatchInitialAiAction();
        toast.success(`AI analysis: ${result.success}/${result.total} completed`);
      } catch (err: any) {
        toast.error(err.message);
      }
      setProcessingId(null);
    });
  };

  const handleReviewWorkbook = (workbookId: string, newStatus: 'in_review' | 'approved' | 'rejected') => {
    setProcessingId(workbookId);
    startTransition(async () => {
      try {
        await reviewWorkbookAction(workbookId, newStatus);
        setWorkbooks(prev => prev.filter(w => w.id !== workbookId));
        toast.success(newStatus === 'approved' ? 'Approved — AI V2 triggered' : 'Workbook updated');
      } catch (err: any) {
        toast.error(err.message);
      }
      setProcessingId(null);
    });
  };

  const handleQuickApprove = (userId: string, role?: string) => {
    setProcessingId(userId);
    startTransition(async () => {
      try {
        if (role === 'faculty') {
          await approveFacultyAction(userId);
        } else {
          await approveUserAction(userId);
        }
        setPending(p => p.filter(u => u.id !== userId));
        setApplicants(prev => prev.map(a => a.id === userId ? { ...a, approval_status: 'approved' } : a));
        toast.success(role === 'faculty' ? 'Faculty approved' : 'User approved');
        router.refresh();
      } catch (err: any) {
        toast.error(err.message);
      }
      setProcessingId(null);
    });
  };

  const exportCsv = () => {
    const rows = [['Name', 'Email', 'Program', 'Stage', 'Status', 'Validation', 'Workbooks']];
    filteredApplicants.forEach(a => {
      const app = a.applications?.[0];
      const idea = app?.idea_data || {};
      const v = a.ventures?.[0];
      const wb = countWorkbookProgress(a.workbooks || []);
      rows.push([
        a.full_name || '', a.email || '',
        app?.programs?.name || a.program_enrollments?.[0]?.programs?.name || '',
        STAGE_LABELS[idea.idea_stage] || idea.idea_stage || '',
        app?.status || a.approval_status || '',
        String(v?.validation_score ?? ''), `${wb.approved}/${wb.submitted}`,
      ]);
    });
    const csv = rows.map(r => r.map(c => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'applicants.csv';
    a.click();
  };

  const tabs = [
    { id: 'analytics' as Tab, label: 'Analytics' },
    { id: 'applicants' as Tab, label: 'Applicants' },
    { id: 'cohort' as Tab, label: 'Cohort Progress' },
    { id: 'workbooks' as Tab, label: `Workbooks${workbooks.length ? ` (${workbooks.length})` : ''}` },
    { id: 'ventures' as Tab, label: 'Ventures' },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Admin Panel</h1>
        <p className="text-gray-500 mt-0.5">Welcome back, {adminName} · Manage cohorts and track performance</p>
      </div>

      {/* Top metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Total Users" value={stats.totalUsers} icon={Users} color="bg-green-50 text-green-600" />
        <MetricCard label="Ventures" value={stats.totalVentures} icon={Rocket} color="bg-blue-50 text-blue-600" />
        <MetricCard label="Pending Review" value={stats.pendingApprovals} icon={Calendar} color="bg-pink-50 text-pink-600" />
        <MetricCard label="Active Today" value={stats.activeToday} icon={Activity} color="bg-green-50 text-green-600"
          sub={stats.activeTodayUsers?.slice(0, 2).map((u: any) => u.email).join(', ')} />
      </div>

      {/* AI Idea Intelligence */}
      <div className="bg-[hsl(var(--primary))]/5 border border-[hsl(var(--primary))]/20 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[hsl(var(--primary))]/10 flex items-center justify-center">
            <Lightbulb className="w-5 h-5 text-[hsl(var(--primary))]" />
          </div>
          <div>
            <p className="font-bold text-gray-900">AI Idea Intelligence</p>
            <p className="text-sm text-gray-500">
              Run initial AI analysis (V1) for approved applicants · {stats.initialAiCompleted}/{stats.totalUsers} completed
            </p>
          </div>
        </div>
        <button
          onClick={handleBatchAi}
          disabled={processingId === 'batch-ai'}
          className="flex items-center gap-2 px-5 py-2.5 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-xl text-sm font-semibold hover:opacity-90 disabled:opacity-50 self-start"
        >
          {processingId === 'batch-ai' ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
          Run AI Analysis
        </button>
      </div>

      {/* Sub-tabs */}
      <div className="flex gap-1 p-1 bg-gray-100 rounded-xl overflow-x-auto">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
              tab === t.id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ANALYTICS */}
      {tab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard label="Workbooks Submitted" value={stats.workbookSubmitted} icon={BookOpen} color="bg-amber-50 text-amber-600" />
            <MetricCard label="Workbooks Approved" value={stats.workbookApproved} icon={CheckCircle2} color="bg-green-50 text-green-600" />
            <MetricCard label="Pitches Submitted" value={stats.pitchesSubmitted} icon={TrendingUp} color="bg-purple-50 text-purple-600" />
            <MetricCard label="Avg Validation" value={stats.avgValidationScore || '—'} icon={BarChart3} color="bg-blue-50 text-blue-600" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {[
              { label: 'In Review', value: stats.workbookInReview },
              { label: 'Initial AI Done', value: stats.initialAiCompleted },
              { label: 'Active Programmes', value: stats.activePrograms },
              { label: 'Faculty', value: stats.totalFaculty },
              { label: 'Draft Workbooks', value: stats.workbookDraft },
            ].map(m => (
              <div key={m.label} className="bg-white border border-gray-200 rounded-xl p-4 text-center">
                <p className="text-2xl font-bold text-gray-900">{m.value}</p>
                <p className="text-xs text-gray-500 mt-1">{m.label}</p>
              </div>
            ))}
          </div>
          {Object.keys(stats.weekEngagement || {}).length > 0 && (
            <div className="bg-white border border-gray-200 rounded-2xl p-6">
              <h3 className="font-bold text-gray-900 mb-1">Syllabus Day Engagement</h3>
              <p className="text-sm text-gray-500 mb-6">Unique users with workbook activity per day</p>
              <div className="flex items-end gap-2 h-32">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(day => {
                  const count = stats.weekEngagement[day] || 0;
                  const max = Math.max(...Object.values(stats.weekEngagement as Record<string, number>), 1);
                  const h = (count / max) * 100;
                  return (
                    <div key={day} className="flex-1 flex flex-col items-center gap-1">
                      <div className="w-full bg-gray-100 rounded-t-lg relative" style={{ height: '100px' }}>
                        <div className="absolute bottom-0 left-0 right-0 bg-[hsl(var(--primary))] rounded-t-lg transition-all"
                          style={{ height: `${h}%` }} />
                      </div>
                      <span className="text-[10px] text-gray-500">D{day}</span>
                      <span className="text-xs font-bold text-gray-700">{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* APPLICANTS */}
      {tab === 'applicants' && (
        <div className="space-y-4">
          {pending.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
              <p className="text-sm font-semibold text-amber-800 mb-3">{pending.length} pending approval</p>
              <div className="space-y-2">
                {pending.map(u => (
                  <div key={u.id} className="flex items-center justify-between bg-white rounded-xl p-3 border border-amber-100">
                    <div>
                      <p className="font-medium text-gray-900">{u.full_name}</p>
                      <p className="text-xs text-gray-500">{u.email} · {u.role === 'faculty' ? 'Faculty' : 'Student'}</p>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => setSelectedApplicant(u)} className="text-xs font-semibold text-gray-600 hover:underline">View</button>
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
              <div>
                <p className="font-semibold text-gray-900">Applicants</p>
                <p className="text-xs text-gray-500">{filteredApplicants.length} submissions · Double-click a row to view full details</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button onClick={() => setShowPII(s => !s)}
                  className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-gray-200 rounded-lg hover:bg-gray-50">
                  {showPII ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  {showPII ? 'Hide PII' : 'Show PII'}
                </button>
                <button onClick={exportCsv}
                  className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-gray-200 rounded-lg hover:bg-gray-50">
                  <Download className="w-3.5 h-3.5" /> Export CSV
                </button>
              </div>
            </div>

            <div className="px-5 py-3 border-b border-gray-50 flex flex-wrap gap-2 items-center">
              <Filter className="w-4 h-4 text-gray-400" />
              <div className="relative flex-1 min-w-[180px] max-w-xs">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name, email, startup..."
                  className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[hsl(var(--primary))]/20" />
              </div>
              <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
                className="text-sm border border-gray-200 rounded-lg px-3 py-2">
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
                    {['Name', 'Cohort', 'Program', 'Stage', 'Score', 'Status', 'Actions'].map(h => (
                      <th key={h} className="text-left px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filteredApplicants.length === 0 ? (
                    <tr><td colSpan={7} className="px-5 py-12 text-center text-gray-400">No applicants found</td></tr>
                  ) : filteredApplicants.map(a => {
                    const app = a.applications?.[0];
                    const idea = app?.idea_data || {};
                    const v = a.ventures?.[0];
                    const program = app?.programs?.name || a.program_enrollments?.[0]?.programs?.name || '—';
                    const status = app?.status || (a.approval_status === 'pending' ? 'pending' : a.approval_status);

                    return (
                      <tr
                        key={a.id}
                        onDoubleClick={() => setSelectedApplicant(a)}
                        className="hover:bg-gray-50/80 cursor-pointer transition-colors"
                      >
                        <td className="px-5 py-3">
                          <p className="font-medium text-gray-900">{maskPII(a.full_name || `${app?.first_name} ${app?.last_name}`, showPII)}</p>
                          <p className="text-xs text-gray-500">{maskPII(a.email, showPII)}</p>
                        </td>
                        <td className="px-5 py-3 text-gray-600">{app?.cohort || '—'}</td>
                        <td className="px-5 py-3 text-gray-600 max-w-[120px] truncate">{program}</td>
                        <td className="px-5 py-3 text-gray-600 capitalize">{STAGE_LABELS[idea.idea_stage] || idea.idea_stage || '—'}</td>
                        <td className="px-5 py-3 font-semibold text-blue-600">{v?.validation_score ?? '—'}</td>
                        <td className="px-5 py-3">
                          <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full ${STATUS_STYLE[status] || STATUS_STYLE.new}`}>
                            {status}
                          </span>
                        </td>
                        <td className="px-5 py-3">
                          <button onClick={() => setSelectedApplicant(a)}
                            className="text-xs font-semibold text-[hsl(var(--primary))] hover:underline flex items-center gap-1">
                            View <ChevronRight className="w-3 h-3" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* COHORT PROGRESS */}
      {tab === 'cohort' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard label="Ventures Started" value={`${stats.totalVentures}/${stats.totalUsers}`} icon={Rocket} color="bg-green-50 text-green-600" />
            <MetricCard label="Workbooks Submitted" value={stats.workbookSubmitted} icon={BookOpen} color="bg-amber-50 text-amber-600" />
            <MetricCard label="Deliverables Approved" value={stats.workbookApproved} icon={CheckCircle2} color="bg-blue-50 text-blue-600" />
            <MetricCard label="Initial AI Done" value={stats.initialAiCompleted} icon={Sparkles} color="bg-purple-50 text-purple-600" />
          </div>
          <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100">
              <p className="font-semibold text-gray-900">Cohort Progress</p>
              <p className="text-xs text-gray-500">Track each applicant&apos;s engagement and deliverables</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/50">
                    {['Applicant', 'Program', 'Workbooks', 'Approved', 'AI Ver.', 'Val.', 'Journey'].map(h => (
                      <th key={h} className="text-left px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {applicants.filter(a => a.approval_status === 'approved').map(a => {
                    const app = a.applications?.[0];
                    const idea = app?.idea_data || {};
                    const v = a.ventures?.[0];
                    const wb = countWorkbookProgress(a.workbooks || []);
                    const program = app?.programs?.name || a.program_enrollments?.[0]?.programs?.name || '—';
                    return (
                      <tr key={a.id} onDoubleClick={() => setSelectedApplicant(a)} className="hover:bg-gray-50 cursor-pointer">
                        <td className="px-5 py-3">
                          <p className="font-medium text-gray-900">{a.full_name}</p>
                          <p className="text-xs text-[hsl(var(--primary))] font-semibold">{idea.startup_name || v?.name || '—'}</p>
                        </td>
                        <td className="px-5 py-3 text-gray-600">{program}</td>
                        <td className="px-5 py-3">{wb.submitted}</td>
                        <td className="px-5 py-3 text-green-600 font-semibold">{wb.approved}</td>
                        <td className="px-5 py-3">V{v?.ai_version || 0}</td>
                        <td className="px-5 py-3 font-semibold text-blue-600">{v?.validation_score ?? '—'}</td>
                        <td className="px-5 py-3 capitalize text-xs text-gray-500">{(app?.journey_stage || 'applied').replace('_', ' ')}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* WORKBOOKS */}
      {tab === 'workbooks' && (
        <div className="space-y-3">
          {workbooks.length === 0 ? (
            <div className="py-16 text-center bg-white border border-dashed border-gray-200 rounded-2xl">
              <CheckCircle2 className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="font-semibold text-gray-700">All caught up!</p>
              <p className="text-sm text-gray-400">No workbooks awaiting review.</p>
            </div>
          ) : workbooks.map(wb => (
            <div key={wb.id} className={`bg-white border border-gray-200 rounded-2xl p-5 ${processingId === wb.id ? 'opacity-60' : ''}`}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold text-gray-900">{wb.users?.full_name}</p>
                  <p className="text-sm text-gray-500">{wb.activity_name || wb.workbook_templates?.title || `Day ${wb.day_number}`}</p>
                  <span className={`inline-block text-[10px] font-bold uppercase mt-1 px-2 py-0.5 rounded-full ${STATUS_STYLE[wb.status] || STATUS_STYLE.new}`}>
                    {(wb.status || 'submitted').replace('_', ' ')}
                  </span>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {wb.status === 'submitted' && (
                    <button onClick={() => handleReviewWorkbook(wb.id, 'in_review')} disabled={!!processingId}
                      className="px-3 py-2 bg-blue-600 text-white text-xs font-semibold rounded-xl">In Review</button>
                  )}
                  <button onClick={() => handleReviewWorkbook(wb.id, 'approved')} disabled={!!processingId}
                    className="flex items-center gap-1 px-3 py-2 bg-green-600 text-white text-xs font-semibold rounded-xl">
                    {processingId === wb.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                    Approve + AI
                  </button>
                  <button onClick={() => handleReviewWorkbook(wb.id, 'rejected')} disabled={!!processingId}
                    className="flex items-center gap-1 px-3 py-2 border border-red-200 text-red-600 text-xs font-semibold rounded-xl">
                    <XOctagon className="w-3.5 h-3.5" /> Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* VENTURES */}
      {tab === 'ventures' && (
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <p className="font-semibold text-gray-900">All Ventures</p>
            <p className="text-xs text-gray-500">{ventures.length} ventures in the platform</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/50">
                  {['Name', 'Founder', 'Problem Space', 'Stage', 'Validation', 'Readiness', 'AI Ver.'].map(h => (
                    <th key={h} className="text-left px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {ventures.length === 0 ? (
                  <tr><td colSpan={7} className="px-5 py-12 text-center text-gray-400">No ventures yet</td></tr>
                ) : ventures.map(v => {
                  const canvas = v.lean_canvas || {};
                  const problem = canvas.problem || v.description || '—';
                  const founder = v.users?.full_name || v.users?.email || '—';
                  return (
                    <tr key={v.id} className="hover:bg-gray-50">
                      <td className="px-5 py-3 font-semibold text-gray-900">{v.name}</td>
                      <td className="px-5 py-3 text-gray-600">{founder}</td>
                      <td className="px-5 py-3 text-gray-600 max-w-xs truncate">{typeof problem === 'string' ? problem.slice(0, 80) : '—'}</td>
                      <td className="px-5 py-3">
                        <span className="text-[10px] font-bold uppercase px-2 py-1 rounded-full bg-gray-100 text-gray-600">{v.stage || 'idea'}</span>
                      </td>
                      <td className="px-5 py-3 font-semibold text-blue-600">{v.validation_score ?? 0}</td>
                      <td className="px-5 py-3 font-semibold text-green-600">{v.readiness_score ?? 0}</td>
                      <td className="px-5 py-3">V{v.ai_version || 0}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedApplicant && (
        <AdminApplicantDetailModal
          applicant={selectedApplicant}
          onClose={() => setSelectedApplicant(null)}
          onUpdated={() => router.refresh()}
        />
      )}
    </div>
  );
}
