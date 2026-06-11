'use client';

import React, { useState, useTransition } from 'react';
import {
  Users, ChevronDown, ChevronUp, Loader2, Sparkles, CheckCircle2,
  XOctagon, BookOpen, Brain, Clock,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import {
  runInitialAiAnalysisAction,
  reviewWorkbookAction,
  getUserDetailAction,
} from '@/modules/admin/actions';
import { countWorkbookProgress } from '@/modules/user/lib/workbook';

const STATUS_STYLE: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-600',
  submitted: 'bg-amber-50 text-amber-700',
  in_review: 'bg-blue-50 text-blue-700',
  approved: 'bg-green-50 text-green-700',
  rejected: 'bg-red-50 text-red-700',
  pending: 'bg-amber-50 text-amber-700',
  completed: 'bg-green-50 text-green-700',
};

function WorkbookActions({
  workbookId,
  status,
  onUpdated,
}: {
  workbookId: string;
  status: string;
  onUpdated: () => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [processing, setProcessing] = useState(false);

  const handle = (newStatus: 'in_review' | 'approved' | 'rejected') => {
    setProcessing(true);
    startTransition(async () => {
      try {
        await reviewWorkbookAction(workbookId, newStatus);
        toast.success(
          newStatus === 'approved'
            ? 'Workbook approved — AI analysis triggered'
            : newStatus === 'rejected'
              ? 'Workbook rejected'
              : 'Marked in review'
        );
        onUpdated();
      } catch (err: any) {
        toast.error(err.message);
      }
      setProcessing(false);
    });
  };

  if (['approved', 'completed', 'rejected'].includes(status)) {
    return (
      <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full ${STATUS_STYLE[status] || STATUS_STYLE.draft}`}>
        {status.replace('_', ' ')}
      </span>
    );
  }

  return (
    <div className="flex gap-1.5 flex-wrap">
      {status === 'submitted' && (
        <button
          onClick={() => handle('in_review')}
          disabled={isPending || processing}
          className="px-2 py-1 text-[10px] font-bold bg-blue-600 text-white rounded-lg disabled:opacity-50"
        >
          In Review
        </button>
      )}
      <button
        onClick={() => handle('approved')}
        disabled={isPending || processing}
        className="px-2 py-1 text-[10px] font-bold bg-green-600 text-white rounded-lg disabled:opacity-50 flex items-center gap-1"
      >
        {processing ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle2 className="w-3 h-3" />}
        Approve + AI
      </button>
      <button
        onClick={() => handle('rejected')}
        disabled={isPending || processing}
        className="px-2 py-1 text-[10px] font-bold border border-red-200 text-red-600 rounded-lg disabled:opacity-50"
      >
        Reject
      </button>
    </div>
  );
}

export default function AdminUsersClient({ initialUsers }: { initialUsers: any[] }) {
  const [users, setUsers] = useState(initialUsers.filter((u: any) => u.role === 'user'));
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [detailCache, setDetailCache] = useState<Record<string, any>>({});
  const [loadingDetail, setLoadingDetail] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const loadDetail = async (userId: string) => {
    if (detailCache[userId]) return detailCache[userId];
    setLoadingDetail(userId);
    try {
      const detail = await getUserDetailAction(userId);
      setDetailCache(prev => ({ ...prev, [userId]: detail }));
      return detail;
    } catch (err: any) {
      toast.error(err.message);
      return null;
    } finally {
      setLoadingDetail(null);
    }
  };

  const toggleExpand = async (userId: string) => {
    if (expandedId === userId) {
      setExpandedId(null);
      return;
    }
    setExpandedId(userId);
    await loadDetail(userId);
  };

  const handleRunInitialAi = (userId: string) => {
    setProcessingId(userId);
    startTransition(async () => {
      try {
        await runInitialAiAnalysisAction(userId);
        toast.success('Initial AI analysis (V1) complete');
        setUsers(prev => prev.map(u => {
          if (u.id !== userId) return u;
          const apps = u.applications || [];
          return {
            ...u,
            applications: apps.map((a: any, i: number) =>
              i === 0 ? { ...a, initial_ai_completed: true } : a
            ),
          };
        }));
        setDetailCache(prev => {
          const next = { ...prev };
          delete next[userId];
          return next;
        });
        if (expandedId === userId) await loadDetail(userId);
      } catch (err: any) {
        toast.error(err.message);
      }
      setProcessingId(null);
    });
  };

  const refreshUserWorkbooks = async (userId: string) => {
    const detail = await getUserDetailAction(userId);
    setDetailCache(prev => ({ ...prev, [userId]: detail }));
    setUsers(prev => prev.map(u =>
      u.id === userId ? { ...u, workbooks: detail.workbooks, ventures: detail.venture ? [detail.venture] : u.ventures } : u
    ));
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">User Tracking</h1>
        <p className="text-gray-500 mt-0.5">
          Approve users, run initial AI (V1), review workbooks, and trigger AI updates (V2+).
        </p>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-gray-100 bg-gray-50 flex items-center gap-2">
          <Users className="w-4 h-4 text-gray-500" />
          <p className="font-semibold text-gray-900">All Students ({users.length})</p>
        </div>

        {users.length === 0 ? (
          <div className="py-16 text-center text-gray-500">No students found.</div>
        ) : (
          <div className="divide-y divide-gray-100">
            {users.map(u => {
              const enrollment = u.program_enrollments?.[0];
              const venture = u.ventures?.[0];
              const application = u.applications?.[0];
              const wbProgress = countWorkbookProgress(u.workbooks || []);
              const needsInitialAi = u.approval_status === 'approved' && !application?.initial_ai_completed;
              const isExpanded = expandedId === u.id;
              const detail = detailCache[u.id];

              return (
                <div key={u.id} className="bg-white">
                  <div className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50/50">
                    <button
                      onClick={() => toggleExpand(u.id)}
                      className="p-1 text-gray-400 hover:text-gray-700"
                    >
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                    <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 font-bold text-sm flex-shrink-0">
                      {(u.full_name || '?')[0].toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0 grid grid-cols-2 md:grid-cols-5 gap-2 items-center">
                      <div className="col-span-2 md:col-span-1">
                        <p className="font-medium text-gray-900 truncate">{u.full_name || 'Unknown'}</p>
                        <p className="text-xs text-gray-500 truncate">{u.email}</p>
                      </div>
                      <p className="text-xs text-gray-600 truncate hidden md:block">
                        {enrollment?.programs?.name || 'No programme'}
                      </p>
                      <p className="text-xs text-center hidden md:block">
                        <span className="font-bold text-gray-900">{wbProgress.submitted}</span>
                        <span className="text-gray-400"> submitted · </span>
                        <span className="font-bold text-green-600">{wbProgress.approved}</span>
                        <span className="text-gray-400"> approved</span>
                      </p>
                      <p className="text-xs text-center hidden md:block">
                        {venture?.validation_score != null ? (
                          <>Val <span className="font-bold text-blue-600">{venture.validation_score}</span> · AI V{venture.ai_version || 0}</>
                        ) : (
                          <span className="text-gray-400">No AI yet</span>
                        )}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {needsInitialAi && (
                        <button
                          onClick={() => handleRunInitialAi(u.id)}
                          disabled={isPending && processingId === u.id}
                          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-lg hover:opacity-90 disabled:opacity-50"
                        >
                          {processingId === u.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                          Run AI V1
                        </button>
                      )}
                      {application?.initial_ai_completed && (
                        <span className="text-[10px] font-bold uppercase px-2 py-1 rounded-full bg-green-50 text-green-700">
                          AI V1 done
                        </span>
                      )}
                      <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full ${
                        u.approval_status === 'approved' ? 'bg-green-50 text-green-700' :
                        u.approval_status === 'rejected' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'
                      }`}>
                        {u.approval_status}
                      </span>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="px-5 pb-5 pt-0 border-t border-gray-50 bg-gray-50/30">
                      {loadingDetail === u.id ? (
                        <div className="py-8 flex justify-center">
                          <Loader2 className="w-6 h-6 animate-spin text-gray-300" />
                        </div>
                      ) : (
                        <div className="space-y-4 pt-4">
                          <div className="grid sm:grid-cols-3 gap-3 text-sm">
                            <div className="p-3 bg-white border border-gray-200 rounded-xl">
                              <p className="text-[10px] font-bold uppercase text-gray-400 mb-1 flex items-center gap-1">
                                <Brain className="w-3 h-3" /> AI Version
                              </p>
                              <p className="font-bold text-gray-900">V{detail?.venture?.ai_version ?? venture?.ai_version ?? 0}</p>
                              <p className="text-xs text-gray-500 mt-0.5">
                                Val {detail?.venture?.validation_score ?? '—'} · Ready {detail?.venture?.readiness_score ?? '—'}
                              </p>
                            </div>
                            <div className="p-3 bg-white border border-gray-200 rounded-xl">
                              <p className="text-[10px] font-bold uppercase text-gray-400 mb-1 flex items-center gap-1">
                                <BookOpen className="w-3 h-3" /> Workbooks
                              </p>
                              <p className="font-bold text-gray-900">
                                {countWorkbookProgress(detail?.workbooks || u.workbooks).submitted} submitted
                              </p>
                              <p className="text-xs text-gray-500 mt-0.5">
                                {countWorkbookProgress(detail?.workbooks || u.workbooks).approved} approved
                              </p>
                            </div>
                            <div className="p-3 bg-white border border-gray-200 rounded-xl">
                              <p className="text-[10px] font-bold uppercase text-gray-400 mb-1 flex items-center gap-1">
                                <Clock className="w-3 h-3" /> Initial AI
                              </p>
                              <p className="font-bold text-gray-900">
                                {application?.initial_ai_completed ? 'Completed' : 'Pending'}
                              </p>
                              {needsInitialAi && (
                                <button
                                  onClick={() => handleRunInitialAi(u.id)}
                                  disabled={processingId === u.id}
                                  className="mt-2 text-xs font-semibold text-[hsl(var(--primary))] hover:underline"
                                >
                                  Run from onboarding data →
                                </button>
                              )}
                            </div>
                          </div>

                          <div>
                            <p className="text-xs font-bold uppercase text-gray-500 mb-3">Workbook Submissions</p>
                            {(detail?.workbooks || u.workbooks || []).length === 0 ? (
                              <p className="text-sm text-gray-400 italic">No workbook submissions yet.</p>
                            ) : (
                              <div className="space-y-2">
                                {(detail?.workbooks || u.workbooks).map((wb: any) => (
                                  <div key={wb.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-white border border-gray-200 rounded-xl">
                                    <div>
                                      <p className="text-sm font-semibold text-gray-900">
                                        {wb.activity_name || wb.workbook_templates?.title || `Day ${wb.day_number}`}
                                      </p>
                                      <div className="flex items-center gap-2 mt-1">
                                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${STATUS_STYLE[wb.status] || STATUS_STYLE.draft}`}>
                                          {(wb.status || 'draft').replace('_', ' ')}
                                        </span>
                                        {wb.submitted_at && (
                                          <span className="text-[10px] text-gray-400">
                                            {new Date(wb.submitted_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                    <WorkbookActions
                                      workbookId={wb.id}
                                      status={wb.status}
                                      onUpdated={() => refreshUserWorkbooks(u.id)}
                                    />
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
