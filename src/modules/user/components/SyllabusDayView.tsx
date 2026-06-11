'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft, Clock, Target, BookOpen, ChevronDown, ChevronUp, ExternalLink,
} from 'lucide-react';
import { DAY_COLOR_MAP, type DayColorTheme } from '@/modules/admin/types/syllabus';
import { formatDuration } from './SyllabusOverviewClient';

import MaterialPill from '@/lib/ui/MaterialPill';
import LessonContentBlock from '@/lib/ui/LessonContentBlock';
import { normalizeMaterial } from '@/modules/admin/types/syllabus';

export default function SyllabusDayView({
  program,
  moduleData,
  nextModuleId,
  previewBase,
  previewBanner,
}: {
  program: any;
  moduleData: any;
  nextModuleId?: string | null;
  /** Admin preview base, e.g. `/admin/programs/syllabi/abc/preview` */
  previewBase?: string;
  previewBanner?: string;
}) {
  const sd = moduleData.syllabus_data || {};
  const theme = (sd.color_theme || 'blue') as DayColorTheme;
  const colors = DAY_COLOR_MAP[theme] || DAY_COLOR_MAP.blue;
  const activities: any[] = sd.activities || [];
  const objectives: string[] = sd.learning_objectives || [];
  const keyContent: string[] = sd.key_content || [];
  const [expanded, setExpanded] = useState<number | null>(0);

  const syllabusBackHref = previewBase ?? '/user/syllabus';
  const buildWorkbookHref = (modId: string, actId: string) =>
    previewBase
      ? `${previewBase}/workbook/${actId}?dayId=${modId}`
      : `/user/syllabus/${modId}/workbook/${actId}`;
  const buildNextDayHref = (nextId: string) =>
    previewBase ? `${previewBase}/days/${nextId}` : `/user/syllabus/${nextId}`;

  return (
    <div className="space-y-8 pb-16">
      {previewBanner && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-800">
          {previewBanner}
        </div>
      )}
      <Link
        href={syllabusBackHref}
        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to {sd.syllabus_name || 'Syllabus'}
      </Link>

      {/* Day header */}
      <div className={`rounded-2xl border-2 p-6 md:p-8 ${colors.bg} ${colors.border}`}>
        <div className="flex flex-wrap gap-2 mb-4">
          <span className={`text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${colors.bg} ${colors.text} border ${colors.border}`}>
            Day {moduleData.day_number}
          </span>
          {sd.duration_hours && (
            <span className="text-xs font-medium text-gray-500 flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/60 border border-gray-200">
              <Clock className="w-3 h-3" /> {sd.duration_hours} hours
            </span>
          )}
          {activities.length > 0 && (
            <span className="text-xs font-medium text-gray-500 px-2.5 py-1 rounded-full bg-white/60 border border-gray-200">
              {activities.length} activities
            </span>
          )}
        </div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">{moduleData.title}</h1>
        {sd.subtitle && (
          <p className="text-gray-600 italic">{sd.subtitle}</p>
        )}
      </div>

      {/* Objectives + Key Content */}
      {(objectives.length > 0 || keyContent.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {objectives.length > 0 && (
            <div className="bg-white border border-gray-200 rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <Target className="w-5 h-5 text-[hsl(var(--primary))]" />
                <h2 className="font-bold text-gray-900">Learning Objectives</h2>
              </div>
              <ul className="space-y-3">
                {objectives.map((obj, i) => (
                  <li key={i} className="flex gap-3 text-sm text-gray-700">
                    <span className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 text-white text-xs ${colors.icon}`}>✓</span>
                    {obj}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {keyContent.length > 0 && (
            <div className="bg-white border border-gray-200 rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <BookOpen className="w-5 h-5 text-[hsl(var(--primary))]" />
                <h2 className="font-bold text-gray-900">Key Content</h2>
              </div>
              <ul className="space-y-2 list-disc list-inside text-sm text-blue-700">
                {keyContent.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Activities */}
      {activities.length > 0 && (
        <div>
          <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">
            Activities & Workbook Canvases
          </h2>
          <div className="space-y-3">
            {activities.map((act, idx) => {
              const isOpen = expanded === idx;
              const hasWorkbook = (act.workbook_sections?.length || 0) > 0;

              return (
                <div
                  key={act.id || idx}
                  className="bg-white border-2 border-blue-100 rounded-2xl overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setExpanded(isOpen ? null : idx)}
                    className="w-full flex items-center gap-4 p-5 text-left hover:bg-blue-50/30 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold flex-shrink-0">
                      {act.activity_number || idx + 1}
                    </div>
                    <div className="flex-grow min-w-0">
                      <h3 className="font-bold text-gray-900">{act.title}</h3>
                      {act.duration_minutes && (
                        <span className="text-sm text-gray-500 flex items-center gap-1 mt-0.5">
                          <Clock className="w-3.5 h-3.5" />
                          {formatDuration(act.duration_minutes)}
                        </span>
                      )}
                    </div>
                    {isOpen ? (
                      <ChevronUp className="w-5 h-5 text-gray-400 flex-shrink-0" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-5 border-t border-blue-50">
                      {act.description && (
                        <p className="text-sm text-gray-600 mt-4 mb-4">{act.description}</p>
                      )}

                      {act.materials?.length > 0 && (
                        <div className="mb-4">
                          <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Materials</p>
                          <div className="flex flex-wrap gap-2">
                            {act.materials.map((m: any, mi: number) => {
                              const mat = typeof m === 'string' ? normalizeMaterial(m) : m;
                              return (
                                <MaterialPill key={mi} name={mat.name} url={mat.url} />
                              );
                            })}
                          </div>
                        </div>
                      )}

                      <LessonContentBlock content={act.lesson_content} className="mb-4" />

                      {act.outcome && (
                        <div className="p-4 bg-[hsl(var(--primary))]/5 border border-[hsl(var(--primary))]/20 rounded-xl mb-4 flex gap-3">
                          <Target className="w-5 h-5 text-[hsl(var(--primary))] flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="text-sm font-bold text-[hsl(var(--primary))]">Outcome</p>
                            <p className="text-sm text-gray-700">{act.outcome}</p>
                          </div>
                        </div>
                      )}

                      {hasWorkbook && (
                        <Link
                          href={buildWorkbookHref(moduleData.id, act.id)}
                          className="inline-flex items-center gap-2 px-5 py-3 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-xl font-semibold text-sm hover:opacity-90 transition-opacity"
                        >
                          <BookOpen className="w-4 h-4" />
                          Open Workbook
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Fallback for legacy simple syllabus */}
      {activities.length === 0 && sd.text && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 prose prose-gray max-w-none">
          <p className="whitespace-pre-wrap text-gray-700">{sd.text}</p>
        </div>
      )}

      {/* Next day nav */}
      {nextModuleId && (
        <div className="flex justify-end">
          <Link
            href={nextModuleId ? buildNextDayHref(nextModuleId) : '#'}
            className="px-5 py-2.5 bg-blue-600 text-white rounded-xl font-semibold text-sm hover:bg-blue-700 transition-colors"
          >
            Day {moduleData.day_number + 1} →
          </Link>
        </div>
      )}
    </div>
  );
}
