'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, BookOpen, Video, FileText } from 'lucide-react';
import FacultySubNav from '@/modules/faculty/components/FacultySubNav';

export default function FacultySyllabusClient({ data }: { data: any }) {
  const { program, days } = data;

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <Link href="/faculty/programs" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 mb-3">
          <ArrowLeft className="w-4 h-4" /> Back to Programmes
        </Link>
        <div className="flex items-center gap-2 mb-1">
          <BookOpen className="w-5 h-5 text-gray-700" />
          <h1 className="text-2xl font-bold text-gray-900">{program.name}</h1>
        </div>
        <p className="text-sm text-gray-500">
          {program.type}
          {program.syllabus?.name ? ` · Syllabus: ${program.syllabus.name}` : ''}
          {' '}· Read-only view of what your students see
        </p>
      </div>

      <FacultySubNav />

      {days.length === 0 ? (
        <div className="py-16 text-center bg-white border border-dashed border-gray-200 rounded-2xl">
          <BookOpen className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="font-semibold text-gray-700">No syllabus content yet</p>
          <p className="text-sm text-gray-400 mt-1">Admin has not published workbook templates for this programme.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {days.map((day: any) => (
            <div key={day.id} className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100 bg-gray-50">
                <p className="font-semibold text-gray-900">
                  Day {day.day_number}: {day.title}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {day.activities.length} activities · {day.questionCount} workbook questions
                </p>
              </div>
              <div className="p-5 space-y-4">
                {day.syllabusPreview?.text && (
                  <div>
                    <p className="text-xs font-bold uppercase text-gray-400 mb-1 flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5" /> Content
                    </p>
                    <p className="text-sm text-gray-700 leading-relaxed line-clamp-4">{day.syllabusPreview.text}</p>
                  </div>
                )}
                {day.syllabusPreview?.videoUrl && (
                  <p className="text-xs text-blue-600 flex items-center gap-1">
                    <Video className="w-3.5 h-3.5" /> Video included
                  </p>
                )}
                {day.activities.length > 0 && (
                  <div>
                    <p className="text-xs font-bold uppercase text-gray-400 mb-2">Activities</p>
                    <div className="flex flex-wrap gap-2">
                      {day.activities.map((a: any, i: number) => (
                        <span key={a.id || i} className="text-xs px-2.5 py-1 bg-gray-100 rounded-lg text-gray-700">
                          {a.title || `Activity ${i + 1}`}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
