'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronUp, MessageSquare } from 'lucide-react';
import { parseWorkbookSections } from '@/modules/user/lib/workbookSections';

const TYPE_LABELS: Record<string, string> = {
  long_answer: 'Long answer',
  short_answer: 'Short answer',
  text: 'Text',
  multiple_choice: 'Choice',
};

export default function WorkbookSubmissionPreview({
  sectionsData,
  maxVisible = 3,
  compact = false,
}: {
  sectionsData: unknown;
  maxVisible?: number;
  compact?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const sections = parseWorkbookSections(sectionsData);

  if (sections.length === 0) return null;

  const visible = expanded ? sections : sections.slice(0, maxVisible);
  const hasMore = sections.length > maxVisible;

  return (
    <div className={`${compact ? 'mt-2' : 'mt-3'} rounded-xl border border-gray-200 bg-white overflow-hidden`}>
      <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
        <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
          <MessageSquare className="w-3.5 h-3.5" />
          Student Answers ({sections.length})
        </p>
        {hasMore && (
          <button
            type="button"
            onClick={() => setExpanded(e => !e)}
            className="text-[10px] font-semibold text-[hsl(var(--primary))] flex items-center gap-0.5 hover:underline"
          >
            {expanded ? <>Less <ChevronUp className="w-3 h-3" /></> : <>All {sections.length} <ChevronDown className="w-3 h-3" /></>}
          </button>
        )}
      </div>
      <div className="divide-y divide-gray-100">
        {visible.map((s, i) => (
          <div key={i} className="px-4 py-3">
            <div className="flex items-start justify-between gap-2 mb-1.5">
              <p className="text-sm font-semibold text-gray-900 leading-snug">{s.question}</p>
              {s.type && (
                <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-gray-100 text-gray-500 flex-shrink-0">
                  {TYPE_LABELS[s.type] || s.type.replace('_', ' ')}
                </span>
              )}
            </div>
            <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap bg-gray-50/80 rounded-lg px-3 py-2 border border-gray-100">
              {s.answer}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
