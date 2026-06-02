'use client';
/**
 * app/(app)/user/pitch/page.tsx
 * 
 * Pitch Module — user can:
 * 1. Paste a YouTube link for their pitch video
 * 2. Write their pitch deck summary (text or URL)
 * 3. Save to ventures table
 * Status: draft → submitted → reviewed
 */
import React, { useState, useEffect, useTransition } from 'react';
import { Presentation, Video, FileText, CheckCircle2, Loader2, Save, ArrowRight } from 'lucide-react';
import { FormField, TextInput, TextAreaInput } from '@/components/shared/FormField';
import { updateVentureAction, getStudentVentureAction } from '@/app/actions/venture';
import { toast } from 'react-hot-toast';

type PitchData = {
  pitch_video_url: string;
  pitch_deck_url: string;
  pitch_summary: string;
  pitch_status: string;
};

export default function PitchPage() {
  const [venture, setVenture] = useState<any>(null);
  const [pitch, setPitch] = useState<PitchData>({
    pitch_video_url: '', pitch_deck_url: '', pitch_summary: '', pitch_status: 'draft'
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    (async () => {
      try {
        const v = await getStudentVentureAction();
        if (v) {
          setVenture(v);
          if (v) {
            setPitch({
              pitch_video_url: v.pitch_video_url || '',
              pitch_deck_url: v.pitch_deck_url || '',
              pitch_summary: v.pitch_summary || '',
              pitch_status: v.pitch_status || 'draft',
            });
        }
      } catch { /* ignore */ }
      setLoading(false);
    })();
  }, []);

  const handleSave = async (submit = false) => {
    if (!venture) return;
    setSaving(true);
    setSaved(false);
    try {
      const updates = {
        ...pitch,
        pitch_status: submit ? 'submitted' : pitch.pitch_status === 'draft' ? 'draft' : pitch.pitch_status,
      };
      await updateVentureAction(venture.id, updates);
      if (submit) setPitch(p => ({ ...p, pitch_status: 'submitted' }));
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      toast.error('Failed to save. Please try again.');
    }
    setSaving(false);
  };

  const youtubeId = pitch.pitch_video_url.match(/(?:v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/)?.[1];

  const STATUS_CONFIG = {
    draft: { label: 'Draft', color: 'text-gray-500 bg-gray-100' },
    submitted: { label: 'Submitted for Review', color: 'text-blue-700 bg-blue-50 border border-blue-200' },
    reviewed: { label: 'Reviewed', color: 'text-green-700 bg-green-50 border border-green-200' },
  };
  const status = STATUS_CONFIG[pitch.pitch_status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.draft;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-8 h-8 animate-spin text-gray-300" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Presentation className="w-5 h-5 text-gray-700" />
            <h1 className="text-2xl font-bold text-gray-900">Pitch Module</h1>
          </div>
          <p className="text-gray-500 text-sm">Upload your pitch video and deck for faculty review</p>
        </div>
        <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${status.color}`}>{status.label}</span>
      </div>

      {/* Video section */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <Video className="w-5 h-5 text-red-500" />
          <h2 className="font-bold text-gray-900">Pitch Video</h2>
          <span className="text-xs text-gray-400">(YouTube or Loom link)</span>
        </div>

        <FormField label="Video URL">
          <TextInput
            value={pitch.pitch_video_url}
            onChange={v => setPitch(p => ({ ...p, pitch_video_url: v }))}
            placeholder="https://youtube.com/watch?v=... or https://loom.com/share/..."
          />
        </FormField>

        {youtubeId && (
          <div className="aspect-video rounded-xl overflow-hidden bg-gray-100 border border-gray-200">
            <iframe
              src={`https://www.youtube.com/embed/${youtubeId}`}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        )}
      </div>

      {/* Deck section */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <FileText className="w-5 h-5 text-gray-600" />
          <h2 className="font-bold text-gray-900">Pitch Deck</h2>
        </div>

        <FormField label="Pitch deck URL" hint="Google Slides, Canva, or any public link">
          <TextInput
            value={pitch.pitch_deck_url}
            onChange={v => setPitch(p => ({ ...p, pitch_deck_url: v }))}
            placeholder="https://docs.google.com/presentation/d/..."
          />
        </FormField>

        <FormField label="Pitch summary" hint="Describe your startup in 2-3 paragraphs — problem, solution, ask">
          <TextAreaInput
            value={pitch.pitch_summary}
            onChange={v => setPitch(p => ({ ...p, pitch_summary: v }))}
            placeholder="We are building... The problem we solve is... We are asking for..."
            rows={5}
          />
        </FormField>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => handleSave(false)}
          disabled={saving || !venture || pitch.pitch_status === 'reviewed'}
          className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save Draft
        </button>

        {pitch.pitch_status === 'draft' && (
          <button
            onClick={() => handleSave(true)}
            disabled={saving || !venture || (!pitch.pitch_video_url && !pitch.pitch_deck_url)}
            className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-gray-900 text-white rounded-xl hover:bg-black transition-colors disabled:opacity-50"
          >
            <ArrowRight className="w-4 h-4" />
            Submit for Review
          </button>
        )}

        {saved && (
          <div className="flex items-center gap-1.5 text-green-600 text-sm font-medium animate-in fade-in duration-200">
            <CheckCircle2 className="w-4 h-4" />
            Saved!
          </div>
        )}
      </div>

      {!venture && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-700">
          <strong>Note:</strong> You need to be approved by an admin and have your Venture Workspace initialized before submitting a pitch.
        </div>
      )}
    </div>
  );
}
