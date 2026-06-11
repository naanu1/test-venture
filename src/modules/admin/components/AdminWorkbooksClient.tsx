'use client';

import React, { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  BookOpen, CheckCircle2, Clock, Loader2, XOctagon, Filter, ChevronRight,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { reviewWorkbookAction } from '@/modules/admin/actions';
import AdminSubNav from '@/modules/admin/components/AdminSubNav';
import WorkbookSubmissionPreview from '@/lib/ui/WorkbookSubmissionPreview';
import { countWorkbookSections } from '@/modules/user/lib/workbookSections';

const STATUS_STYLE: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-600',
  submitted: 'bg-amber-50 text-amber-700',
  in_review: 'bg-blue-50 text-blue-700',
  approved: 'bg-green-50 text-green-700',
  rejected: 'bg-red-50 text-red-700',
  pending: 'bg-amber-50 text-amber-700',
  completed: 'bg-green-50 text-green-700',
};

export default function AdminWorkbooksClient({
  workbooks,
  summary,
}: {
  workbooks: any[];
  summary: any;
}) {
  const router = useRouter();
  const [list, setList] = useState(workbooks);
  const [filter, setFilter] = useState('all');
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const pending = list.filter(w => ['submitted', 'in_review', 'pending'].includes(w.status));

  const filtered = filter === 'all' ? list : filter === 'pending'
    ? pending
    : list.filter(w => w.status === filter);

  const handleReview = (id: string, status: 'in_review' | 'approved' | 'rejected') => {
    setProcessingId(id);
    startTransition(async () => {
      try {
        await reviewWorkbookAction(id, status);
        if (status !== 'in_review') setList(prev => prev.filter(w => w.id !== id));
        else setList(prev => prev.map(w => w.id === id ? { ...w, status } : w));
        toast.success(status === 'approved' ? 'Approved — AI V2 triggered' : 'Updated');
        router.refresh();
      } catch (err: any) {
        toast.error(err.message);
      }
      setProcessingId(null);
    });
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Workbooks</h1>
        <p className="text-gray-500 mt-0.5">
          Student syllabus submissions · Programme → Syllabus day → Activity → Workbook
        </p>
      </div>

      <AdminSubNav />

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {[
          { label: 'Total', value: summary.total, color: 'text-gray-900' },
          { label: 'Pending Review', value: (summary.byStatus?.submitted || 0) + (summary.byStatus?.in_review || 0) + (summary.byStatus?.pending || 0), color: 'text-amber-600' },
          { label: 'Approved', value: (summary.byStatus?.approved || 0) + (summary.byStatus?.completed || 0), color: 'text-green-600' },
          { label: 'Draft', value: summary.byStatus?.draft || 0, color: 'text-gray-500' },
          { label: 'Rejected', value: summary.byStatus?.rejected || 0, color: 'text-red-600' },
        ].map(m => (
          <div key={m.label} className="bg-white border border-gray-200 rounded-xl p-4 text-center">
            <p className={`text-2xl font-bold ${m.color}`}>{m.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{m.label}</p>
          </div>
        ))}
      </div>

      {Object.keys(summary.byProgram || {}).length > 0 && (
        <div className="bg-white border border-gray-200 rounded-2xl p-5">
          <p className="text-xs font-bold uppercase text-gray-500 mb-3">By Programme</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {Object.entries(summary.byProgram as Record<string, { name: string; count: number; pending: number }>).map(([id, p]) => (
              <div key={id} className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                <p className="font-semibold text-gray-900 text-sm">{p.name}</p>
                <p className="text-xs text-gray-500 mt-1">{p.count} submissions · {p.pending} pending review</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {Object.keys(summary.byDay || {}).length > 0 && (
        <div className="bg-white border border-gray-200 rounded-2xl p-5">
          <p className="text-xs font-bold uppercase text-gray-500 mb-3">Activity by Syllabus Day</p>
          <div className="flex items-end gap-2 h-24">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(day => {
              const count = summary.byDay[day] || 0;
              const max = Math.max(...Object.values(summary.byDay as Record<number, number>), 1);
              return (
                <div key={day} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full bg-gray-100 rounded-t relative" style={{ height: '60px' }}>
                    <div className="absolute bottom-0 left-0 right-0 bg-[hsl(var(--primary))] rounded-t transition-all"
                      style={{ height: `${(count / max) * 100}%` }} />
                  </div>
                  <span className="text-[10px] text-gray-500">D{day}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-gray-500" />
            <p className="font-semibold text-gray-900">All Submissions ({filtered.length})</p>
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select value={filter} onChange={e => setFilter(e.target.value)} className="text-sm border border-gray-200 rounded-lg px-3 py-2">
              <option value="all">All statuses</option>
              <option value="pending">Pending review</option>
              <option value="submitted">Submitted</option>
              <option value="in_review">In review</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>

        <div className="divide-y divide-gray-50">
          {filtered.length === 0 ? (
            <p className="px-5 py-12 text-center text-gray-400">No workbooks match this filter</p>
          ) : filtered.map(wb => {
            const prog = (wb.workbook_templates as any)?.programs?.name || 'Unassigned programme';
            const tpl = wb.workbook_templates as any;
            const sections = countWorkbookSections(wb.sections_data);
            return (
              <div key={wb.id} className={`p-5 ${processingId === wb.id ? 'opacity-60' : ''}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-gray-900">{wb.activity_name || tpl?.title || `Day ${wb.day_number}`}</p>
                      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${STATUS_STYLE[wb.status] || STATUS_STYLE.draft}`}>
                        {(wb.status || 'draft').replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 mt-0.5">{wb.users?.full_name} · {wb.users?.email}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {prog} · Day {wb.day_number || tpl?.day_number} · {sections} sections answered
                      {wb.submitted_at && ` · Submitted ${new Date(wb.submitted_at).toLocaleDateString('en-GB')}`}
                    </p>
                    {wb.sections_data && sections > 0 && (
                      <WorkbookSubmissionPreview sectionsData={wb.sections_data} maxVisible={2} compact />
                    )}
                  </div>
                  {['submitted', 'in_review', 'pending'].includes(wb.status) && (
                    <div className="flex gap-2 shrink-0 flex-wrap justify-end">
                      {wb.status === 'submitted' && (
                        <button onClick={() => handleReview(wb.id, 'in_review')} disabled={!!processingId}
                          className="px-3 py-2 bg-blue-600 text-white text-xs font-semibold rounded-xl">In Review</button>
                      )}
                      <button onClick={() => handleReview(wb.id, 'approved')} disabled={!!processingId}
                        className="flex items-center gap-1 px-3 py-2 bg-green-600 text-white text-xs font-semibold rounded-xl">
                        {processingId === wb.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                        Approve + AI
                      </button>
                      <button onClick={() => handleReview(wb.id, 'rejected')} disabled={!!processingId}
                        className="flex items-center gap-1 px-3 py-2 border border-red-200 text-red-600 text-xs font-semibold rounded-xl">
                        <XOctagon className="w-3.5 h-3.5" /> Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl text-sm text-blue-800">
        <strong>How workbooks connect:</strong> Each programme has syllabus days (workbook templates). Students complete activities and submit answers.
        Admin approval triggers AI V2 analysis on the student&apos;s venture. Pending items appear above for review.
      </div>
    </div>
  );
}
