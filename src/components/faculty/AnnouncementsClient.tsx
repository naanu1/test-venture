'use client';
/**
 * components/faculty/AnnouncementsClient.tsx
 * 
 * Faculty announcement management UI.
 * Create, view, and delete session announcements.
 * Each announcement can optionally include a Zoom/Meet link and date/time.
 */
import React, { useState, useTransition } from 'react';
import { Megaphone, Plus, Trash2, Video, Calendar, X, Loader2, CheckCircle2 } from 'lucide-react';
import { createAnnouncementAction, deleteAnnouncementAction } from '@/app/actions/faculty';
import { FormField, TextInput, TextAreaInput, SelectInput } from '@/components/shared/FormField';
import { toast } from 'react-hot-toast';

interface AnnouncementsClientProps {
  initialAnnouncements: any[];
  programs: any[];
}

export default function AnnouncementsClient({ initialAnnouncements, programs }: AnnouncementsClientProps) {
  const [announcements, setAnnouncements] = useState(initialAnnouncements);
  const [showForm, setShowForm] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [form, setForm] = useState({
    title: '', description: '', program_id: '', session_date: '', zoom_link: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [successMsg, setSuccessMsg] = useState('');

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
        setSuccessMsg('Announcement created!');
        setTimeout(() => setSuccessMsg(''), 3000);
      } catch (err: any) {
        toast.error('Failed to create: ' + err.message);
      }
    });
  };

  const handleDelete = (id: string) => {
    if (!confirm('Remove this announcement?')) return;
    startTransition(async () => {
      try {
        await deleteAnnouncementAction(id);
        setAnnouncements(prev => prev.filter(a => a.id !== id));
      } catch (err: any) {
        toast.error('Failed to delete: ' + err.message);
      }
    });
  };

  const programOptions = programs.map((p: any) => ({ value: p.id, label: `${p.name} (${p.type})` }));

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-gray-700" />
            <h1 className="text-2xl font-bold text-gray-900">Announcements</h1>
          </div>
          <p className="text-sm text-gray-500 mt-0.5">Schedule sessions and post updates for your students</p>
        </div>
        <button
          onClick={() => setShowForm(s => !s)}
          className="flex items-center gap-2 px-4 py-2.5 bg-gray-900 text-white text-sm font-semibold rounded-xl hover:bg-black transition-colors"
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? 'Cancel' : 'New Announcement'}
        </button>
      </div>

      {/* Success toast */}
      {successMsg && (
        <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-xl text-sm text-green-700">
          <CheckCircle2 className="w-4 h-4" /> {successMsg}
        </div>
      )}

      {/* Create Form */}
      {showForm && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4 animate-in slide-in-from-top-4 duration-200">
          <h2 className="font-bold text-gray-900">New Announcement</h2>

          <FormField label="Title" required error={errors.title}>
            <TextInput value={form.title} onChange={v => { update('title', v); setErrors(e => { const n = { ...e }; delete n.title; return n; }); }}
              placeholder="e.g. Weekly Mentor Session — Design Thinking" />
          </FormField>

          <FormField label="Programme" required error={errors.program_id}>
            <SelectInput value={form.program_id} onChange={v => { update('program_id', v); setErrors(e => { const n = { ...e }; delete n.program_id; return n; }); }}
              options={programOptions} placeholder="Select programme" error={errors.program_id}
              disabled={programs.length === 0} />
            {programs.length === 0 && <p className="text-xs text-amber-600 mt-1">You are not assigned to any programmes yet. Please ask your admin.</p>}
          </FormField>

          <FormField label="Description" hint="What will be covered in this session?">
            <TextAreaInput value={form.description} onChange={v => update('description', v)}
              placeholder="In this session we will cover go-to-market strategy, pricing models..." rows={3} />
          </FormField>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Session date & time" hint="Optional">
              <input type="datetime-local" value={form.session_date} onChange={e => update('session_date', e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-1 focus:ring-gray-400 text-gray-900" />
            </FormField>
            <div />
          </div>

          <FormField label="Zoom / Google Meet link" hint="Optional — students will see a join button">
            <TextInput value={form.zoom_link} onChange={v => update('zoom_link', v)}
              placeholder="https://zoom.us/j/... or https://meet.google.com/..." />
          </FormField>

          <div className="flex gap-3 pt-2">
            <button onClick={handleCreate} disabled={isPending}
              className="flex items-center gap-2 px-5 py-2.5 bg-gray-900 text-white text-sm font-semibold rounded-xl hover:bg-black transition-colors disabled:opacity-50">
              {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Megaphone className="w-4 h-4" />}
              {isPending ? 'Publishing...' : 'Publish Announcement'}
            </button>
            <button onClick={() => setShowForm(false)} className="px-5 py-2.5 text-sm text-gray-500 hover:text-gray-900 border border-gray-200 rounded-xl transition-colors">Cancel</button>
          </div>
        </div>
      )}

      {/* Announcements List */}
      {announcements.length === 0 ? (
        <div className="py-16 text-center bg-white border border-dashed border-gray-200 rounded-2xl">
          <Megaphone className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="font-semibold text-gray-700">No announcements yet</p>
          <p className="text-sm text-gray-400 mt-1">Create your first announcement to schedule a session.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {announcements.map(a => {
            const sessionDate = a.scheduled_at ? new Date(a.scheduled_at) : null;
            const isUpcoming = sessionDate && sessionDate >= new Date();
            const zoomLink = a.meet_link;
            return (
              <div key={a.id} className={`bg-white border rounded-2xl p-5 ${isUpcoming ? 'border-blue-200' : 'border-gray-200'}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-semibold text-gray-900">{a.title}</p>
                      {isUpcoming && <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full uppercase tracking-wide border border-blue-100 flex-shrink-0">Upcoming</span>}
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
                  <button onClick={() => handleDelete(a.id)} disabled={isPending}
                    className="p-2 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors flex-shrink-0">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
