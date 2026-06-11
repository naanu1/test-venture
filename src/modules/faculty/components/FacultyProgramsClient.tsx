'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Layers, Users, BookOpen, CheckCircle2, Clock, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import FacultySubNav from '@/modules/faculty/components/FacultySubNav';

export default function FacultyProgramsClient({ programs }: { programs: any[] }) {
  const [expanded, setExpanded] = useState<string | null>(programs[0]?.id || null);

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Layers className="w-5 h-5 text-gray-700" />
          <h1 className="text-2xl font-bold text-gray-900">My Programmes</h1>
        </div>
        <p className="text-sm text-gray-500">Track syllabus coverage and student progress across your assigned programmes</p>
      </div>

      <FacultySubNav />

      {programs.length === 0 ? (
        <div className="py-16 text-center bg-white border border-dashed border-gray-200 rounded-2xl">
          <Layers className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="font-semibold text-gray-700">No programmes assigned</p>
          <p className="text-sm text-gray-400 mt-1">Ask your admin to assign you to a programme.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {programs.map(prog => {
            const isOpen = expanded === prog.id;
            return (
              <div key={prog.id} className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setExpanded(isOpen ? null : prog.id)}
                  className="w-full flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors text-left"
                >
                  <div>
                    <p className="font-semibold text-gray-900">{prog.name}</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {prog.type}
                      {prog.syllabus?.name ? ` · ${prog.syllabus.name}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Link
                      href={`/faculty/programs/${prog.id}/view`}
                      className="hidden sm:flex items-center gap-1 text-xs font-semibold text-[hsl(var(--primary))] hover:underline"
                      onClick={e => e.stopPropagation()}
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> Syllabus
                    </Link>
                    {isOpen ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
                  </div>
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 space-y-4 border-t border-gray-100 pt-4">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {[
                        { label: 'Students', value: prog.stats.students, icon: Users, color: 'text-green-600' },
                        { label: 'Syllabus Days', value: prog.stats.syllabusDays, icon: BookOpen, color: 'text-blue-600' },
                        { label: 'Submitted', value: prog.stats.workbooksSubmitted, icon: Clock, color: 'text-amber-600' },
                        { label: 'Approved', value: prog.stats.workbooksApproved, icon: CheckCircle2, color: 'text-green-600' },
                      ].map(m => (
                        <div key={m.label} className="p-3 bg-gray-50 rounded-xl text-center">
                          <m.icon className={`w-4 h-4 mx-auto mb-1 ${m.color}`} />
                          <p className="text-lg font-bold text-gray-900">{m.value}</p>
                          <p className="text-[10px] text-gray-500 uppercase font-bold">{m.label}</p>
                        </div>
                      ))}
                    </div>

                    {prog.stats.pendingReview > 0 && (
                      <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl text-sm text-blue-800">
                        {prog.stats.pendingReview} submission{prog.stats.pendingReview > 1 ? 's' : ''} awaiting admin review
                      </div>
                    )}

                    <Link
                      href={`/faculty/programs/${prog.id}/view`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[hsl(var(--primary))] hover:underline"
                    >
                      <BookOpen className="w-4 h-4" /> View full syllabus
                    </Link>

                    {prog.days?.length > 0 && (
                      <div>
                        <p className="text-xs font-bold uppercase text-gray-500 mb-2">Syllabus Structure</p>
                        <div className="flex flex-wrap gap-2">
                          {prog.days.map((d: any) => (
                            <span key={d.id} className="text-xs px-2.5 py-1 bg-gray-100 rounded-lg text-gray-700">
                              Day {d.day_number}: {d.title || 'Untitled'} ({d.activityCount} activities)
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {prog.studentProgress?.length > 0 && (
                      <div>
                        <p className="text-xs font-bold uppercase text-gray-500 mb-2">Student Progress</p>
                        <div className="border border-gray-100 rounded-xl overflow-hidden">
                          <div className="grid grid-cols-12 gap-2 px-4 py-2 bg-gray-50 text-[10px] font-bold text-gray-500 uppercase">
                            <div className="col-span-5">Student</div>
                            <div className="col-span-3 text-center">Approved</div>
                            <div className="col-span-4 text-center">In Review</div>
                          </div>
                          <div className="divide-y divide-gray-50">
                            {prog.studentProgress.map((s: any) => (
                              <div key={s.userId} className="grid grid-cols-12 gap-2 items-center px-4 py-2.5 text-sm">
                                <div className="col-span-5 min-w-0">
                                  <p className="font-medium text-gray-900 truncate">{s.name}</p>
                                  <p className="text-xs text-gray-400 truncate">{s.email}</p>
                                </div>
                                <div className="col-span-3 text-center font-semibold text-green-600">
                                  {s.approved}/{s.total}
                                </div>
                                <div className="col-span-4 text-center text-amber-600 font-medium">
                                  {s.inReview > 0 ? s.inReview : '—'}
                                </div>
                              </div>
                            ))}
                          </div>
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
  );
}
