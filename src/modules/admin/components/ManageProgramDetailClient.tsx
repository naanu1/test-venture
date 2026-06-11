'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft, BookOpen, Calendar, Users, Clock, CheckCircle, Layers,
  Link2, RefreshCw, Loader2, ExternalLink, Save, Pencil, Trash2, Eye,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { ConfirmDialog } from '@/lib/ui/ConfirmDialog';
import { toggleProgramPublishAction, updateProgramAction, deleteProgramAction } from '@/modules/programs/actions';
import { syncSyllabusToProgramAction, detachSyllabusFromProgramAction } from '@/modules/admin/actions/syllabus';
import { useActionLoading } from '@/lib/ui/useActionLoading';

const STATUS_OPTIONS = [
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
];

export default function ManageProgramDetailClient({
  program: initialProgram,
  syllabi,
  templateCount: initialTemplateCount,
}: {
  program: any;
  syllabi: any[];
  templateCount: number;
}) {
  const router = useRouter();
  const [program, setProgram] = useState(initialProgram);
  const [templateCount, setTemplateCount] = useState(initialTemplateCount);
  const [selectedSyllabusId, setSelectedSyllabusId] = useState(program.syllabus_id || '');
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    name: program.name,
    description: program.description || '',
    status: program.status || 'upcoming',
    start_date: program.start_date || '',
    end_date: program.end_date || '',
    max_participants: program.max_participants?.toString() || '',
  });
  const { run, isLoading } = useActionLoading();
  const [confirm, setConfirm] = useState<{
    title: string;
    message: string;
    variant?: 'danger' | 'default';
    confirmLabel?: string;
    onConfirm: () => Promise<void>;
  } | null>(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

  const attachedSyllabus = program.syllabi;

  const handleTogglePublish = () =>
    run('publish', async () => {
      try {
        const updated = await toggleProgramPublishAction(program.id, !program.published);
        setProgram({ ...program, ...updated });
        toast.success(updated.published ? 'Program published' : 'Program unpublished');
      } catch (err: any) {
        toast.error(err.message);
      }
    });

  const handleSaveDetails = () =>
    run('save-details', async () => {
      try {
        const updated = await updateProgramAction(program.id, {
          name: editForm.name.trim(),
          description: editForm.description.trim(),
          status: editForm.status as 'upcoming' | 'active' | 'completed',
          start_date: editForm.start_date || null,
          end_date: editForm.end_date || null,
          max_participants: editForm.max_participants ? parseInt(editForm.max_participants) : null,
        });
        setProgram(updated);
        setEditing(false);
        toast.success('Program details updated');
      } catch (err: any) {
        toast.error(err.message);
      }
    });

  const handleAttachSyllabus = () => {
    if (!selectedSyllabusId) {
      toast.error('Select a syllabus first');
      return;
    }
    run('attach', async () => {
      try {
        const result = await syncSyllabusToProgramAction(program.id, selectedSyllabusId);
        setProgram({
          ...program,
          syllabus_id: selectedSyllabusId,
          syllabi: result.syllabus,
        });
        setTemplateCount(result.daysSynced);
        toast.success(`Syllabus attached — ${result.daysSynced} modules synced`);
      } catch (err: any) {
        toast.error(err.message);
      }
    });
  };

  const handleResync = () => {
    if (!program.syllabus_id) return;
    run('resync', async () => {
      try {
        const result = await syncSyllabusToProgramAction(program.id, program.syllabus_id);
        setTemplateCount(result.daysSynced);
        toast.success(`Re-synced ${result.daysSynced} modules`);
      } catch (err: any) {
        toast.error(err.message);
      }
    });
  };

  const handleDetach = () => {
    setConfirm({
      title: 'Detach syllabus?',
      message: 'The syllabus will be removed from this program. Workbook templates synced from it will no longer be linked.',
      onConfirm: async () => {
        await run('detach', async () => {
          try {
            await detachSyllabusFromProgramAction(program.id);
            setProgram({ ...program, syllabus_id: null, syllabi: null });
            toast.success('Syllabus detached');
          } catch (err: any) {
            toast.error(err.message);
          }
        });
      },
    });
  };

  const handleDeleteProgram = () => {
    setConfirm({
      title: `Delete "${program.name}"?`,
      message: 'This cannot be undone. Programs with enrolled students cannot be deleted.',
      variant: 'danger',
      confirmLabel: 'Delete',
      onConfirm: async () => {
        await run('delete-program', async () => {
          const result = await deleteProgramAction(program.id);
          if (!result.success) {
            toast.error('error' in result ? result.error : 'Failed to delete program');
            return;
          }
          toast.success('Program deleted');
          router.push('/admin/programs');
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

  const statusColors: Record<string, string> = {
    upcoming: 'bg-amber-50 text-amber-700 border-amber-200',
    active: 'bg-green-50 text-green-700 border-green-200',
    completed: 'bg-gray-100 text-gray-600 border-gray-200',
  };

  return (
    <div className="space-y-6 pb-12">
      <Link href="/admin/programs" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-[hsl(var(--primary))] transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Manage Programs
      </Link>

      {/* Hero header */}
      <div className="relative overflow-hidden bg-white border border-gray-200/80 rounded-2xl shadow-sm">
        <div className="absolute inset-0 bg-gradient-to-br from-[hsl(var(--primary))]/5 via-transparent to-transparent pointer-events-none" />
        <div className="relative p-6 md:p-8">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-3">
                <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${statusColors[program.status] || statusColors.upcoming}`}>
                  {program.status}
                </span>
                {program.published && (
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary))] border border-[hsl(var(--primary))]/20">
                    Live
                  </span>
                )}
                <span className="text-[10px] font-medium text-gray-400 uppercase tracking-wider capitalize">
                  {program.type?.replace('-', ' ')}
                </span>
              </div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">{program.name}</h1>
              <p className="text-gray-500 mt-2 max-w-2xl leading-relaxed">{program.description}</p>
            </div>
            <div className="flex flex-wrap gap-2 flex-shrink-0">
              <button
                type="button"
                onClick={() => setEditing(!editing)}
                className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
              >
                <Pencil className="w-4 h-4" /> Edit Details
              </button>
              <button
                type="button"
                onClick={handleDeleteProgram}
                disabled={isLoading('delete-program')}
                className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border border-red-200 text-red-600 rounded-xl hover:bg-red-50 transition-colors disabled:opacity-60"
              >
                {isLoading('delete-program') ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                Delete
              </button>
              <button
                type="button"
                onClick={handleTogglePublish}
                disabled={isLoading('publish')}
                className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl transition-colors disabled:opacity-60 whitespace-nowrap ${
                  program.published
                    ? 'bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100'
                    : 'bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] hover:opacity-90 shadow-sm'
                }`}
              >
                {isLoading('publish') ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                {program.published ? 'Unpublish' : 'Publish'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Edit form */}
      {editing && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4 shadow-sm">
          <h2 className="font-bold text-gray-900">Edit Program Details</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Name</label>
              <input
                value={editForm.name}
                onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                className="mt-1 w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))]/25"
              />
            </div>
            <div className="md:col-span-2">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Description</label>
              <textarea
                rows={2}
                value={editForm.description}
                onChange={e => setEditForm({ ...editForm, description: e.target.value })}
                className="mt-1 w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))]/25 resize-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</label>
              <select
                value={editForm.status}
                onChange={e => setEditForm({ ...editForm, status: e.target.value })}
                className="mt-1 w-full px-4 py-2.5 border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))]/25"
              >
                {STATUS_OPTIONS.map(s => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Max Participants</label>
              <input
                type="number"
                min={1}
                value={editForm.max_participants}
                onChange={e => setEditForm({ ...editForm, max_participants: e.target.value })}
                className="mt-1 w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))]/25"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Start Date</label>
              <input
                type="date"
                value={editForm.start_date}
                onChange={e => setEditForm({ ...editForm, start_date: e.target.value })}
                className="mt-1 w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))]/25"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">End Date</label>
              <input
                type="date"
                value={editForm.end_date}
                onChange={e => setEditForm({ ...editForm, end_date: e.target.value })}
                className="mt-1 w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))]/25"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setEditing(false)} className="px-4 py-2 text-sm font-semibold text-gray-600 hover:text-gray-900">
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveDetails}
              disabled={isLoading('save-details')}
              className="flex items-center gap-2 px-5 py-2.5 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-xl text-sm font-semibold hover:opacity-90 disabled:opacity-60"
            >
              {isLoading('save-details') ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save Changes
            </button>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Type', value: program.type?.replace('-', ' '), icon: Calendar },
          { label: 'Capacity', value: program.max_participants || '—', icon: Users },
          { label: 'Start', value: program.start_date ? new Date(program.start_date).toLocaleDateString() : '—', icon: Clock },
          { label: 'Synced Modules', value: templateCount, icon: Layers },
        ].map(stat => (
          <div key={stat.label} className="bg-white border border-gray-200/80 rounded-xl p-4 shadow-sm">
            <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">{stat.label}</span>
            <div className="flex items-center gap-2 mt-1.5 font-semibold text-gray-900 capitalize text-sm">
              <stat.icon className="w-4 h-4 text-[hsl(var(--primary))]" />
              {stat.value}
            </div>
          </div>
        ))}
      </div>

      {/* Syllabus attach */}
      <div className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-[hsl(var(--primary))]/10 flex items-center justify-center">
            <Link2 className="w-4 h-4 text-[hsl(var(--primary))]" />
          </div>
          <div>
            <h2 className="font-bold text-gray-900">Attached Syllabus</h2>
            <p className="text-xs text-gray-500">Link curriculum content to this program</p>
          </div>
        </div>

        {attachedSyllabus ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-[hsl(var(--primary))]/5 border border-[hsl(var(--primary))]/15">
            <div>
              <p className="font-bold text-gray-900">{attachedSyllabus.name}</p>
              <p className="text-sm text-gray-500">{attachedSyllabus.badge_label} · {attachedSyllabus.status}</p>
              <p className="text-xs text-gray-400 mt-1">{templateCount} modules synced to student view</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href={`/admin/programs/syllabi/${attachedSyllabus.id}/preview`}
                className="flex items-center gap-1.5 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm font-semibold hover:border-[hsl(var(--primary))]/30 transition-colors"
              >
                <Eye className="w-3.5 h-3.5" /> View
              </Link>
              <Link
                href={`/admin/programs/syllabi/${attachedSyllabus.id}`}
                className="flex items-center gap-1.5 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm font-semibold hover:border-[hsl(var(--primary))]/30 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" /> Edit
              </Link>
              <button
                type="button"
                onClick={handleResync}
                disabled={isLoading('resync')}
                className="flex items-center gap-1.5 px-3 py-2 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-lg text-sm font-semibold hover:opacity-90 disabled:opacity-60"
              >
                {isLoading('resync') ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                Re-sync
              </button>
              <button
                type="button"
                onClick={handleDetach}
                disabled={isLoading('detach')}
                className="px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-60"
              >
                {isLoading('detach') ? 'Detaching…' : 'Detach'}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-gray-500">Select a syllabus and sync it to the student-facing curriculum.</p>
            <div className="flex flex-col sm:flex-row gap-3">
              <select
                value={selectedSyllabusId}
                onChange={e => setSelectedSyllabusId(e.target.value)}
                className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))]/25 bg-white text-sm"
              >
                <option value="">Select a syllabus…</option>
                {syllabi.map(s => (
                  <option key={s.id} value={s.id}>{s.name} ({s.badge_label})</option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleAttachSyllabus}
                disabled={isLoading('attach') || !selectedSyllabusId}
                className="px-5 py-2.5 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-xl text-sm font-semibold hover:opacity-90 disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {isLoading('attach') ? <Loader2 className="w-4 h-4 animate-spin" /> : <BookOpen className="w-4 h-4" />}
                Attach & Sync
              </button>
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={!!confirm}
        title={confirm?.title || ''}
        message={confirm?.message || ''}
        variant={confirm?.variant}
        confirmLabel={confirm?.confirmLabel || 'Confirm'}
        loading={confirmLoading}
        onConfirm={runConfirm}
        onCancel={() => !confirmLoading && setConfirm(null)}
      />
    </div>
  );
}
