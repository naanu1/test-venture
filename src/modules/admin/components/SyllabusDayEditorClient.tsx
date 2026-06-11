'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft, Plus, Save, ChevronDown, ChevronUp, Clock, Target, BookOpen,
  Trash2, Loader2, X, CheckCircle2, FileText, Link2,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { ConfirmDialog } from '@/lib/ui/ConfirmDialog';
import {
  updateSyllabusDayAction, addSyllabusActivityAction, updateSyllabusActivityAction,
  deleteSyllabusActivityAction,
} from '@/modules/admin/actions/syllabus';
import {
  DAY_COLOR_MAP, type Syllabus, type SyllabusDay, type DayColorTheme,
  type MaterialItem, type LessonContent, normalizeMaterial, hasLessonContent,
} from '@/modules/admin/types/syllabus';
import { useActionLoading } from '@/lib/ui/useActionLoading';
import MaterialPill from '@/lib/ui/MaterialPill';

function MaterialEditorRow({
  material,
  onNameChange,
  onUrlChange,
  onRemove,
}: {
  material: MaterialItem;
  onNameChange: (v: string) => void;
  onUrlChange: (v: string) => void;
  onRemove: () => void;
}) {
  const [editingUrl, setEditingUrl] = useState(false);
  const [urlDraft, setUrlDraft] = useState(material.url || '');

  const saveUrl = () => {
    onUrlChange(urlDraft.trim());
    setEditingUrl(false);
  };

  return (
    <div className="inline-flex items-center gap-1 flex-wrap">
      <span className="inline-flex items-center gap-1.5 text-xs px-2 py-1 bg-gray-100 rounded-full">
        <input
          value={material.name}
          onChange={e => onNameChange(e.target.value)}
          placeholder="Material name"
          className="bg-transparent border-0 focus:outline-none w-28 min-w-[5rem] text-gray-700"
        />
        <button
          type="button"
          onClick={() => {
            setUrlDraft(material.url || '');
            setEditingUrl(!editingUrl);
          }}
          className={`p-1 rounded-full hover:bg-white transition-colors ${material.url ? 'text-[hsl(var(--primary))]' : 'text-gray-400'}`}
          title={material.url ? 'Edit link' : 'Add link'}
        >
          <Link2 className="w-3 h-3" />
        </button>
        <button type="button" onClick={onRemove} className="p-1 text-gray-400 hover:text-red-500">
          <X className="w-3 h-3" />
        </button>
      </span>
      {material.name && material.url && !editingUrl && (
        <MaterialPill name={material.name} url={material.url} />
      )}
      {editingUrl && (
        <div className="flex items-center gap-1 w-full sm:w-auto mt-1 sm:mt-0">
          <input
            value={urlDraft}
            onChange={e => setUrlDraft(e.target.value)}
            placeholder="Paste URL…"
            className="text-xs px-2 py-1 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[hsl(var(--primary))]/25 flex-1 min-w-[12rem]"
          />
          <button type="button" onClick={saveUrl} className="text-xs font-semibold text-[hsl(var(--primary))] px-2">
            Save
          </button>
        </div>
      )}
    </div>
  );
}

function LessonContentModal({
  content,
  onSave,
  onClose,
}: {
  content: LessonContent | null;
  onSave: (c: LessonContent) => Promise<void>;
  onClose: () => void;
}) {
  const [form, setForm] = useState<LessonContent>(content || { title: '', subtitle: '', body: '', notes: '' });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(form);
    } catch {
      /* parent shows toast */
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-gray-900 flex items-center gap-2">
            <FileText className="w-5 h-5 text-[hsl(var(--primary))]" /> Course Content
          </h3>
          <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
        </div>
        <p className="text-xs text-gray-500">Optional lesson notes shown to students alongside this activity.</p>
        {(['title', 'subtitle'] as const).map(field => (
          <div key={field}>
            <label className="text-xs font-semibold text-gray-500 uppercase capitalize">{field}</label>
            <input
              value={form[field] || ''}
              onChange={e => setForm({ ...form, [field]: e.target.value })}
              className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))]/25"
            />
          </div>
        ))}
        <div>
          <label className="text-xs font-semibold text-gray-500 uppercase">Content</label>
          <textarea
            rows={4}
            value={form.body || ''}
            onChange={e => setForm({ ...form, body: e.target.value })}
            placeholder="Main lesson content…"
            className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))]/25 resize-none"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-gray-500 uppercase">Notes</label>
          <textarea
            rows={2}
            value={form.notes || ''}
            onChange={e => setForm({ ...form, notes: e.target.value })}
            placeholder="Additional notes…"
            className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))]/25 resize-none"
          />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold text-gray-600">Cancel</button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-2 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-lg text-sm font-semibold disabled:opacity-60 flex items-center gap-2"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            Save Content
          </button>
        </div>
      </div>
    </div>
  );
}

export default function SyllabusDayEditorClient({
  syllabus,
  initialDay,
}: {
  syllabus: Syllabus;
  initialDay: SyllabusDay;
}) {
  const [day, setDay] = useState({
    ...initialDay,
    activities: (initialDay.activities || []).map(a => ({
      ...a,
      materials: (a.materials || []).map(normalizeMaterial),
    })),
  });
  const [expandedActivity, setExpandedActivity] = useState<string | null>(day.activities?.[0]?.id || null);
  const [lessonModal, setLessonModal] = useState<{ actId: string; content: LessonContent | null } | null>(null);
  const { run, isLoading } = useActionLoading();
  const [confirm, setConfirm] = useState<{
    title: string;
    message: string;
    onConfirm: () => Promise<void>;
  } | null>(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

  const colors = DAY_COLOR_MAP[day.color_theme as DayColorTheme] || DAY_COLOR_MAP.blue;
  const themeOptions: DayColorTheme[] = ['blue', 'purple', 'green', 'orange', 'red'];

  const handleSaveDay = () =>
    run('save-day', async () => {
      try {
        await updateSyllabusDayAction(day.id, {
          title: day.title,
          subtitle: day.subtitle || '',
          color_theme: day.color_theme,
          duration_hours: day.duration_hours,
          learning_objectives: day.learning_objectives,
          key_content: day.key_content,
          week_number: day.week_number,
        });
        toast.success('Day saved');
      } catch (err: any) {
        toast.error(err.message);
      }
    });

  const handleAddActivity = () =>
    run('add-activity', async () => {
      try {
        const act = await addSyllabusActivityAction(day.id);
        setDay({
          ...day,
          activities: [...(day.activities || []), { ...act, materials: [], workbook_sections: [] }],
        });
        setExpandedActivity(act.id);
        toast.success('Activity added');
      } catch (err: any) {
        toast.error(err.message);
      }
    });

  const updateActivity = (actId: string, field: string, value: unknown) => {
    setDay({
      ...day,
      activities: (day.activities || []).map(a =>
        a.id === actId ? { ...a, [field]: value } : a
      ),
    });
  };

  const saveActivity = (actId: string) =>
    run(`save-act-${actId}`, async () => {
      const act = day.activities?.find(a => a.id === actId);
      if (!act) return;
      try {
        await updateSyllabusActivityAction(actId, {
          title: act.title,
          duration_minutes: act.duration_minutes,
          description: act.description,
          materials: act.materials,
          outcome: act.outcome,
          workbook_sections: act.workbook_sections,
          lesson_content: act.lesson_content,
        });
        toast.success('Activity saved');
      } catch (err: any) {
        toast.error(err.message);
      }
    });

  const deleteActivity = (actId: string) => {
    setConfirm({
      title: 'Delete this activity?',
      message: 'This activity and its workbook sections will be permanently removed.',
      onConfirm: async () => {
        await run(`del-act-${actId}`, async () => {
          try {
            await deleteSyllabusActivityAction(actId);
            setDay({ ...day, activities: (day.activities || []).filter(a => a.id !== actId) });
            toast.success('Activity deleted');
          } catch (err: any) {
            toast.error(err.message);
          }
        });
      },
    });
  };

  const runConfirm = async () => {
    if (!confirm) return;
    setConfirmLoading(true);
    try {
      await confirm.onConfirm();
      setConfirm(null);
    } finally {
      setConfirmLoading(false);
    }
  };

  const addMaterial = (actId: string) => {
    const act = day.activities?.find(a => a.id === actId);
    if (!act) return;
    updateActivity(actId, 'materials', [...(act.materials || []), { name: '', url: '' }]);
  };

  const updateMaterial = (actId: string, index: number, field: keyof MaterialItem, value: string) => {
    const act = day.activities?.find(a => a.id === actId);
    if (!act) return;
    const materials = [...(act.materials || [])];
    materials[index] = { ...materials[index], [field]: value };
    updateActivity(actId, 'materials', materials);
  };

  const removeMaterial = (actId: string, index: number) => {
    const act = day.activities?.find(a => a.id === actId);
    if (!act) return;
    updateActivity(actId, 'materials', (act.materials || []).filter((_, i) => i !== index));
  };

  const updateObjective = (index: number, value: string) => {
    const objs = [...(day.learning_objectives || [])];
    objs[index] = value;
    setDay({ ...day, learning_objectives: objs });
  };

  const addObjective = () => setDay({ ...day, learning_objectives: [...(day.learning_objectives || []), ''] });
  const updateKeyContent = (index: number, value: string) => {
    const items = [...(day.key_content || [])];
    items[index] = value;
    setDay({ ...day, key_content: items });
  };
  const addKeyContent = () => setDay({ ...day, key_content: [...(day.key_content || []), ''] });

  const handleSaveLessonContent = async (actId: string, content: LessonContent) => {
    setDay(prev => ({
      ...prev,
      activities: (prev.activities || []).map(a =>
        a.id === actId ? { ...a, lesson_content: content } : a
      ),
    }));
    try {
      await updateSyllabusActivityAction(actId, { lesson_content: content });
      toast.success('Course content saved');
      setLessonModal(null);
    } catch (err: any) {
      toast.error(err.message || 'Failed to save course content');
      throw err;
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {lessonModal && (
        <LessonContentModal
          content={lessonModal.content}
          onSave={c => handleSaveLessonContent(lessonModal.actId, c)}
          onClose={() => setLessonModal(null)}
        />
      )}

      <Link href={`/admin/programs/syllabi/${syllabus.id}`} className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-[hsl(var(--primary))]">
        <ArrowLeft className="w-4 h-4" /> Back to {syllabus.name}
      </Link>

      {/* Day header */}
      <div className={`rounded-2xl border p-6 md:p-8 shadow-sm ${colors.bg} ${colors.border}`}>
        <div className="flex flex-col md:flex-row md:items-start gap-4">
          <div className={`w-14 h-14 rounded-2xl ${colors.icon} flex items-center justify-center flex-shrink-0`}>
            <Target className="w-7 h-7 text-white" />
          </div>
          <div className="flex-1 space-y-3 min-w-0">
            <div className="flex flex-wrap gap-2 items-center">
              <span className={`text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded ${colors.text} bg-white/70`}>
                {syllabus.structure_type === 'weekly' ? `Week ${day.week_number || 1} · ` : ''}Day {day.day_number}
              </span>
              <select
                value={day.color_theme}
                onChange={e => setDay({ ...day, color_theme: e.target.value as DayColorTheme })}
                className="text-xs px-2 py-0.5 border border-white/50 rounded bg-white/70"
              >
                {themeOptions.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <span className="text-xs text-gray-500 flex items-center gap-1 bg-white/70 px-2 py-0.5 rounded">
                <Clock className="w-3 h-3" />
                <input
                  type="number"
                  step="0.5"
                  value={day.duration_hours || ''}
                  onChange={e => setDay({ ...day, duration_hours: parseFloat(e.target.value) || null })}
                  className="w-10 bg-transparent border-0 focus:outline-none text-xs"
                /> hrs
              </span>
            </div>
            <input
              value={day.title}
              onChange={e => setDay({ ...day, title: e.target.value })}
              className="text-2xl font-bold text-gray-900 w-full bg-transparent border-0 focus:outline-none"
            />
            <input
              value={day.subtitle || ''}
              onChange={e => setDay({ ...day, subtitle: e.target.value })}
              placeholder="Day subtitle…"
              className="text-gray-600 w-full bg-transparent border-0 focus:outline-none italic text-sm"
            />
          </div>
          <button
            type="button"
            onClick={handleSaveDay}
            disabled={isLoading('save-day')}
            className="flex items-center gap-2 px-4 py-2 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-xl text-sm font-semibold hover:opacity-90 disabled:opacity-60 flex-shrink-0"
          >
            {isLoading('save-day') ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Day
          </button>
        </div>
      </div>

      {/* Objectives + Key Content */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-gray-900 flex items-center gap-2 text-sm">
              <Target className="w-4 h-4 text-[hsl(var(--primary))]" /> Learning Objectives
            </h3>
            <button type="button" onClick={addObjective} className="text-xs text-[hsl(var(--primary))] font-semibold">+ Add</button>
          </div>
          <div className="space-y-2">
            {(day.learning_objectives || []).map((obj, i) => (
              <div key={i} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-500 mt-2 flex-shrink-0" />
                <input
                  value={obj}
                  onChange={e => updateObjective(i, e.target.value)}
                  placeholder="Learning objective…"
                  className="flex-1 text-sm text-gray-700 border-b border-gray-100 py-1 focus:outline-none focus:border-[hsl(var(--primary))]"
                />
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-gray-900 flex items-center gap-2 text-sm">
              <BookOpen className="w-4 h-4 text-[hsl(var(--primary))]" /> Key Content
            </h3>
            <button type="button" onClick={addKeyContent} className="text-xs text-[hsl(var(--primary))] font-semibold">+ Add</button>
          </div>
          <div className="space-y-2">
            {(day.key_content || []).map((item, i) => (
              <div key={i} className="flex items-start gap-2">
                <span className="text-blue-500 mt-1">•</span>
                <input
                  value={item}
                  onChange={e => updateKeyContent(i, e.target.value)}
                  placeholder="Key content item…"
                  className="flex-1 text-sm text-gray-700 border-b border-gray-100 py-1 focus:outline-none focus:border-[hsl(var(--primary))]"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Activities */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Activities & Workbooks</h2>
          <button
            type="button"
            onClick={handleAddActivity}
            disabled={isLoading('add-activity')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-lg text-xs font-semibold hover:opacity-90 disabled:opacity-60"
          >
            {isLoading('add-activity') ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
            Add Activity
          </button>
        </div>

        <div className="space-y-3">
          {(day.activities || []).map(act => {
            const isExpanded = expandedActivity === act.id;
            const saving = isLoading(`save-act-${act.id}`);
            return (
              <div key={act.id} className="bg-white border border-blue-100/80 rounded-2xl overflow-hidden shadow-sm">
                <button
                  type="button"
                  onClick={() => setExpandedActivity(isExpanded ? null : act.id)}
                  className="w-full flex items-center gap-4 p-5 text-left hover:bg-blue-50/20 transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold flex-shrink-0">
                    {act.activity_number}
                  </div>
                  <div className="flex-1 min-w-0">
                    <input
                      value={act.title}
                      onClick={e => e.stopPropagation()}
                      onChange={e => updateActivity(act.id, 'title', e.target.value)}
                      className="font-bold text-gray-900 w-full bg-transparent border-0 focus:outline-none"
                    />
                    <span className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3" />
                      <input
                        type="number"
                        value={act.duration_minutes || ''}
                        onClick={e => e.stopPropagation()}
                        onChange={e => updateActivity(act.id, 'duration_minutes', parseInt(e.target.value) || null)}
                        className="w-12 bg-transparent border-0 focus:outline-none text-xs"
                      /> min
                      {hasLessonContent(act.lesson_content) && (
                        <span className="ml-2 text-[hsl(var(--primary))]">· has course content</span>
                      )}
                    </span>
                  </div>
                  {isExpanded ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
                </button>

                {isExpanded && (
                  <div className="px-5 pb-5 space-y-4 border-t border-blue-50">
                    <textarea
                      value={act.description || ''}
                      onChange={e => updateActivity(act.id, 'description', e.target.value)}
                      placeholder="Activity description…"
                      rows={3}
                      className="w-full text-sm text-gray-600 border border-gray-100 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))]/20 resize-none mt-4"
                    />

                    {/* Materials with optional links */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Materials</p>
                        <button type="button" onClick={() => addMaterial(act.id)} className="text-xs text-[hsl(var(--primary))] font-semibold">+ Add</button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {(act.materials || []).map((mat, i) => (
                          <MaterialEditorRow
                            key={i}
                            material={mat}
                            onNameChange={v => updateMaterial(act.id, i, 'name', v)}
                            onUrlChange={v => updateMaterial(act.id, i, 'url', v)}
                            onRemove={() => removeMaterial(act.id, i)}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="p-3 bg-green-50 border border-green-100 rounded-xl">
                      <p className="text-xs font-bold text-green-800 mb-1 flex items-center gap-1">
                        <Target className="w-3.5 h-3.5" /> Outcome
                      </p>
                      <input
                        value={act.outcome || ''}
                        onChange={e => updateActivity(act.id, 'outcome', e.target.value)}
                        placeholder="Expected outcome…"
                        className="text-sm text-green-700 w-full bg-transparent border-0 focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/admin/programs/syllabi/${syllabus.id}/workbook/${act.id}?dayId=${day.id}`}
                        className="flex items-center gap-2 px-4 py-2.5 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-xl text-sm font-semibold hover:opacity-90"
                      >
                        <BookOpen className="w-4 h-4" /> Workbook
                      </Link>
                      <button
                        type="button"
                        onClick={() => setLessonModal({ actId: act.id, content: act.lesson_content || null })}
                        className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold hover:bg-gray-50"
                      >
                        <FileText className="w-4 h-4" /> Course Content
                      </button>
                      <button
                        type="button"
                        onClick={() => saveActivity(act.id)}
                        disabled={saving}
                        className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold hover:bg-gray-50 disabled:opacity-60 flex items-center gap-2"
                      >
                        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        Save Activity
                      </button>
                      <button type="button" onClick={() => deleteActivity(act.id)} className="p-2 text-gray-400 hover:text-red-500 ml-auto">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <ConfirmDialog
        open={!!confirm}
        title={confirm?.title || ''}
        message={confirm?.message || ''}
        variant="danger"
        confirmLabel="Delete"
        loading={confirmLoading}
        onConfirm={runConfirm}
        onCancel={() => !confirmLoading && setConfirm(null)}
      />
    </div>
  );
}
