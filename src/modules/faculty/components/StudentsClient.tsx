'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Users, BookOpen, Eye } from 'lucide-react';
import FacultySubNav from '@/modules/faculty/components/FacultySubNav';
import WorkbookSubmissionPreview from '@/lib/ui/WorkbookSubmissionPreview';
import MemberDetailPanel from '@/modules/member/components/MemberDetailPanel';

interface StudentsClientProps {
  students: any[];
  monitoredWorkbooks: any[];
}

const STATUS_STYLE: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-600',
  submitted: 'bg-amber-50 text-amber-700',
  in_review: 'bg-blue-50 text-blue-700',
  approved: 'bg-green-50 text-green-700',
  rejected: 'bg-red-50 text-red-700',
  pending: 'bg-amber-50 text-amber-700',
  completed: 'bg-green-50 text-green-700',
};

export default function StudentsClient({ students, monitoredWorkbooks }: StudentsClientProps) {
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<'overview' | 'submissions'>('overview');
  const [detailUserId, setDetailUserId] = useState<string | null>(null);

  useEffect(() => {
    if (searchParams.get('tab') === 'submissions') setTab('submissions');
  }, [searchParams]);

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Users className="w-5 h-5 text-gray-700" />
          <h1 className="text-2xl font-bold text-gray-900">Students</h1>
        </div>
        <p className="text-sm text-gray-500">
          Monitor student progress, ventures, and workbook submissions. Workbook approval & AI updates are handled by admin.
        </p>
      </div>

      <FacultySubNav />

      <div className="flex gap-1 p-1 bg-gray-100 rounded-xl w-fit">
        {[
          { id: 'overview', label: `All Students (${students.length})`, icon: Users },
          { id: 'submissions', label: `Workbook Activity (${monitoredWorkbooks.length})`, icon: BookOpen },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id as 'overview' | 'submissions')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${tab === t.id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
            <t.icon className="w-4 h-4" />
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
          {students.length === 0 ? (
            <div className="py-16 text-center">
              <Users className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="font-semibold text-gray-700">No students in your programmes</p>
              <p className="text-sm text-gray-400 mt-1">Ask your admin to assign you to a programme with enrolled students.</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-12 gap-2 px-5 py-3 border-b border-gray-100 text-xs font-bold text-gray-500 uppercase tracking-wider">
                <div className="col-span-4">Student</div>
                <div className="col-span-3 hidden md:block">Programme</div>
                <div className="col-span-2 text-center">Workbooks</div>
                <div className="col-span-2 hidden lg:text-center">Scores</div>
                <div className="col-span-1" />
              </div>
              <div className="divide-y divide-gray-50">
                {students.map((s: any, i) => {
                  const u = s.users;
                  const progress = s.workbookProgress || { approved: 0, submitted: 0, total: 0 };
                  const ideaName = s.application?.idea_data?.startup_name;
                  return (
                    <div key={i} onDoubleClick={() => setDetailUserId(s.user_id)} className="grid grid-cols-12 gap-2 items-center px-5 py-3.5 hover:bg-gray-50 transition-colors cursor-pointer">
                      <div className="col-span-4 flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-600 flex-shrink-0">
                          {(u?.full_name || '?')[0].toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{u?.full_name}</p>
                          <p className="text-xs text-gray-400 truncate">{ideaName || u?.email}</p>
                        </div>
                      </div>
                      <div className="col-span-3 hidden md:block">
                        <p className="text-xs text-gray-600 truncate">{(s.programs as any)?.name || 'N/A'}</p>
                      </div>
                      <div className="col-span-2 text-center">
                        <p className="text-sm font-semibold text-gray-900">{progress.approved}/{progress.submitted}</p>
                        <div className="w-full h-1 bg-gray-100 rounded-full mt-1 overflow-hidden">
                          <div className="h-full bg-green-500 rounded-full"
                            style={{ width: progress.submitted > 0 ? `${Math.round(progress.approved / progress.submitted * 100)}%` : '0%' }} />
                        </div>
                      </div>
                      <div className="col-span-2 hidden lg:block text-center text-xs">
                        <span className="font-bold text-blue-600">{s.venture?.validation_score ?? '—'}</span>
                        <span className="text-gray-300 mx-1">/</span>
                        <span className="font-bold text-green-600">{s.venture?.readiness_score ?? '—'}</span>
                      </div>
                      <div className="col-span-1 flex justify-end">
                        <button
                          onClick={() => setDetailUserId(s.user_id)}
                          className="p-2 text-gray-400 hover:text-[hsl(var(--primary))] rounded-lg hover:bg-gray-100 transition-colors"
                          title="View details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}

      {tab === 'submissions' && (
        <div className="space-y-3">
          {monitoredWorkbooks.length === 0 ? (
            <div className="py-16 text-center bg-white border border-dashed border-gray-200 rounded-2xl">
              <BookOpen className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="font-semibold text-gray-700">No workbook submissions yet</p>
              <p className="text-sm text-gray-400 mt-1">Student submissions will appear here for monitoring.</p>
            </div>
          ) : (
            monitoredWorkbooks.map(wb => (
              <div key={wb.id} className="bg-white border border-gray-200 rounded-2xl p-5">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-sm font-bold text-gray-600 flex-shrink-0">
                      {(wb.users?.full_name || '?')[0].toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{wb.users?.full_name}</p>
                      <p className="text-sm text-gray-500">{wb.activity_name || wb.workbook_templates?.title || `Day ${wb.day_number} Workbook`}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${STATUS_STYLE[wb.status] || STATUS_STYLE.submitted}`}>
                          {(wb.status || 'submitted').replace('_', ' ')}
                        </span>
                        {wb.submitted_at && (
                          <span className="text-xs text-gray-400">
                            Submitted {new Date(wb.submitted_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-gray-400 italic">View only — admin approves & triggers AI</p>
                </div>
                {wb.sections_data && (
                  <WorkbookSubmissionPreview sectionsData={wb.sections_data} />
                )}
              </div>
            ))
          )}
        </div>
      )}

      {detailUserId && (
        <MemberDetailPanel
          memberUserId={detailUserId}
          viewerRole="faculty"
          onClose={() => setDetailUserId(null)}
        />
      )}
    </div>
  );
}
