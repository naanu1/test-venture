'use client';

import React, { useState, useTransition } from 'react';
import { Video, Plus, Trash2, Calendar, X, Loader2, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import {
  createAnnouncementAction,
  deleteAnnouncementAction,
  updateAnnouncementAction,
} from '@/modules/faculty/actions';
import { FormField, TextInput, TextAreaInput, SelectInput } from '@/lib/ui/FormField';
import ConfirmDialog from '@/lib/ui/ConfirmDialog';
import FacultySubNav from '@/modules/faculty/components/FacultySubNav';
import { toast } from 'react-hot-toast';

interface AnnouncementsClientProps {
  initialAnnouncements: any[];
  programs: any[];
}

export default function AnnouncementsClient({ initialAnnouncements, programs }: AnnouncementsClientProps) {
  const [announcements, setAnnouncements] = useState(initialAnnouncements);
  const [showForm, setShowForm] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: '', description: '', program_id: '', session_date: '', zoom_link: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const update = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleCreate = () => {
    const e: Record<string, string> = {};
    if (!form.title.trim()) e.title = 'Required';
    if (!form.program_id) e.program_id = 'Please select a programme';
    if (Object.keys(e).length > 0) { setErrors(e); return; }
    setErrors({});

    startTransition(async () => {
      try {
        const newAnn = await createAnnouncementAction(form);
        setAnnouncements(prev => [{ ...newAnn, programs: programs.find(p => p.id === form.program_id) }, ...prev]);
        setForm({ title: '', description: '', program_id: '', session_date: '', zoom_link: '' });
        setShowForm(false);
        toast.success('Session published — students will see it on Mentors');
      } catch (err: any) {
        toast.error('Failed to create: ' + err.message);
      }
    });
  };

  const handleDelete = () => {
    if (!deleteId) return;
    startTransition(async () => {
      try {
        await deleteAnnouncementAction(deleteId);
        setAnnouncements(prev => prev.filter(a => a.id !== deleteId));
        toast.success('Session removed');
      } catch (err: any) {
        toast.error('Failed to delete: ' + err.message);
      }
      setDeleteId(null);
    });
  };

  const toggleActive = (id: string, current: boolean) => {
    startTransition(async () => {
      try {
        await updateAnnouncementAction(id, { is_active: !current });
        setAnnouncements(prev => prev.map(a => a.id === id ? { ...a, is_active: !current } : a));
        toast.success(!current ? 'Session visible to students' : 'Session hidden from students');
      } catch (err: any) {
        toast.error(err.message);
      }
    });
  };

  const programOptions = programs.map((p: any) => ({ value: p.id, label: `${p.name} (${p.type})` }));

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Video className="w-5 h-5 text-gray-700" />
            <h1 className="text-2xl font-bold text-gray-900">Sessions</h1>
          </div>
          <p className="text-sm text-gray-500 mt-0.5">Schedule mentor sessions — visible to students on Mentors</p>
        </div>
        <button
          onClick={() => setShowForm(s => !s)}
          className="flex items-center gap-2 px-4 py-2.5 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] text-sm font-semibold rounded-xl hover:opacity-90 transition-opacity"
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? 'Cancel' : 'New Session'}
        </button>
      </div>

      <FacultySubNav />

      {showForm && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4 animate-in slide-in-from-top-4 duration-200">
          <h2 className="font-bold text-gray-900">Schedule a Session</h2>

          <FormField label="Title" required error={errors.title}>
            <TextInput value={form.title} onChange={v => { update('title', v); setErrors(e => { const n = { ...e }; delete n.title; return n; }); }}
              placeholder="e.g. Weekly Mentor Session — Design Thinking" />
          </FormField>

          <FormField label="Programme" required error={errors.program_id}>
            <SelectInput value={form.program_id} onChange={v => { update('program_id', v); setErrors(e => { const n = { ...e }; delete n.program_id; return n; }); }}
              options={programOptions} placeholder="Select programme" error={errors.program_id}
              disabled={programs.length === 0} />
            {programs.length === 0 && (
              <p className="text-xs text-amber-600 mt-1">You are not assigned to any programmes yet. Please ask your admin.</p>
            )}
          </FormField>

          <FormField label="Description" hint="What will be covered in this session?">
            <TextAreaInput value={form.description} onChange={v => update('description', v)}
              placeholder="In this session we will cover go-to-market strategy, pricing models..." rows={3} />
          </FormField>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Session date & time" hint="Optional">
              <input type="datetime-local" value={form.session_date} onChange={e => update('session_date', e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-1 focus:ring-[hsl(var(--primary))] text-gray-900" />
            </FormField>
          </div>

          <FormField label="Zoom / Google Meet link" hint="Optional — students will see a join button">
            <TextInput value={form.zoom_link} onChange={v => update('zoom_link', v)}
              placeholder="https://zoom.us/j/... or https://meet.google.com/..." />
          </FormField>

          <div className="flex gap-3 pt-2">
            <button onClick={handleCreate} disabled={isPending}
              className="flex items-center gap-2 px-5 py-2.5 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] text-sm font-semibold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50">
              {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
              {isPending ? 'Publishing...' : 'Publish Session'}
            </button>
            <button onClick={() => setShowForm(false)} className="px-5 py-2.5 text-sm text-gray-500 hover:text-gray-900 border border-gray-200 rounded-xl transition-colors">
              Cancel
            </button>
          </div>
        </div>
      )}

      {announcements.length === 0 ? (
        <div className="py-16 text-center bg-white border border-dashed border-gray-200 rounded-2xl">
          <Video className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="font-semibold text-gray-700">No sessions yet</p>
          <p className="text-sm text-gray-400 mt-1">Create your first session for your students.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {announcements.map(a => {
            const sessionDate = a.scheduled_at ? new Date(a.scheduled_at) : null;
            const isUpcoming = sessionDate && sessionDate >= new Date();
            const zoomLink = a.meet_link;
            const active = a.is_active !== false;
            return (
              <div key={a.id} className={`bg-white border rounded-2xl p-5 ${isUpcoming && active ? 'border-blue-200' : 'border-gray-200'} ${!active ? 'opacity-60' : ''}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <p className="font-semibold text-gray-900">{a.title}</p>
                      {isUpcoming && active && (
                        <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full uppercase tracking-wide border border-blue-100">Upcoming</span>
                      )}
                      {!active && (
                        <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full uppercase">Hidden</span>
                      )}
                    </div>
                    {a.programs?.name && <p className="text-xs text-purple-600 font-medium mb-2">{a.programs.name}</p>}
                    {a.content && <p className="text-sm text-gray-600 mb-3 leading-relaxed">{a.content}</p>}
                    <div className="flex flex-wrap gap-4 text-xs text-gray-500">
                      {sessionDate && (
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5" />
                          {sessionDate.toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </div>
                      )}
                      {zoomLink && (
                        <a href={zoomLink} target="_blank" rel="noopener noreferrer"
                          className="flex items-center gap-1.5 text-blue-600 hover:text-blue-800 font-medium">
                          <Video className="w-3.5 h-3.5" /> Join Link
                        </a>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-1 flex-shrink-0">
                    <button
                      onClick={() => toggleActive(a.id, active)}
                      disabled={isPending}
                      title={active ? 'Hide from students' : 'Show to students'}
                      className="p-2 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      {active ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                    <button onClick={() => setDeleteId(a.id)} disabled={isPending}
                      className="p-2 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={!!deleteId}
        title="Remove session?"
        message="Students will no longer see this session on their Mentors page."
        confirmLabel="Remove"
        variant="danger"
        loading={isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
