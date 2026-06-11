'use client';

import React from 'react';
import Link from 'next/link';
import { BookOpen, PlayCircle, Eye, ChevronRight } from 'lucide-react';

export default function SyllabusHubClient({
  programName,
  progressPercent,
  approvedCount,
  totalActivities,
}: {
  programName: string;
  progressPercent: number;
  approvedCount: number;
  totalActivities: number;
}) {
  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Syllabus</h1>
        <p className="text-gray-500 mt-1">{programName}</p>
      </div>

      {totalActivities > 0 && (
        <div className="bg-white border border-gray-200 rounded-2xl p-5">
          <div className="flex justify-between text-sm mb-2">
            <span className="font-semibold text-gray-700">Programme progress</span>
            <span className="text-[hsl(var(--primary))] font-bold">{progressPercent}%</span>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[hsl(var(--primary))] rounded-full transition-all"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <p className="text-xs text-gray-500 mt-2">{approvedCount} of {totalActivities} workbook activities approved</p>
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-5">
        <Link
          href="/user/syllabus/view"
          className="group bg-white border border-gray-200 rounded-2xl p-6 hover:border-[hsl(var(--primary))]/40 hover:shadow-lg transition-all"
        >
          <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mb-4 group-hover:bg-[hsl(var(--primary))]/10">
            <Eye className="w-6 h-6 text-blue-600 group-hover:text-[hsl(var(--primary))]" />
          </div>
          <h2 className="text-lg font-bold text-gray-900 mb-1">View Syllabus</h2>
          <p className="text-sm text-gray-500 mb-4">Explore the full curriculum, days, activities, and course content.</p>
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-[hsl(var(--primary))]">
            Open overview <ChevronRight className="w-4 h-4" />
          </span>
        </Link>

        <Link
          href="/user/syllabus/complete"
          className="group bg-white border-2 border-[hsl(var(--primary))]/30 rounded-2xl p-6 hover:shadow-lg transition-all relative overflow-hidden"
        >
          <div className="absolute inset-x-0 top-0 h-1 bg-[hsl(var(--primary))]" />
          <div className="w-12 h-12 rounded-xl bg-[hsl(var(--primary))]/10 flex items-center justify-center mb-4">
            <PlayCircle className="w-6 h-6 text-[hsl(var(--primary))]" />
          </div>
          <h2 className="text-lg font-bold text-gray-900 mb-1">Start Work</h2>
          <p className="text-sm text-gray-500 mb-4">Complete workbook activities day by day and track your submissions.</p>
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-[hsl(var(--primary))]">
            Continue learning <ChevronRight className="w-4 h-4" />
          </span>
        </Link>
      </div>

      <div className="flex items-start gap-3 p-4 bg-gray-50 border border-gray-100 rounded-xl text-sm text-gray-600">
        <BookOpen className="w-5 h-5 text-[hsl(var(--primary))] flex-shrink-0 mt-0.5" />
        <p>Submit each workbook when finished. Your admin will review before AI analysis runs on approved work.</p>
      </div>
    </div>
  );
}
