'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Layers, Users, BookOpen, ChevronDown, ChevronUp, GraduationCap,
  CheckCircle2, Clock, Sparkles, Eye,
} from 'lucide-react';
import AdminSubNav from '@/modules/admin/components/AdminSubNav';
import MemberDetailPanel from '@/modules/member/components/MemberDetailPanel';

function Metric({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 text-center">
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-xs text-gray-500 mt-0.5">{label}</p>
      {sub && <p className="text-[10px] text-[hsl(var(--primary))] font-semibold mt-1">{sub}</p>}
    </div>
  );
}

export default function AdminProgramProgressClient({ programs }: { programs: any[] }) {
  const [expandedId, setExpandedId] = useState<string | null>(programs[0]?.id || null);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  const totals = programs.reduce((acc, p) => ({
    students: acc.students + p.stats.students,
    activities: acc.activities + p.stats.totalActivities,
    approved: acc.approved + p.stats.workbooksApproved,
  }), { students: 0, activities: 0, approved: 0 });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Program Progress</h1>
        <p className="text-gray-500 mt-0.5">Track syllabus completion and student activity per programme</p>
      </div>

      <AdminSubNav />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Metric label="Programmes" value={programs.length} />
        <Metric label="Enrolled Students" value={totals.students} />
        <Metric label="Syllabus Activities" value={totals.activities} />
        <Metric label="Workbooks Approved" value={totals.approved} />
      </div>

      <div className="space-y-4">
        {programs.length === 0 ? (
          <div className="py-16 text-center bg-white border border-dashed border-gray-200 rounded-2xl text-gray-500">
            No programmes yet. <Link href="/admin/programs" className="text-[hsl(var(--primary))] font-semibold hover:underline">Create one →</Link>
          </div>
        ) : programs.map(program => {
          const isOpen = expandedId === program.id;
          const syllabus = program.syllabus;
          return (
            <div key={program.id} className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
              <button
                onClick={() => setExpandedId(isOpen ? null : program.id)}
                className="w-full flex items-start justify-between gap-4 p-5 hover:bg-gray-50/50 text-left"
              >
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    <Layers className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-gray-900">{program.name}</p>
                    <p className="text-sm text-gray-500 mt-0.5">
                      {program.type} · {program.status}
                      {syllabus ? ` · Syllabus: ${(syllabus as any).name}` : ' · No syllabus attached'}
                    </p>
                    <div className="flex flex-wrap gap-3 mt-2 text-xs text-gray-600">
                      <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {program.stats.students} students</span>
                      <span className="flex items-center gap-1"><GraduationCap className="w-3 h-3" /> {program.stats.faculty} faculty</span>
                      <span className="flex items-center gap-1"><BookOpen className="w-3 h-3" /> {program.stats.syllabusDays} days · {program.stats.totalActivities} activities</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <div className="text-right hidden sm:block">
                    <p className="text-lg font-bold text-[hsl(var(--primary))]">{program.stats.avgCompletionPct}%</p>
                    <p className="text-[10px] text-gray-400 uppercase">avg completion</p>
                  </div>
                  {isOpen ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
                </div>
              </button>

              {isOpen && (
                <div className="border-t border-gray-100 p-5 space-y-5 bg-gray-50/30">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <Metric label="Submitted" value={program.stats.workbooksSubmitted} />
                    <Metric label="Approved" value={program.stats.workbooksApproved} sub="deliverables done" />
                    <Metric label="Pending Review" value={program.stats.pendingReview} />
                    <Metric label="Initial AI Done" value={
                      program.studentProgress.filter((s: any) => s.initialAiDone).length
                    } sub={`of ${program.stats.students} students`} />
                  </div>

                  {program.days.length > 0 && (
                    <div>
                      <p className="text-xs font-bold uppercase text-gray-500 mb-2">Syllabus structure</p>
                      <div className="flex flex-wrap gap-2">
                        {program.days.map((d: any) => (
                          <span key={d.id} className="text-xs px-3 py-1.5 bg-white border border-gray-200 rounded-lg">
                            Day {d.day_number}: {d.title} ({d.activityCount} activities)
                          </span>
                        ))}
                      </div>
                      <p className="text-xs text-gray-400 mt-2">
                        Workbooks link: Programme → Syllabus days → Activities → Student submissions
                      </p>
                    </div>
                  )}

                  <div>
                    <p className="text-xs font-bold uppercase text-gray-500 mb-3">Student progress</p>
                    {program.studentProgress.length === 0 ? (
                      <p className="text-sm text-gray-400 italic">No enrolled students yet</p>
                    ) : (
                      <div className="overflow-x-auto bg-white border border-gray-200 rounded-xl">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b border-gray-100 bg-gray-50/50">
                              {['Student', 'Journey', 'Workbooks', 'AI V1', 'Status'].map(h => (
                                <th key={h} className="text-left px-4 py-2.5 text-[10px] font-bold uppercase text-gray-400">{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-50">
                            {program.studentProgress.map((s: any) => (
                              <tr key={s.userId} className="hover:bg-gray-50/50 cursor-pointer" onClick={() => setSelectedUserId(s.userId)}>
                                <td className="px-4 py-3">
                                  <p className="font-medium text-gray-900">{s.name}</p>
                                  <p className="text-xs text-gray-500">{s.email}</p>
                                </td>
                                <td className="px-4 py-3 capitalize text-xs text-gray-600">{s.journeyStage?.replace('_', ' ') || 'applied'}</td>
                                <td className="px-4 py-3 text-xs">
                                  <span className="font-bold text-green-600">{s.workbooksApproved}</span>
                                  <span className="text-gray-400"> approved · </span>
                                  <span className="font-bold">{s.workbooksSubmitted}</span>
                                  <span className="text-gray-400"> submitted</span>
                                </td>
                                <td className="px-4 py-3">
                                  {s.initialAiDone ? (
                                    <span className="flex items-center gap-1 text-xs text-green-600 font-semibold"><Sparkles className="w-3 h-3" /> Done</span>
                                  ) : (
                                    <span className="text-xs text-gray-400">Pending</span>
                                  )}
                                </td>
                                <td className="px-4 py-3">
                                  <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                                    s.approvalStatus === 'approved' ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'
                                  }`}>{s.applicationStatus || s.approvalStatus}</span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {!syllabus && (
                    <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-800">
                      No syllabus attached. <Link href={`/admin/programs/${program.id}`} className="font-semibold underline">Attach syllabus →</Link>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {selectedUserId && (
        <MemberDetailPanel
          memberUserId={selectedUserId}
          viewerRole="admin"
          onClose={() => setSelectedUserId(null)}
        />
      )}
    </div>
  );
}
