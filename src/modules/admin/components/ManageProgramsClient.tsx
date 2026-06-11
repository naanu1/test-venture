'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Plus, Layers, BookOpen, Calendar, Users, CheckCircle,
  X, Search, FileText, Eye, Trash2, ChevronRight, Sparkles, Settings2,
} from 'lucide-react';
import { createProgramAction, deleteProgramAction } from '@/modules/programs/actions';
import {
  createSyllabusFromTemplateAction, createBlankSyllabusAction, deleteSyllabusAction,
  syncSyllabusToProgramAction,
} from '@/modules/admin/actions/syllabus';
import { toast } from 'react-hot-toast';
import { ConfirmDialog } from '@/lib/ui/ConfirmDialog';

type Tab = 'programs' | 'syllabi';

const PROGRAM_TYPES = [
  { value: '5-day', label: '5-Day Sprint' },
  { value: '10-week', label: '10-Week Accelerator' },
  { value: '12-week', label: '12-Week Program' },
  { value: 'custom', label: 'Custom Program' },
];

const STATUS_OPTIONS = [
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
];

export default function ManageProgramsClient({
  initialPrograms,
  initialSyllabi,
}: {
  initialPrograms: any[];
  initialSyllabi: any[];
}) {
  const [tab, setTab] = useState<Tab>('programs');
  const [programs, setPrograms] = useState(initialPrograms);
  const [syllabi, setSyllabi] = useState(initialSyllabi);
  const [search, setSearch] = useState('');
  const [showProgramModal, setShowProgramModal] = useState(false);
  const [showSyllabusModal, setShowSyllabusModal] = useState(false);
  const [submitting, setSubmitting] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<{
    title: string;
    message: string;
    variant?: 'danger' | 'default';
    onConfirm: () => Promise<void>;
  } | null>(null);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const router = useRouter();

  const [programForm, setProgramForm] = useState({
    name: '',
    description: '',
    type: '5-day',
    start_date: '',
    end_date: '',
    status: 'upcoming',
    max_participants: '',
    syllabus_id: '',
  });

  const filteredPrograms = programs.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );
  const filteredSyllabi = syllabi.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreateProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting('program');
    try {
      const newProgram = await createProgramAction({
        name: programForm.name,
        description: programForm.description,
        type: programForm.type,
        start_date: programForm.start_date || null,
        end_date: programForm.end_date || null,
        status: programForm.status as 'upcoming' | 'active' | 'completed',
        max_participants: programForm.max_participants ? parseInt(programForm.max_participants) : null,
        syllabus_id: programForm.syllabus_id || null,
      });
      let programToAdd = newProgram;
      if (programForm.syllabus_id) {
        const sync = await syncSyllabusToProgramAction(newProgram.id, programForm.syllabus_id);
        programToAdd = { ...newProgram, syllabus_id: programForm.syllabus_id, syllabi: sync.syllabus };
      }
      setPrograms([programToAdd, ...programs]);
      setShowProgramModal(false);
      setProgramForm({ name: '', description: '', type: '5-day', start_date: '', end_date: '', status: 'upcoming', max_participants: '', syllabus_id: '' });
      toast.success('Program created');
    } catch (err: any) {
      toast.error(err.message || 'Failed to create program');
    }
    setSubmitting(null);
  };

  const handleCreateSyllabus = async (
    mode: 'template' | 'blank-daily' | 'blank-weekly'
  ) => {
    setSubmitting(mode);
    try {
      const syllabus =
        mode === 'template'
          ? await createSyllabusFromTemplateAction(true)
          : mode === 'blank-weekly'
            ? await createBlankSyllabusAction({ structure_type: 'weekly', total_weeks: 10 })
            : await createBlankSyllabusAction({ structure_type: 'daily' });
      setSyllabi(prev => [{ ...syllabus, syllabus_days: [] }, ...prev]);
      setShowSyllabusModal(false);
      toast.success('Syllabus created');
      router.push(`/admin/programs/syllabi/${syllabus.id}`);
    } catch (err: any) {
      toast.error(err.message || 'Failed to create syllabus');
    }
    setSubmitting(null);
  };

  const handleDeleteSyllabus = (id: string) => {
    setConfirm({
      title: 'Delete syllabus?',
      message: 'This cannot be undone. All days and activities in this syllabus will be permanently removed.',
      variant: 'danger',
      onConfirm: async () => {
        const result = await deleteSyllabusAction(id);
        if (!result.success) {
          toast.error('error' in result ? result.error : 'Failed to delete syllabus');
          return;
        }
        setSyllabi(prev => prev.filter(s => s.id !== id));
        toast.success('Syllabus deleted');
      },
    });
  };

  const handleDeleteProgram = (id: string, name: string) => {
    setConfirm({
      title: `Delete "${name}"?`,
      message: 'This cannot be undone. The program will be permanently removed. Programs with enrolled students cannot be deleted.',
      variant: 'danger',
      onConfirm: async () => {
        setSubmitting(`delete-program-${id}`);
        const result = await deleteProgramAction(id);
        if (!result.success) {
          toast.error('error' in result ? result.error : 'Failed to delete program');
          setSubmitting(null);
          return;
        }
        setPrograms(prev => prev.filter(p => p.id !== id));
        toast.success('Program deleted');
        setSubmitting(null);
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

  const publishedCount = programs.filter(p => p.published).length;
  const activeCount = programs.filter(p => p.status === 'active').length;
  const syllabiPublishedCount = syllabi.filter(s => s.status === 'published').length;
  const syllabiDraftCount = syllabi.filter(s => s.status !== 'published').length;
  const totalSyllabusDays = syllabi.reduce(
    (sum, s) => sum + (s.syllabus_days?.length || 0),
    0
  );

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="relative overflow-hidden bg-white border border-gray-200/80 rounded-2xl shadow-sm">
        <div className="absolute inset-0 bg-gradient-to-r from-[hsl(var(--primary))]/8 via-transparent to-transparent pointer-events-none" />
        <div className="relative p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-9 h-9 rounded-xl bg-[hsl(var(--primary))]/10 flex items-center justify-center">
                <Layers className="w-5 h-5 text-[hsl(var(--primary))]" />
              </div>
              <h1 className="text-xl md:text-2xl font-bold text-gray-900 tracking-tight">Manage Programs</h1>
            </div>
            <p className="text-gray-500 text-sm ml-11">Create programs, syllabi, and workbooks</p>
          </div>
          <button
            type="button"
            onClick={() => tab === 'programs' ? setShowProgramModal(true) : setShowSyllabusModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-xl font-semibold hover:opacity-90 transition-opacity shadow-sm text-sm"
          >
            <Plus className="w-4 h-4" />
            {tab === 'programs' ? 'New Program' : 'New Syllabus'}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-gray-100 rounded-xl w-fit">
        {[
          { id: 'programs' as Tab, label: 'Programs', icon: Layers, count: programs.length },
          { id: 'syllabi' as Tab, label: 'Syllabi', icon: BookOpen, count: syllabi.length },
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === t.id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <t.icon className="w-4 h-4" />
            {t.label} ({t.count})
          </button>
        ))}
      </div>

      {/* Stats */}
      {tab === 'programs' && programs.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Total Programs', value: programs.length, icon: Layers, accent: 'from-emerald-500/10 to-transparent' },
            { label: 'Published', value: publishedCount, icon: CheckCircle, accent: 'from-green-500/10 to-transparent' },
            { label: 'Active', value: activeCount, icon: Sparkles, accent: 'from-blue-500/10 to-transparent' },
            { label: 'Syllabi Library', value: syllabi.length, icon: BookOpen, accent: 'from-purple-500/10 to-transparent' },
          ].map(stat => (
            <div
              key={stat.label}
              className="relative overflow-hidden bg-white border border-gray-200/80 rounded-2xl p-4 shadow-sm"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${stat.accent} pointer-events-none`} />
              <div className="relative">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{stat.label}</span>
                  <stat.icon className="w-4 h-4 text-[hsl(var(--primary))]" />
                </div>
                <p className="text-2xl font-bold text-gray-900 tabular-nums">{stat.value}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'syllabi' && syllabi.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Total Syllabi', value: syllabi.length, icon: BookOpen, accent: 'from-blue-500/10 to-transparent' },
            { label: 'Published', value: syllabiPublishedCount, icon: CheckCircle, accent: 'from-green-500/10 to-transparent' },
            { label: 'Drafts', value: syllabiDraftCount, icon: FileText, accent: 'from-amber-500/10 to-transparent' },
            { label: 'Curriculum Days', value: totalSyllabusDays, icon: Layers, accent: 'from-purple-500/10 to-transparent' },
          ].map(stat => (
            <div
              key={stat.label}
              className="relative overflow-hidden bg-white border border-gray-200/80 rounded-2xl p-4 shadow-sm"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${stat.accent} pointer-events-none`} />
              <div className="relative">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{stat.label}</span>
                  <stat.icon className="w-4 h-4 text-[hsl(var(--primary))]" />
                </div>
                <p className="text-2xl font-bold text-gray-900 tabular-nums">{stat.value}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder={tab === 'programs' ? 'Search programs...' : 'Search syllabi...'}
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))]/30 focus:border-[hsl(var(--primary))]"
        />
      </div>

      {/* Programs Tab */}
      {tab === 'programs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredPrograms.map(program => (
            <article
              key={program.id}
              className="group relative bg-white border border-gray-200/80 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg hover:border-[hsl(var(--primary))]/25 transition-all duration-300"
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[hsl(var(--primary))] via-emerald-400 to-[hsl(var(--primary))]/40 opacity-80" />
              <div className="p-5 pb-4">
                <div className="flex justify-between items-start mb-4">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[hsl(var(--primary))]/15 to-[hsl(var(--primary))]/5 flex items-center justify-center ring-1 ring-[hsl(var(--primary))]/10">
                    <Layers className="w-5 h-5 text-[hsl(var(--primary))]" />
                  </div>
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                    program.published ? 'bg-green-50 text-green-700 border border-green-200' :
                    program.status === 'active' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                    'bg-amber-50 text-amber-700 border border-amber-200'
                  }`}>
                    {program.published ? 'Published' : program.status || 'Draft'}
                  </span>
                </div>
                <h3 className="font-bold text-gray-900 text-lg mb-1 leading-snug">{program.name}</h3>
                <p className="text-sm text-gray-500 line-clamp-2 min-h-[2.5rem] mb-4">{program.description || 'No description yet.'}</p>
                <div className="flex flex-wrap gap-2 text-xs text-gray-500">
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-gray-50 border border-gray-100 capitalize">
                    <Calendar className="w-3 h-3" />
                    {program.type?.replace('-', ' ')}
                  </span>
                  {program.syllabi && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-gray-50 border border-gray-100">
                      <BookOpen className="w-3 h-3" />
                      {program.syllabi.name}
                    </span>
                  )}
                  {program.max_participants && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-gray-50 border border-gray-100">
                      <Users className="w-3 h-3" />
                      Max {program.max_participants}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 px-5 py-3.5 bg-gray-50/80 border-t border-gray-100">
                <Link
                  href={`/admin/programs/${program.id}`}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity"
                >
                  <Settings2 className="w-3.5 h-3.5" />
                  Manage
                  <ChevronRight className="w-3.5 h-3.5 opacity-70" />
                </Link>
                <button
                  type="button"
                  onClick={() => handleDeleteProgram(program.id, program.name)}
                  disabled={submitting === `delete-program-${program.id}`}
                  className="p-2.5 rounded-xl border border-red-100 text-red-500 hover:bg-red-50 transition-colors disabled:opacity-50"
                  title="Delete program"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
          {filteredPrograms.length === 0 && (
            <div className="col-span-full py-16 text-center bg-white border border-dashed border-gray-200 rounded-2xl">
              <Layers className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="font-semibold text-gray-700">No programs yet</p>
              <p className="text-sm text-gray-400 mt-1">Create your first program to get started.</p>
            </div>
          )}
        </div>
      )}

      {/* Syllabi Tab */}
      {tab === 'syllabi' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredSyllabi.map(syllabus => {
            const dayCount = syllabus.syllabus_days?.length || 0;
            const structureLabel =
              syllabus.structure_type === 'weekly'
                ? `${syllabus.total_weeks || 10}-week`
                : 'Daily';
            return (
              <article
                key={syllabus.id}
                className="group relative bg-white border border-gray-200/80 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg hover:border-blue-200/60 transition-all duration-300"
              >
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-blue-500 via-indigo-400 to-blue-400/40 opacity-80" />
                <div className="p-5 pb-4">
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500/15 to-indigo-500/5 flex items-center justify-center ring-1 ring-blue-500/10">
                      <BookOpen className="w-5 h-5 text-blue-600" />
                    </div>
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                      syllabus.status === 'published'
                        ? 'bg-green-50 text-green-700 border border-green-200'
                        : 'bg-gray-100 text-gray-600 border border-gray-200'
                    }`}>
                      {syllabus.status}
                    </span>
                  </div>
                  <h3 className="font-bold text-gray-900 text-lg mb-1 leading-snug">{syllabus.name}</h3>
                  {syllabus.badge_label && (
                    <p className="text-xs text-[hsl(var(--primary))] font-semibold mb-2">{syllabus.badge_label}</p>
                  )}
                  <p className="text-sm text-gray-500 line-clamp-2 min-h-[2.5rem] mb-4">
                    {syllabus.description || syllabus.subtitle || 'No description yet.'}
                  </p>
                  <div className="flex flex-wrap gap-2 text-xs text-gray-500">
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-gray-50 border border-gray-100">
                      <FileText className="w-3 h-3" />
                      {dayCount} day{dayCount !== 1 ? 's' : ''}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-gray-50 border border-gray-100 capitalize">
                      <Layers className="w-3 h-3" />
                      {structureLabel}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 px-5 py-3.5 bg-gray-50/80 border-t border-gray-100">
                  <Link
                    href={`/admin/programs/syllabi/${syllabus.id}/preview`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:border-blue-200 hover:text-blue-700 transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    View
                  </Link>
                  <Link
                    href={`/admin/programs/syllabi/${syllabus.id}`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity"
                  >
                    <Settings2 className="w-3.5 h-3.5" />
                    Edit
                    <ChevronRight className="w-3.5 h-3.5 opacity-70" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDeleteSyllabus(syllabus.id)}
                    className="p-2.5 rounded-xl border border-red-100 text-red-500 hover:bg-red-50 transition-colors"
                    title="Delete syllabus"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </article>
            );
          })}
          {filteredSyllabi.length === 0 && (
            <div className="col-span-full py-16 text-center bg-white border border-dashed border-gray-200 rounded-2xl">
              <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="font-semibold text-gray-700">No syllabi yet</p>
              <p className="text-sm text-gray-400 mt-1">Create from the 5-Day Sprint template or start blank.</p>
            </div>
          )}
        </div>
      )}

      {/* Create Program Modal */}
      {showProgramModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b border-gray-100 sticky top-0 bg-white">
              <h2 className="text-xl font-bold text-gray-900">New Program</h2>
              <button onClick={() => setShowProgramModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateProgram} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Program Name *</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Cohort 2026-A"
                  value={programForm.name}
                  onChange={e => setProgramForm({ ...programForm, name: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))]/30 focus:border-[hsl(var(--primary))]"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  placeholder="Brief program description..."
                  value={programForm.description}
                  onChange={e => setProgramForm({ ...programForm, description: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))]/30 resize-none"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Program Type *</label>
                <select
                  value={programForm.type}
                  onChange={e => setProgramForm({ ...programForm, type: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))]/30 bg-white"
                >
                  {PROGRAM_TYPES.map(t => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={programForm.start_date}
                    onChange={e => setProgramForm({ ...programForm, start_date: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))]/30"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">End Date</label>
                  <input
                    type="date"
                    value={programForm.end_date}
                    onChange={e => setProgramForm({ ...programForm, end_date: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))]/30"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Status</label>
                  <select
                    value={programForm.status}
                    onChange={e => setProgramForm({ ...programForm, status: e.target.value })}
                    className="w-full px-4 py-2.5 border-2 border-[hsl(var(--primary))] rounded-xl focus:outline-none bg-white font-medium"
                  >
                    {STATUS_OPTIONS.map(s => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Max Participants</label>
                  <input
                    type="number"
                    min="1"
                    placeholder="e.g. 30"
                    value={programForm.max_participants}
                    onChange={e => setProgramForm({ ...programForm, max_participants: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))]/30"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Attach Syllabus (optional)</label>
                <select
                  value={programForm.syllabus_id}
                  onChange={e => setProgramForm({ ...programForm, syllabus_id: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none bg-white"
                >
                  <option value="">— Select later —</option>
                  {syllabi.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowProgramModal(false)} className="px-5 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!!submitting}
                  className="px-5 py-2.5 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-xl text-sm font-semibold hover:opacity-90 disabled:opacity-60"
                >
                  {submitting === 'program' ? 'Creating…' : 'Create Program'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Syllabus Modal */}
      {showSyllabusModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">New Syllabus</h2>
              <button onClick={() => setShowSyllabusModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-gray-500 mb-6">Choose how to create your syllabus. The 5-Day Sprint template includes pre-filled days, activities, and workbook sections.</p>
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => handleCreateSyllabus('template')}
                disabled={!!submitting}
                className="w-full p-4 border-2 border-[hsl(var(--primary))] bg-[hsl(var(--primary))]/5 rounded-xl text-left hover:bg-[hsl(var(--primary))]/10 transition-colors disabled:opacity-50"
              >
                <p className="font-bold text-gray-900">5-Day AI Sprint Template</p>
                <p className="text-sm text-gray-500 mt-1">Pre-filled with 5 days, activities, and workbook sections</p>
                {submitting === 'template' && <p className="text-xs text-[hsl(var(--primary))] mt-2">Creating…</p>}
              </button>
              <button
                type="button"
                onClick={() => handleCreateSyllabus('blank-daily')}
                disabled={!!submitting}
                className="w-full p-4 border border-gray-200 rounded-xl text-left hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                <p className="font-bold text-gray-900">Blank — Daily Structure</p>
                <p className="text-sm text-gray-500 mt-1">Day-by-day curriculum (sprints, short programs)</p>
                {submitting === 'blank-daily' && <p className="text-xs text-gray-400 mt-2">Creating…</p>}
              </button>
              <button
                type="button"
                onClick={() => handleCreateSyllabus('blank-weekly')}
                disabled={!!submitting}
                className="w-full p-4 border border-gray-200 rounded-xl text-left hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                <p className="font-bold text-gray-900">Blank — Weekly Structure</p>
                <p className="text-sm text-gray-500 mt-1">10-week accelerator layout with weeks and days inside each week</p>
                {submitting === 'blank-weekly' && <p className="text-xs text-gray-400 mt-2">Creating…</p>}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!confirm}
        title={confirm?.title || ''}
        message={confirm?.message || ''}
        variant={confirm?.variant}
        confirmLabel="Delete"
        loading={confirmLoading}
        onConfirm={runConfirm}
        onCancel={() => !confirmLoading && setConfirm(null)}
      />
    </div>
  );
}
