'use client';

import React from 'react';
import Link from 'next/link';
import { BookOpen, Clock, CheckCircle2, ChevronRight } from 'lucide-react';
import { DAY_COLOR_MAP, type DayColorTheme } from '@/modules/admin/types/syllabus';

function formatDuration(minutes: number | null) {
  if (!minutes) return '';
  if (minutes >= 60) {
    const hrs = minutes / 60;
    return hrs % 1 === 0 ? `${hrs} hrs` : `${hrs.toFixed(1)} hrs`;
  }
  return `${minutes} min`;
}

export default function SyllabusOverviewClient({
  program,
  modules,
  meta,
  linkBuilder,
  dayLinkPrefix,
  previewBanner,
}: {
  program: any;
  modules: any[];
  meta: {
    badge_label?: string;
    syllabus_name?: string;
    syllabus_description?: string;
    subtitle?: string;
    outcomes?: { number: string; title: string; description: string }[];
  };
  /** @deprecated use dayLinkPrefix — kept for client-only callers */
  linkBuilder?: (moduleId: string) => string;
  /** Base path for day links, e.g. `/admin/programs/syllabi/abc/preview/days` */
  dayLinkPrefix?: string;
  previewBanner?: string;
}) {
  const hasRich = meta.outcomes && meta.outcomes.length > 0;
  const totalActivities = modules.reduce(
    (sum, m) => sum + (m.syllabus_data?.activities?.length || 0),
    0
  );
  const getDayLink = (moduleId: string) => {
    if (dayLinkPrefix) return `${dayLinkPrefix}/${moduleId}`;
    if (linkBuilder) return linkBuilder(moduleId);
    return `/user/syllabus/${moduleId}`;
  };

  return (
    <div className="space-y-10 pb-12">
      {previewBanner && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-800">
          {previewBanner}
        </div>
      )}
      {/* Hero */}
      <div className="relative overflow-hidden bg-white border border-gray-200 rounded-3xl p-8 shadow-sm">
        {hasRich && meta.badge_label && (
          <span className="inline-block text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary))] border border-[hsl(var(--primary))]/20 mb-4">
            {meta.badge_label}
          </span>
        )}
        {meta.subtitle && (
          <p className="text-sm text-gray-500 mb-2">{meta.subtitle}</p>
        )}
        <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-4 tracking-tight">
          {meta.syllabus_name || program.name}
        </h1>
        <p className="text-gray-600 text-lg max-w-3xl leading-relaxed mb-6">
          {meta.syllabus_description || program.description}
        </p>
        <div className="flex flex-wrap gap-4 text-sm text-gray-500">
          <span className="flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-[hsl(var(--primary))]" />
            {modules.length} day{modules.length !== 1 ? 's' : ''}
          </span>
          {totalActivities > 0 && (
            <span className="flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-[hsl(var(--primary))]" />
              {totalActivities} activities
            </span>
          )}
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-[hsl(var(--primary))]" />
            Interactive workbooks
          </span>
        </div>
      </div>

      {/* Outcomes */}
      {hasRich && (
        <div>
          <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Sprint Outcomes</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {meta.outcomes!.map((o, i) => (
              <div key={i} className="bg-white border border-gray-200 rounded-2xl p-5">
                <span className="text-sm font-bold text-[hsl(var(--primary))]">{o.number}</span>
                <h3 className="font-bold text-gray-900 mt-1 mb-1">{o.title}</h3>
                <p className="text-sm text-gray-500">{o.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Info callout */}
      {hasRich && (
        <div className="p-5 bg-[hsl(var(--primary))]/5 border border-[hsl(var(--primary))]/20 rounded-2xl flex gap-4">
          <BookOpen className="w-6 h-6 text-[hsl(var(--primary))] flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-gray-900 mb-1">Interactive Workbook Canvases</p>
            <p className="text-sm text-gray-600">
              Each activity has a dedicated workbook canvas. Click any day to explore its activities,
              then open the workbook to fill it in — your progress is saved locally.
            </p>
          </div>
        </div>
      )}

      {/* Curriculum days */}
      <div>
        <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">
          {modules.length}-Day Curriculum
        </h2>
        <div className="space-y-3">
          {modules.map(mod => {
            const sd = mod.syllabus_data || {};
            const theme = (sd.color_theme || 'blue') as DayColorTheme;
            const colors = DAY_COLOR_MAP[theme] || DAY_COLOR_MAP.blue;
            const actCount = sd.activities?.length || 0;
            const hours = sd.duration_hours;

            return (
              <Link
                key={mod.id}
                href={getDayLink(mod.id)}
                className={`group flex items-center gap-5 p-5 rounded-2xl border-2 transition-all hover:shadow-md ${colors.bg} ${colors.border}`}
              >
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0 ${colors.icon}`}>
                  D{mod.day_number}
                </div>
                <div className="flex-grow min-w-0">
                  <div className={`flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider mb-1 ${colors.text}`}>
                    <span>Day {mod.day_number}</span>
                    {actCount > 0 && (
                      <>
                        <span className="opacity-40">•</span>
                        <span>{actCount} activities</span>
                      </>
                    )}
                    {hours && (
                      <>
                        <span className="opacity-40">•</span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {hours} hours
                        </span>
                      </>
                    )}
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">{mod.title}</h3>
                  {sd.subtitle && (
                    <p className="text-sm text-gray-500 italic mt-0.5 truncate">{sd.subtitle}</p>
                  )}
                </div>
                <ChevronRight className={`w-5 h-5 flex-shrink-0 ${colors.text} group-hover:translate-x-0.5 transition-transform`} />
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export { formatDuration };
