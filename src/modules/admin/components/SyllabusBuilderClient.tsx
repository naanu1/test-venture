'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft, Plus, Save, ChevronRight, Clock, Target, BookOpen,
  CheckCircle2, Trash2, Loader2, Layers, Eye,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { ConfirmDialog } from '@/lib/ui/ConfirmDialog';
import {
  updateSyllabusAction, addSyllabusDayAction, deleteSyllabusDayAction,
} from '@/modules/admin/actions/syllabus';
import { DAY_COLOR_MAP, type Syllabus, type DayColorTheme, type SyllabusDay } from '@/modules/admin/types/syllabus';
import { useActionLoading } from '@/lib/ui/useActionLoading';

export default function SyllabusBuilderClient({ initialSyllabus }: { initialSyllabus: Syllabus }) {
  const [syllabus, setSyllabus] = useState(initialSyllabus);
  const [addWeekTarget, setAddWeekTarget] = useState(1);
  const { run, isLoading } = useActionLoading();
  const [confirm, setConfirm] = useState<{
    title: string;
    message: string;
    onConfirm: () => Promise<void>;
  } | null>(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

  const isWeekly = syllabus.structure_type === 'weekly';
  const totalWeeks = syllabus.total_weeks || 1;
  const days = syllabus.days || [];
  const totalActivities = days.reduce((sum, d) => sum + (d.activities?.length || 0), 0);

  const handleSaveMeta = () =>
    run('save-meta', async () => {
      try {
        await updateSyllabusAction(syllabus.id, {
          name: syllabus.name,
          subtitle: syllabus.subtitle || '',
          description: syllabus.description || '',
          badge_label: syllabus.badge_label,
          outcomes: syllabus.outcomes,
          structure_type: syllabus.structure_type || 'daily',
          total_weeks: syllabus.total_weeks || 1,
        });
        toast.success('Syllabus saved');
      } catch (err: any) {
        toast.error(err.message);
      }
    });

  const handlePublish = () =>
    run('publish', async () => {
      try {
        await updateSyllabusAction(syllabus.id, { status: 'published' });
        setSyllabus({ ...syllabus, status: 'published' });
        toast.success('Syllabus published');
      } catch (err: any) {
        toast.error(err.message);
      }
    });

  const handleAddDay = (weekNumber = 1) =>
    run(`add-day-${weekNumber}`, async () => {
      try {
        const day = await addSyllabusDayAction(syllabus.id, weekNumber);
        setSyllabus({
          ...syllabus,
          days: [...days, day as SyllabusDay],
        });
        toast.success(isWeekly ? `Day added to Week ${weekNumber}` : 'Day added');
      } catch (err: any) {
        toast.error(err.message);
      }
    });

  const handleDeleteDay = (dayId: string) => {
    setConfirm({
      title: 'Delete this day?',
      message: 'This will permanently delete the day and all its activities. This cannot be undone.',
      onConfirm: async () => {
        await run(`delete-day-${dayId}`, async () => {
          try {
            await deleteSyllabusDayAction(dayId);
            setSyllabus({ ...syllabus, days: days.filter(d => d.id !== dayId) });
            toast.success('Day deleted');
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

  const updateOutcome = (index: number, field: string, value: string) => {
    const outcomes = [...(syllabus.outcomes || [])];
    outcomes[index] = { ...outcomes[index], [field]: value };
    setSyllabus({ ...syllabus, outcomes });
  };

  const addOutcome = () => {
    const num = String((syllabus.outcomes?.length || 0) + 1).padStart(2, '0');
    setSyllabus({
      ...syllabus,
      outcomes: [...(syllabus.outcomes || []), { number: num, title: '', description: '' }],
    });
  };

  const renderDayCard = (day: SyllabusDay) => {
    const colors = DAY_COLOR_MAP[day.color_theme as DayColorTheme] || DAY_COLOR_MAP.blue;
    const actCount = day.activities?.length || 0;
    const label = isWeekly ? `W${day.week_number || 1} · Day ${day.day_number}` : `Day ${day.day_number}`;

    return (
      <div
        key={day.id}
        className={`group flex items-center gap-5 p-5 rounded-2xl border transition-all hover:shadow-md ${colors.bg} ${colors.border}`}
      >
        <div className={`w-12 h-12 rounded-xl ${colors.icon} flex items-center justify-center text-white font-bold text-sm flex-shrink-0`}>
          D{day.day_number}
        </div>
        <div className="flex-grow min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className={`text-xs font-bold uppercase tracking-wider ${colors.text}`}>{label}</span>
            <span className="text-xs text-gray-400">· {actCount} activities</span>
            {day.duration_hours != null && (
              <span className="text-xs text-gray-400 flex items-center gap-1">
                · <Clock className="w-3 h-3" /> {day.duration_hours}h
              </span>
            )}
          </div>
          <h3 className="text-lg font-bold text-gray-900">{day.title}</h3>
          {day.subtitle && <p className="text-sm text-gray-500 italic mt-0.5 truncate">{day.subtitle}</p>}
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <Link
            href={`/admin/programs/syllabi/${syllabus.id}/days/${day.id}`}
            className={`px-4 py-2 rounded-xl text-sm font-semibold ${colors.icon} text-white hover:opacity-90 transition-opacity`}
          >
            Edit Day
          </Link>
          <button
            type="button"
            onClick={() => handleDeleteDay(day.id)}
            disabled={isLoading(`delete-day-${day.id}`)}
            className="p-2 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <ChevronRight className="w-5 h-5 text-gray-400 hidden sm:block" />
        </div>
      </div>
    );
  };

  const daysByWeek = isWeekly
    ? Array.from({ length: totalWeeks }, (_, i) => ({
        week: i + 1,
        days: days.filter(d => (d.week_number || 1) === i + 1),
      }))
    : [{ week: 1, days }];

  return (
    <div className="space-y-8 pb-12">
      <Link href="/admin/programs" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-[hsl(var(--primary))]">
        <ArrowLeft className="w-4 h-4" /> Back to Manage Programs
      </Link>

      {/* Header */}
      <div className="relative overflow-hidden bg-white border border-gray-200/80 rounded-2xl shadow-sm">
        <div className="absolute inset-0 bg-gradient-to-br from-[hsl(var(--primary))]/5 to-transparent pointer-events-none" />
        <div className="relative p-6 md:p-8">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
            <div className="flex-1 space-y-3">
              <div className="flex flex-wrap gap-2 items-center">
                <input
                  value={syllabus.badge_label}
                  onChange={e => setSyllabus({ ...syllabus, badge_label: e.target.value })}
                  className="text-xs font-bold text-[hsl(var(--primary))] uppercase tracking-wider bg-[hsl(var(--primary))]/10 px-3 py-1 rounded-full border border-[hsl(var(--primary))]/20 w-auto max-w-[200px]"
                />
                <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                  syllabus.status === 'published' ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-600'
                }`}>
                  {syllabus.status}
                </span>
              </div>
              <input
                value={syllabus.name}
                onChange={e => setSyllabus({ ...syllabus, name: e.target.value })}
                className="text-2xl md:text-3xl font-extrabold text-gray-900 w-full bg-transparent border-0 focus:outline-none p-0 tracking-tight"
              />
              <input
                value={syllabus.subtitle || ''}
                onChange={e => setSyllabus({ ...syllabus, subtitle: e.target.value })}
                placeholder="Curriculum subtitle…"
                className="text-gray-500 w-full bg-transparent border-0 focus:outline-none text-base italic"
              />
              <textarea
                value={syllabus.description || ''}
                onChange={e => setSyllabus({ ...syllabus, description: e.target.value })}
                placeholder="Program description…"
                rows={2}
                className="text-gray-600 w-full bg-transparent border-0 focus:outline-none resize-none leading-relaxed text-sm"
              />
              <div className="flex flex-wrap gap-4 text-sm text-gray-500 pt-1">
                <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-[hsl(var(--primary))]" /> {days.length} days</span>
                <span className="flex items-center gap-1.5"><BookOpen className="w-4 h-4 text-[hsl(var(--primary))]" /> {totalActivities} activities</span>
                <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-[hsl(var(--primary))]" /> Workbooks</span>
              </div>

              {/* Structure settings */}
              <div className="flex flex-wrap gap-3 pt-2">
                <select
                  value={syllabus.structure_type || 'daily'}
                  onChange={e => setSyllabus({ ...syllabus, structure_type: e.target.value as 'daily' | 'weekly' })}
                  className="text-xs px-3 py-1.5 border border-gray-200 rounded-lg bg-white"
                >
                  <option value="daily">Daily structure</option>
                  <option value="weekly">Weekly structure</option>
                </select>
                {isWeekly && (
                  <select
                    value={totalWeeks}
                    onChange={e => setSyllabus({ ...syllabus, total_weeks: parseInt(e.target.value) })}
                    className="text-xs px-3 py-1.5 border border-gray-200 rounded-lg bg-white"
                  >
                    {[5, 10, 12, 16, 20].map(n => (
                      <option key={n} value={n}>{n} weeks</option>
                    ))}
                  </select>
                )}
              </div>
            </div>
            <div className="flex gap-2 flex-shrink-0 flex-wrap">
              <Link
                href={`/admin/programs/syllabi/${syllabus.id}/preview`}
                className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-xl text-sm font-semibold hover:bg-gray-50"
              >
                <Eye className="w-4 h-4" /> View
              </Link>
              <button
                type="button"
                onClick={handleSaveMeta}
                disabled={isLoading('save-meta')}
                className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-xl text-sm font-semibold hover:bg-gray-50 disabled:opacity-60"
              >
                {isLoading('save-meta') ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save
              </button>
              {syllabus.status !== 'published' && (
                <button
                  type="button"
                  onClick={handlePublish}
                  disabled={isLoading('publish')}
                  className="flex items-center gap-2 px-4 py-2 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-xl text-sm font-semibold hover:opacity-90 disabled:opacity-60"
                >
                  Publish
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Outcomes */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
            <Target className="w-4 h-4" /> Program Outcomes
          </h2>
          <button type="button" onClick={addOutcome} className="text-xs font-semibold text-[hsl(var(--primary))] flex items-center gap-1 hover:underline">
            <Plus className="w-3 h-3" /> Add
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
          {(syllabus.outcomes || []).map((outcome, i) => (
            <div key={i} className="bg-white border border-gray-200/80 rounded-xl p-4 space-y-2 shadow-sm">
              <span className="text-sm font-bold text-[hsl(var(--primary))]">{outcome.number}</span>
              <input
                value={outcome.title}
                onChange={e => updateOutcome(i, 'title', e.target.value)}
                placeholder="Outcome title"
                className="font-bold text-gray-900 w-full bg-transparent border-0 focus:outline-none text-sm"
              />
              <textarea
                value={outcome.description}
                onChange={e => updateOutcome(i, 'description', e.target.value)}
                placeholder="Description…"
                rows={2}
                className="text-xs text-gray-500 w-full bg-transparent border-0 focus:outline-none resize-none"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Curriculum */}
      <div>
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
            <Layers className="w-4 h-4" /> Curriculum
          </h2>
          <div className="flex items-center gap-2">
            {isWeekly && (
              <select
                value={addWeekTarget}
                onChange={e => setAddWeekTarget(parseInt(e.target.value))}
                className="text-xs px-2 py-1.5 border border-gray-200 rounded-lg bg-white"
              >
                {Array.from({ length: totalWeeks }, (_, i) => (
                  <option key={i + 1} value={i + 1}>Week {i + 1}</option>
                ))}
              </select>
            )}
            <button
              type="button"
              onClick={() => handleAddDay(isWeekly ? addWeekTarget : 1)}
              disabled={isLoading(`add-day-${isWeekly ? addWeekTarget : 1}`)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-lg text-xs font-semibold hover:opacity-90 disabled:opacity-60"
            >
              {isLoading(`add-day-${isWeekly ? addWeekTarget : 1}`) ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Plus className="w-3.5 h-3.5" />
              )}
              Add Day
            </button>
          </div>
        </div>

        {isWeekly ? (
          <div className="space-y-6">
            {daysByWeek.map(({ week, days: weekDays }) => (
              <div key={week}>
                <h3 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-gray-900 text-white text-xs flex items-center justify-center">W{week}</span>
                  Week {week}
                  <span className="text-xs font-normal text-gray-400">({weekDays.length} days)</span>
                </h3>
                <div className="grid gap-3 pl-2 border-l-2 border-gray-100 ml-3">
                  {weekDays.length === 0 ? (
                    <p className="text-sm text-gray-400 py-4 pl-4">No days in this week yet.</p>
                  ) : (
                    weekDays.map(renderDayCard)
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid gap-3">
            {days.map(renderDayCard)}
            {days.length === 0 && (
              <div className="py-12 text-center bg-white border border-dashed border-gray-200 rounded-2xl">
                <BookOpen className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 text-sm">No days yet. Click &quot;Add Day&quot; to start building.</p>
              </div>
            )}
          </div>
        )}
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
