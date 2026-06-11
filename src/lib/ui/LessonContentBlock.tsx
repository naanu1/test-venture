import React from 'react';
import { FileText } from 'lucide-react';
import type { LessonContent } from '@/modules/admin/types/syllabus';
import { hasLessonContent } from '@/modules/admin/types/syllabus';

export default function LessonContentBlock({
  content,
  className = '',
}: {
  content?: LessonContent | null;
  className?: string;
}) {
  if (!hasLessonContent(content)) return null;

  const lc = content!;

  return (
    <div className={`p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm text-gray-700 ${className}`}>
      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2 flex items-center gap-1.5">
        <FileText className="w-3.5 h-3.5" /> Course Content
      </p>
      {lc.title?.trim() && <p className="font-bold text-gray-900 mb-1">{lc.title}</p>}
      {lc.subtitle?.trim() && <p className="text-gray-500 italic mb-2">{lc.subtitle}</p>}
      {lc.body?.trim() && <p className="whitespace-pre-wrap leading-relaxed">{lc.body}</p>}
      {lc.notes?.trim() && (
        <div className="mt-3 pt-3 border-t border-slate-200">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Notes</p>
          <p className="whitespace-pre-wrap text-gray-600">{lc.notes}</p>
        </div>
      )}
    </div>
  );
}
