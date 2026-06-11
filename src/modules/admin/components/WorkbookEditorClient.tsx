'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft, Save, Plus, Trash2, Loader2,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { updateSyllabusActivityAction } from '@/modules/admin/actions/syllabus';
import type { SyllabusActivity, WorkbookSection } from '@/modules/admin/types/syllabus';
import { useActionLoading } from '@/lib/ui/useActionLoading';

export default function WorkbookEditorClient({
  syllabusId,
  dayId,
  dayTitle,
  dayNumber,
  initialActivity,
}: {
  syllabusId: string;
  dayId: string;
  dayTitle: string;
  dayNumber: number;
  initialActivity: SyllabusActivity;
}) {
  const [activity, setActivity] = useState(initialActivity);
  const { run, isLoading } = useActionLoading();

  const sections = activity.workbook_sections || [];

  const handleSave = () =>
    run('save-workbook', async () => {
      try {
        await updateSyllabusActivityAction(activity.id, {
          workbook_sections: sections,
        });
        toast.success('Workbook saved');
      } catch (err: any) {
        toast.error(err.message);
      }
    });

  const addSection = () => {
    const nextNum = sections.length + 1;
    setActivity({
      ...activity,
      workbook_sections: [
        ...sections,
        { id: `${Date.now()}`, number: nextNum, title: '', placeholder: '', example: '' },
      ],
    });
  };

  const updateSection = (index: number, field: keyof WorkbookSection, value: string | number) => {
    const updated = [...sections];
    updated[index] = { ...updated[index], [field]: value };
    setActivity({ ...activity, workbook_sections: updated });
  };

  const removeSection = (index: number) => {
    const updated = sections.filter((_, i) => i !== index).map((s, i) => ({ ...s, number: i + 1 }));
    setActivity({ ...activity, workbook_sections: updated });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Link
            href={`/admin/programs/syllabi/${syllabusId}/days/${dayId}`}
            className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 mb-2"
          >
            <ArrowLeft className="w-4 h-4" /> Day {dayNumber}
          </Link>
          <p className="text-sm text-gray-500">
            Activity {activity.activity_number} of {(activity as any).totalActivities || '?'}: <strong>{activity.title}</strong>
          </p>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium">
              {sections.length}/{sections.length} sections
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleSave}
            disabled={isLoading('save-workbook')}
            className="flex items-center gap-2 px-4 py-2 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-xl text-sm font-semibold hover:opacity-90 disabled:opacity-60"
          >
            {isLoading('save-workbook') ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save
          </button>
        </div>
      </div>

      {/* Activity context banner */}
      <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5">
        <p className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-1">
          Day {dayNumber} — {dayTitle}
        </p>
        <h2 className="text-xl font-bold text-gray-900">{activity.title}</h2>
        {activity.description && (
          <p className="text-sm text-gray-600 mt-2">{activity.description}</p>
        )}
      </div>

      {/* Workbook Sections */}
      <div className="space-y-6">
        {sections.map((section, index) => (
          <div key={section.id || index} className="bg-white border border-gray-200 rounded-2xl p-6">
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold flex-shrink-0">
                {section.number}
              </div>
              <div className="flex-1 space-y-3">
                <input
                  value={section.title}
                  onChange={e => updateSection(index, 'title', e.target.value)}
                  placeholder="Section title (e.g. Our Sprint Goal)"
                  className="font-bold text-gray-900 w-full bg-transparent border-0 focus:outline-none text-base"
                />
                <textarea
                  value={section.placeholder}
                  onChange={e => updateSection(index, 'placeholder', e.target.value)}
                  placeholder="Prompt shown inside the answer field (e.g. What is the one thing we want to achieve by Day 5?)"
                  rows={2}
                  className="w-full text-sm text-gray-500 border border-gray-100 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))]/20 resize-none bg-gray-50"
                />
                <div>
                  <label className="text-[10px] font-bold text-amber-700 uppercase tracking-widest mb-1 block">
                    Example (optional)
                  </label>
                  <textarea
                    value={section.example || ''}
                    onChange={e => updateSection(index, 'example', e.target.value)}
                    placeholder="Sample answer shown to guide students in a yellow example box…"
                    rows={3}
                    className="w-full text-sm text-amber-900/80 border border-amber-100 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-amber-200/50 resize-none bg-amber-50/50"
                  />
                </div>
              </div>
              <button
                onClick={() => removeSection(index)}
                className="p-2 text-gray-400 hover:text-red-500 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}

        {sections.length === 0 && (
          <div className="py-12 text-center bg-white border border-dashed border-gray-200 rounded-2xl">
            <p className="text-gray-500 mb-4">No workbook sections yet.</p>
            <button
              onClick={addSection}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-xl text-sm font-semibold"
            >
              <Plus className="w-4 h-4" /> Add First Section
            </button>
          </div>
        )}
      </div>

      {sections.length > 0 && (
        <button
          onClick={addSection}
          className="w-full py-3 border-2 border-dashed border-gray-200 rounded-xl text-sm font-semibold text-gray-500 hover:border-[hsl(var(--primary))] hover:text-[hsl(var(--primary))] transition-colors flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Section
        </button>
      )}

      {/* Footer actions */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <Link
          href={`/admin/programs/syllabi/${syllabusId}/days/${dayId}`}
          className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-xl text-sm font-semibold hover:bg-gray-50"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Day
        </Link>
        <button
          onClick={handleSave}
          disabled={isLoading('save-workbook')}
          className="flex items-center gap-2 px-5 py-2.5 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-xl text-sm font-semibold hover:opacity-90 disabled:opacity-60"
        >
          {isLoading('save-workbook') ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save Workbook
        </button>
      </div>
    </div>
  );
}
