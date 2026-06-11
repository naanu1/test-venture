'use client';

import React, { useState, useEffect, useTransition } from 'react';
import { X, Loader2, BookOpen, Lightbulb, TrendingUp } from 'lucide-react';
import { getStudentDetailForFacultyAction } from '@/modules/faculty/actions';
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

export default function FacultyStudentDetailModal({
  studentUserId,
  onClose,
}: {
  studentUserId: string;
  onClose: () => void;
}) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [, startTransition] = useTransition();

  useEffect(() => {
    startTransition(async () => {
      try {
        const d = await getStudentDetailForFacultyAction(studentUserId);
        setData(d);
      } catch { /* ignore */ }
      setLoading(false);
    });
  }, [studentUserId]);

  const user = data?.user;
  const application = data?.application;
  const venture = data?.venture;
  const workbooks = data?.workbooks || [];
  const idea = application?.idea_data || {};
  const progress = countWorkbookProgress(workbooks);
  const canvas = venture?.lean_canvas || {};

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl max-h-[90vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        <div className="flex items-start justify-between p-6 border-b border-gray-100">
          <div>
            <h2 className="text-xl font-bold text-gray-900">{user?.full_name || 'Student'}</h2>
            <p className="text-sm text-gray-500">{user?.email}</p>
            {idea.startup_name && <p className="text-sm text-[hsl(var(--primary))] font-semibold mt-1">{idea.startup_name}</p>}
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {loading ? (
            <div className="py-12 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-gray-300" /></div>
          ) : (
            <>
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 bg-blue-50 rounded-xl text-center">
                  <p className="text-[10px] font-bold uppercase text-blue-600">Validation</p>
                  <p className="text-xl font-bold text-blue-700">{venture?.validation_score ?? '—'}</p>
                </div>
                <div className="p-3 bg-green-50 rounded-xl text-center">
                  <p className="text-[10px] font-bold uppercase text-green-600">Readiness</p>
                  <p className="text-xl font-bold text-green-700">{venture?.readiness_score ?? '—'}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-xl text-center">
                  <p className="text-[10px] font-bold uppercase text-gray-500">Workbooks</p>
                  <p className="text-xl font-bold text-gray-900">{progress.approved}/{progress.submitted}</p>
                </div>
              </div>

              {idea.one_liner && (
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-xs font-bold uppercase text-gray-400 mb-1 flex items-center gap-1"><Lightbulb className="w-3.5 h-3.5" /> Idea</p>
                  <p className="text-sm text-gray-700 italic">&ldquo;{idea.one_liner}&rdquo;</p>
                  {idea.problem_statement && <p className="text-xs text-gray-600 mt-2 line-clamp-3">{idea.problem_statement}</p>}
                </div>
              )}

              {canvas.validation_analysis?.analysis && (
                <div className="p-4 bg-white border border-gray-200 rounded-xl">
                  <p className="text-xs font-bold uppercase text-gray-400 mb-2 flex items-center gap-1"><TrendingUp className="w-3.5 h-3.5" /> AI Insights</p>
                  <p className="text-sm text-gray-700 leading-relaxed line-clamp-4">{canvas.validation_analysis.analysis}</p>
                </div>
              )}

              <div>
                <p className="text-xs font-bold uppercase text-gray-500 mb-2 flex items-center gap-1"><BookOpen className="w-3.5 h-3.5" /> Workbook Submissions</p>
                {workbooks.length === 0 ? (
                  <p className="text-sm text-gray-400 italic">No submissions yet</p>
                ) : (
                  <div className="space-y-2">
                    {workbooks.map((wb: any) => (
                      <div key={wb.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl text-sm">
                        <span className="font-medium">{wb.activity_name || `Day ${wb.day_number}`}</span>
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${STATUS_STYLE[wb.status] || STATUS_STYLE.draft}`}>
                          {(wb.status || 'draft').replace('_', ' ')}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="text-xs text-gray-500 flex items-center gap-4">
                <span>Journey: {(application?.journey_stage || 'applied').replace('_', ' ')}</span>
                <span>AI V1: {application?.initial_ai_completed ? 'Done' : 'Pending'}</span>
                {user?.last_active && <span>Last active: {new Date(user.last_active).toLocaleDateString('en-GB')}</span>}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
