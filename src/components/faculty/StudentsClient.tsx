'use client';
/**
 * components/faculty/StudentsClient.tsx
 * 
 * Student performance monitoring UI for faculty.
 * 2 tabs: Overview (all students with progress) and Workbook Review (pending submissions).
 * Faculty with can_review_workbooks permission see "Mark Reviewed" button on workbooks.
 */
import React, { useState, useTransition } from 'react';
import { Users, BookOpen, CheckCircle2, Loader2, Target, TrendingUp } from 'lucide-react';
import { reviewWorkbookAsFacultyAction } from '@/app/actions/faculty';
import { toast } from 'react-hot-toast';

interface StudentsClientProps {
  students: any[];
  pendingWorkbooks: any[];
}

export default function StudentsClient({ students, pendingWorkbooks }: StudentsClientProps) {
  const [tab, setTab] = useState<'overview' | 'review'>('overview');
  const [workbooks, setWorkbooks] = useState(pendingWorkbooks);
  const [isPending, startTransition] = useTransition();
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState('');

  const handleReview = (workbookId: string) => {
    setProcessingId(workbookId);
    startTransition(async () => {
      try {
        await reviewWorkbookAsFacultyAction(workbookId);
        setWorkbooks(prev => prev.filter(w => w.id !== workbookId));
        setSuccessMsg('Workbook marked as reviewed. AI analysis V2 is being updated...');
        setTimeout(() => setSuccessMsg(''), 5000);
      } catch (err: any) {
        toast.error('Failed to review: ' + err.message);
      }
      setProcessingId(null);
    });
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Users className="w-5 h-5 text-gray-700" />
          <h1 className="text-2xl font-bold text-gray-900">Student Performance</h1>
        </div>
        <p className="text-sm text-gray-500">Monitor progress and review workbook submissions</p>
      </div>

      {/* Success Message */}
      {successMsg && (
        <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-xl text-sm text-green-700">
          <CheckCircle2 className="w-4 h-4" /> {successMsg}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-gray-100 rounded-xl w-fit">
        {[
          { id: 'overview', label: `All Students (${students.length})`, icon: Users },
          { id: 'review', label: `Pending Review ${workbooks.length > 0 ? `(${workbooks.length})` : ''}`, icon: BookOpen },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id as any)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${tab === t.id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
            <t.icon className="w-4 h-4" />
            {t.label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {tab === 'overview' && (
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
          {students.length === 0 ? (
            <div className="py-16 text-center">
              <Users className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="font-semibold text-gray-700">No students assigned</p>
              <p className="text-sm text-gray-400 mt-1">Ask your admin to assign you to a programme.</p>
            </div>
          ) : (
            <>
              {/* Table header */}
              <div className="grid grid-cols-12 gap-2 px-5 py-3 border-b border-gray-100 text-xs font-bold text-gray-500 uppercase tracking-wider">
                <div className="col-span-4">Student</div>
                <div className="col-span-3 hidden md:block">Programme</div>
                <div className="col-span-2 text-center">Workbooks</div>
                <div className="col-span-3 hidden lg:grid grid-cols-2 text-center gap-1">
                  <span>Val.</span>
                  <span>Ready</span>
                </div>
              </div>
              <div className="divide-y divide-gray-50">
                {students.map((s: any, i) => {
                  const u = s.users;
                  const completed = s.workbooks?.filter((w: any) => w.status === 'completed').length || 0;
                  const total = s.workbooks?.length || 0;
                  return (
                    <div key={i} className="grid grid-cols-12 gap-2 items-center px-5 py-3.5 hover:bg-gray-50 transition-colors">
                      <div className="col-span-4 flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-600 flex-shrink-0">
                          {(u?.full_name || '?')[0].toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{u?.full_name}</p>
                          <p className="text-xs text-gray-400 truncate">{u?.email}</p>
                        </div>
                      </div>
                      <div className="col-span-3 hidden md:block">
                        <p className="text-xs text-gray-600 truncate">{(s.programs as any)?.name || 'N/A'}</p>
                      </div>
                      <div className="col-span-2 text-center">
                        <p className="text-sm font-semibold text-gray-900">{completed}/{total}</p>
                        <div className="w-full h-1 bg-gray-100 rounded-full mt-1 overflow-hidden">
                          <div className="h-full bg-green-500 rounded-full" style={{ width: total > 0 ? `${Math.round(completed / total * 100)}%` : '0%' }} />
                        </div>
                      </div>
                      <div className="col-span-3 hidden lg:grid grid-cols-2 text-center gap-1">
                        <p className="text-sm font-bold text-blue-600">{s.venture?.validation_score ?? '—'}</p>
                        <p className="text-sm font-bold text-green-600">{s.venture?.readiness_score ?? '—'}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}

      {/* Review Tab */}
      {tab === 'review' && (
        <div className="space-y-3">
          {workbooks.length === 0 ? (
            <div className="py-16 text-center bg-white border border-dashed border-gray-200 rounded-2xl">
              <CheckCircle2 className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="font-semibold text-gray-700">All caught up!</p>
              <p className="text-sm text-gray-400 mt-1">No workbooks awaiting review.</p>
            </div>
          ) : (
            workbooks.map(wb => (
              <div key={wb.id} className={`bg-white border border-gray-200 rounded-2xl p-5 ${processingId === wb.id ? 'opacity-60' : ''}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-sm font-bold text-amber-700 flex-shrink-0">
                      {(wb.users?.full_name || '?')[0].toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{wb.users?.full_name}</p>
                      <p className="text-sm text-gray-500">{wb.workbook_templates?.title || `Day ${wb.day_number} Workbook`}</p>
                      <p className="text-xs text-gray-400 mt-0.5">Submitted {new Date(wb.updated_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</p>
                    </div>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <button
                      onClick={() => handleReview(wb.id)}
                      disabled={isPending || processingId === wb.id}
                      className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white text-sm font-semibold rounded-xl hover:bg-green-700 transition-colors disabled:opacity-50"
                    >
                      {processingId === wb.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                      Mark Reviewed
                    </button>
                  </div>
                </div>
                {/* Show submitted answers preview */}
                {wb.sections_data && Object.keys(wb.sections_data).length > 0 && (
                  <div className="mt-4 p-3 bg-gray-50 rounded-xl border border-gray-100">
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Submission Preview</p>
                    <div className="space-y-1.5">
                      {Object.entries(wb.sections_data).slice(0, 3).map(([key, val]: [string, any]) => (
                        <p key={key} className="text-xs text-gray-700">
                          <span className="font-medium text-gray-900">{key.replace(/_/g, ' ')}: </span>
                          {typeof val === 'string' ? val.slice(0, 150) : JSON.stringify(val).slice(0, 100)}
                        </p>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
