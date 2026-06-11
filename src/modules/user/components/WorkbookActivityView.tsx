'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft, Save, RotateCcw, ChevronRight, BookOpen, Eye, EyeOff, Loader2,
  CheckCircle2, Download, ChevronDown, ChevronUp, Target, List, Lightbulb,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import ConfirmDialog from '@/lib/ui/ConfirmDialog';
import { submitWorkbookAction, saveWorkbookDraftAction } from '@/modules/user/actions/syllabus';
import { exportWorkbookAsPdf, exportWorkbookAsWord } from '@/lib/ui/workbookExport';
import { isWorkbookLocked } from '@/modules/user/lib/workbook';

const STORAGE_PREFIX = 'vs_workbook_';

export default function WorkbookActivityView({
  program,
  moduleData,
  activity,
  dayNumber,
  activityIndex,
  totalActivities,
  nextActivityId,
  submissionData,
  previewMode = false,
  dayBackHref,
  nextActivityHref,
  submissionStatus,
}: {
  program: any;
  moduleData: any;
  activity: any;
  dayNumber: number;
  activityIndex: number;
  totalActivities: number;
  nextActivityId?: string | null;
  submissionData?: any;
  previewMode?: boolean;
  dayBackHref?: string;
  nextActivityHref?: string | null;
  submissionStatus?: string;
}) {
  const router = useRouter();
  const sections: any[] = activity.workbook_sections || [];
  const storageKey = `${STORAGE_PREFIX}${moduleData.id}_${activity.id}`;
  const status = submissionStatus || submissionData?.status || 'not_started';
  const isLocked = !previewMode && isWorkbookLocked(status);

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showExample, setShowExample] = useState(true);
  const [showContext, setShowContext] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<'submit' | 'reset' | null>(null);
  const exportRef = useRef<HTMLDivElement>(null);

  const resolvedDayBackHref = dayBackHref ?? `/user/syllabus/${moduleData.id}`;
  const resolvedNextHref =
    nextActivityHref ??
    (nextActivityId ? `/user/syllabus/${moduleData.id}/workbook/${nextActivityId}` : null);

  useEffect(() => {
    if (previewMode) return;
    const savedLocal = localStorage.getItem(storageKey);
    if (savedLocal) {
      try {
        setAnswers(JSON.parse(savedLocal));
        return;
      } catch { /* ignore */ }
    }
    if (submissionData?.sections_data) {
      const map: Record<string, string> = {};
      for (const s of submissionData.sections_data) {
        if (s.question_id) map[s.question_id] = s.answer || '';
      }
      setAnswers(map);
    }
  }, [storageKey, submissionData, previewMode]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (exportRef.current && !exportRef.current.contains(e.target as Node)) {
        setExportOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleChange = (sectionId: string, value: string) => {
    if (isLocked) return;
    setAnswers(prev => ({ ...prev, [sectionId]: value }));
    setSaved(false);
  };

  const buildPayload = () =>
    sections.map(s => ({
      question_id: s.id,
      question: s.title,
      type: 'long_answer',
      answer: answers[s.id] || '',
    }));

  const handleSaveDraft = async () => {
    if (previewMode || isLocked) return;
    setSaving(true);
    try {
      localStorage.setItem(storageKey, JSON.stringify(answers));
      await saveWorkbookDraftAction(
        moduleData.id, dayNumber, activity.title, activity.id, buildPayload()
      );
      setSaved(true);
      toast.success('Draft saved');
    } catch (err: any) {
      toast.error(err.message);
    }
    setSaving(false);
  };

  const handleSaveLocal = () => {
    if (isLocked) return;
    if (!previewMode) localStorage.setItem(storageKey, JSON.stringify(answers));
    setSaved(true);
    toast.success(previewMode ? 'Preview — save is disabled' : 'Progress saved locally');
  };

  const handleReset = () => {
    if (isLocked) return;
    setConfirmAction('reset');
  };

  const executeReset = () => {
    setAnswers({});
    if (!previewMode) localStorage.removeItem(storageKey);
    setSaved(false);
    setConfirmAction(null);
    toast.success('Workbook reset');
  };

  const handleSubmit = () => {
    if (previewMode || isLocked) return;
    setConfirmAction('submit');
  };

  const executeSubmit = async () => {
    setSaving(true);
    try {
      localStorage.setItem(storageKey, JSON.stringify(answers));
      await submitWorkbookAction(
        moduleData.id, dayNumber, activity.title, activity.id, buildPayload(), 'submit'
      );
      setConfirmAction(null);
      toast.success('Workbook submitted for review');
      router.refresh();
    } catch (err: any) {
      toast.error(err.message);
    }
    setSaving(false);
  };

  const sd = moduleData.syllabus_data || {};
  const filledCount = sections.filter(s => (answers[s.id] || '').trim()).length;
  const objectives: string[] = sd.learning_objectives || [];
  const keyContent: string[] = sd.key_content || [];
  const dayLabel = sd.subtitle
    ? `Day ${dayNumber} • ${sd.subtitle}`
    : `Day ${dayNumber}${sd.badge_label ? ` • ${sd.badge_label}` : ''}`;

  const handleExport = (format: 'pdf' | 'word') => {
    setExportOpen(false);
    const exportTitle = activity.title || 'Workbook';
    const exportDayLabel = dayLabel;
    if (format === 'pdf') {
      exportWorkbookAsPdf(exportTitle, exportDayLabel, sections, answers);
    } else {
      exportWorkbookAsWord(exportTitle, exportDayLabel, sections, answers);
    }
    toast.success(`Exporting as ${format.toUpperCase()}…`);
  };

  const hasExamples = sections.some(s => s.example?.trim());

  return (
    <div className="space-y-6 pb-24 max-w-3xl mx-auto">
      <ConfirmDialog
        open={confirmAction === 'submit'}
        title="Submit workbook?"
        message="You will not be able to edit after submission. Your work will be sent to admin for review."
        confirmLabel="Submit"
        loading={saving}
        onConfirm={executeSubmit}
        onCancel={() => setConfirmAction(null)}
      />
      <ConfirmDialog
        open={confirmAction === 'reset'}
        title="Reset workbook?"
        message="This will clear all your answers for this activity."
        confirmLabel="Reset"
        variant="danger"
        onConfirm={executeReset}
        onCancel={() => setConfirmAction(null)}
      />
      {previewMode && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-800">
          Preview mode — this is how students will see this workbook.
        </div>
      )}
      {!previewMode && isLocked && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm text-blue-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          Submitted — status: <strong className="capitalize">{status.replace('_', ' ')}</strong>. Awaiting admin review.
        </div>
      )}

      {/* Top nav */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sticky top-0 bg-gray-50/95 backdrop-blur-md z-10 py-4 -mx-2 px-2 border-b border-gray-200">
        <div>
          <Link
            href={resolvedDayBackHref}
            className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 mb-1"
          >
            <ArrowLeft className="w-4 h-4" /> Day {dayNumber}
          </Link>
          <p className="text-sm text-gray-500">
            Activity {activityIndex + 1} of {totalActivities}:{' '}
            <span className="font-semibold text-gray-900">{activity.title}</span>
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-gray-100 text-gray-600 border border-gray-200">
            {filledCount}/{sections.length} sections
          </span>
          {hasExamples && (
            <button
              type="button"
              onClick={() => setShowExample(!showExample)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm border border-gray-200 rounded-lg hover:bg-white bg-white"
            >
              {showExample ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {showExample ? 'Hide example' : 'Show example'}
            </button>
          )}
          <div className="relative" ref={exportRef}>
            <button
              type="button"
              onClick={() => setExportOpen(!exportOpen)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm border border-gray-200 rounded-lg hover:bg-white bg-white"
            >
              <Download className="w-3.5 h-3.5" /> Export
              <ChevronDown className="w-3 h-3 opacity-50" />
            </button>
            {exportOpen && (
              <div className="absolute right-0 mt-1 w-40 bg-white border border-gray-200 rounded-xl shadow-lg py-1 z-20">
                <button
                  type="button"
                  onClick={() => handleExport('pdf')}
                  className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50"
                >
                  Export as PDF
                </button>
                <button
                  type="button"
                  onClick={() => handleExport('word')}
                  className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50"
                >
                  Export as Word
                </button>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm border border-gray-200 rounded-lg hover:bg-white bg-white"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
          <button
            type="button"
            onClick={handleSaveDraft}
            disabled={saving || isLocked}
            className="flex items-center gap-1.5 px-4 py-1.5 text-sm font-semibold bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-lg hover:opacity-90 disabled:opacity-50"
          >
            {saved ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
            Save
          </button>
        </div>
      </div>

      {/* Objectives & context */}
      <div className="bg-blue-50 border border-blue-100 rounded-2xl overflow-hidden">
        <div className="flex items-start gap-4 p-5 md:p-6">
          <div className="w-11 h-11 rounded-xl bg-blue-600 flex items-center justify-center flex-shrink-0">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-1">
              {dayLabel}
            </p>
            <h1 className="text-xl font-bold text-gray-900">{activity.title}</h1>
          </div>
          <button
            type="button"
            onClick={() => setShowContext(!showContext)}
            className="flex items-center gap-1 text-sm font-semibold text-blue-700 hover:text-blue-900 flex-shrink-0"
          >
            {showContext ? 'Hide details' : 'Show objectives & context'}
            {showContext ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
        {showContext && (
          <div className="px-5 md:px-6 pb-6 pt-0 border-t border-blue-100/80 space-y-5">
            {activity.description && (
              <p className="text-sm text-gray-700 leading-relaxed">{activity.description}</p>
            )}
            <div className="grid md:grid-cols-2 gap-5">
              {objectives.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-3 flex items-center gap-1.5">
                    <Target className="w-3.5 h-3.5" /> Learning Objectives
                  </p>
                  <ul className="space-y-2">
                    {objectives.map((obj, i) => (
                      <li key={i} className="flex gap-2 text-sm text-gray-700">
                        <CheckCircle2 className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                        {obj}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {keyContent.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-3 flex items-center gap-1.5">
                    <List className="w-3.5 h-3.5" /> Key Content
                  </p>
                  <ul className="space-y-1.5">
                    {keyContent.map((item, i) => (
                      <li key={i} className="flex gap-2 text-sm text-blue-800">
                        <span className="text-blue-500 mt-1.5 w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Sections */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8 space-y-10 shadow-sm">
        {sections.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No workbook sections for this activity yet.</p>
        ) : (
          sections.map((section: any) => (
            <div key={section.id} className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold flex-shrink-0">
                  {section.number}
                </div>
                <h2 className="font-bold text-gray-900">{section.title}</h2>
              </div>
              <textarea
                rows={4}
                value={answers[section.id] || ''}
                onChange={e => handleChange(section.id, e.target.value)}
                placeholder={section.placeholder || 'Type your answer here...'}
                disabled={isLocked}
                readOnly={isLocked}
                className={`w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[hsl(var(--primary))]/30 focus:border-[hsl(var(--primary))] outline-none resize-y transition-colors ${isLocked ? 'bg-gray-100 cursor-not-allowed' : 'bg-gray-50 focus:bg-white'}`}
              />
              {showExample && section.example?.trim() && (
                <div className="flex gap-3 p-4 bg-amber-50 border border-amber-100 rounded-xl">
                  <Lightbulb className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-amber-800 uppercase tracking-wide mb-1">Example</p>
                    <p className="text-sm text-amber-900/90 leading-relaxed">{section.example}</p>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Footer actions */}
      <div className="flex flex-col sm:flex-row justify-between gap-3">
        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold hover:bg-white"
          >
            <RotateCcw className="w-4 h-4" /> Reset
          </button>
          <Link
            href={resolvedDayBackHref}
            className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold hover:bg-white"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Day
          </Link>
        </div>
        <div className="flex gap-3">
          {!previewMode && !isLocked && (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={saving || sections.length === 0}
              className="flex items-center gap-2 px-5 py-2.5 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-xl text-sm font-semibold hover:opacity-90 disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save Workbook
            </button>
          )}
          {resolvedNextHref && (
            <Link
              href={resolvedNextHref}
              className="flex items-center gap-2 px-5 py-2.5 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-xl text-sm font-semibold hover:opacity-90"
            >
              Next Activity <ChevronRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
