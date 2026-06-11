'use client';

import React, { useState, useTransition, useEffect, useMemo } from 'react';
import {
  Presentation, Sparkles, Loader2, RefreshCw, Monitor, AlertTriangle,
  Video, FileText, Save, ArrowRight, CheckCircle2,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { FormField, TextInput, TextAreaInput } from '@/lib/ui/FormField';
import { updateVentureAction } from '@/modules/user/actions/venture';
import { generateVentureContentAction } from '@/modules/ai/actions';
import { toast } from 'react-hot-toast';
import {
  buildPitchPrefill,
  countPitchReadinessChecks,
  type PitchPrefill,
} from '@/modules/user/lib/venturePrefill';

const STAGES = [
  { value: 'idea', label: 'Idea' },
  { value: 'concept', label: 'Concept' },
  { value: 'mvp', label: 'MVP' },
  { value: 'growth', label: 'Growth' },
];

const SECTORS = [
  'fintech', 'healthtech', 'edtech', 'saas', 'marketplace', 'ai', 'consumer', 'other',
];

const STATUS_CONFIG = {
  draft: { label: 'Draft', color: 'text-gray-500 bg-gray-100' },
  submitted: { label: 'Submitted for Review', color: 'text-blue-700 bg-blue-50 border border-blue-200' },
  reviewed: { label: 'Reviewed', color: 'text-green-700 bg-green-50 border border-green-200' },
};

type PitchSubTab = 'deck' | 'financials' | 'qa';

export default function PitchBuilderTab({
  venture,
  application,
  onVentureUpdate,
}: {
  venture: any;
  application?: any;
  onVentureUpdate: (v: any) => void;
}) {
  const defaultPrefill = useMemo(() => buildPitchPrefill(application, venture), [application, venture]);
  const savedInputs = venture?.lean_canvas?.pitch_inputs as Partial<PitchPrefill> | undefined;

  const [subTab, setSubTab] = useState<PitchSubTab>('deck');
  const [form, setForm] = useState<PitchPrefill>(() => ({
    ...defaultPrefill,
    ...savedInputs,
  }));
  const [generating, setGenerating] = useState(false);
  const [pitchUrls, setPitchUrls] = useState({
    pitch_video_url: venture?.pitch_video_url || '',
    pitch_deck_url: venture?.pitch_deck_url || '',
    pitch_summary: venture?.pitch_summary || '',
    pitch_status: venture?.pitch_status || 'draft',
  });
  const [saving, setSaving] = useState(false);
  const [, startTransition] = useTransition();

  const deck = venture?.lean_canvas?.pitch_deck;
  const readiness = countPitchReadinessChecks(venture, form);

  useEffect(() => {
    setForm(prev => ({ ...defaultPrefill, ...savedInputs, ...prev }));
  }, [venture?.id]);

  const refillFromSyllabus = () => {
    setForm(buildPitchPrefill(application, venture));
    toast.success('Fields refilled from your venture & onboarding data');
  };

  const handleGenerateDeck = async () => {
    if (!venture) return;
    setGenerating(true);
    try {
      const vWithInputs = { ...venture, pitch_inputs: form };
      const result = await generateVentureContentAction(venture.id, 'pitch_deck', vWithInputs);
      if (result.success) {
        const lean_canvas = {
          ...(venture.lean_canvas || {}),
          pitch_inputs: form,
          pitch_deck: result.data,
        };
        onVentureUpdate({ ...venture, lean_canvas });
        toast.success('Pitch deck generated');
      }
    } catch {
      toast.error('Failed to generate pitch deck');
    }
    setGenerating(false);
  };

  const handleSaveUrls = async (submit = false) => {
    if (!venture) return;
    setSaving(true);
    try {
      const lean_canvas = { ...(venture.lean_canvas || {}), pitch_inputs: form };
      const updates = {
        ...pitchUrls,
        lean_canvas,
        pitch_status: submit ? 'submitted' : pitchUrls.pitch_status,
      };
      await updateVentureAction(venture.id, updates);
      onVentureUpdate({ ...venture, ...updates });
      toast.success(submit ? 'Pitch submitted for review' : 'Saved');
    } catch {
      toast.error('Failed to save');
    }
    setSaving(false);
  };

  const update = (fields: Partial<PitchPrefill>) => setForm(f => ({ ...f, ...fields }));
  const status = STATUS_CONFIG[pitchUrls.pitch_status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.draft;
  const youtubeId = pitchUrls.pitch_video_url.match(/(?:v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/)?.[1];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">Pitch & Invest Module</h2>
        <p className="text-sm text-gray-500 mt-0.5">Prepare to impress investors with AI-generated pitch materials.</p>
      </div>

      <div className="flex gap-1 p-1 bg-gray-100 rounded-xl w-fit">
        {(['deck', 'financials', 'qa'] as PitchSubTab[]).map(t => (
          <button
            key={t}
            onClick={() => setSubTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${
              subTab === t ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            {t === 'deck' ? 'Pitch Deck' : t === 'financials' ? 'Financials' : 'Investor Q&A'}
          </button>
        ))}
      </div>

      {subTab === 'deck' && (
        <>
          {readiness.passed < readiness.total && (
            <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-800">
              <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <p>
                <strong>{readiness.passed}/{readiness.total} readiness checks passed.</strong>{' '}
                Complete more workbook activities to get a richer, data-driven pitch deck.
              </p>
            </div>
          )}

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="bg-white border border-gray-200 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[hsl(var(--primary))]" />
                  <h3 className="font-semibold text-gray-900">AI Pitch Deck Generator</h3>
                </div>
                <button onClick={refillFromSyllabus} className="flex items-center gap-1 text-sm text-[hsl(var(--primary))] font-medium hover:underline">
                  <RefreshCw className="w-3.5 h-3.5" /> Refill from syllabus
                </button>
              </div>
              <p className="text-xs text-gray-500">Fields are pre-filled from your venture & onboarding data. Edit as needed.</p>

              <FormField label="Startup Name">
                <TextInput value={form.startup_name} onChange={v => update({ startup_name: v })} />
              </FormField>
              <FormField label="One-Liner">
                <TextInput value={form.one_liner} onChange={v => update({ one_liner: v })} />
              </FormField>
              <FormField label="Problem">
                <TextAreaInput value={form.problem} onChange={v => update({ problem: v })} rows={3} />
              </FormField>
              <FormField label="Solution">
                <TextInput value={form.solution} onChange={v => update({ solution: v })} />
              </FormField>
              <FormField label="Target Customer">
                <TextInput value={form.target_customer} onChange={v => update({ target_customer: v })} />
              </FormField>
              <FormField label="Business Model">
                <TextInput value={form.business_model} onChange={v => update({ business_model: v })} placeholder="How do you make money?" />
              </FormField>
              <FormField label="Go-to-Market Strategy">
                <TextInput value={form.gtm_strategy} onChange={v => update({ gtm_strategy: v })} placeholder="How will you acquire customers?" />
              </FormField>
              <FormField label="Team Highlights">
                <TextInput value={form.team_highlights} onChange={v => update({ team_highlights: v })} placeholder="Key team members & roles" />
              </FormField>
              <FormField label="The Ask">
                <TextInput value={form.the_ask} onChange={v => update({ the_ask: v })} placeholder="e.g. Raising £500k seed round" />
              </FormField>
              <div className="grid grid-cols-2 gap-3">
                <FormField label="Stage">
                  <select
                    value={form.stage}
                    onChange={e => update({ stage: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[hsl(var(--primary))]"
                  >
                    {STAGES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                </FormField>
                <FormField label="Sector">
                  <select
                    value={form.sector}
                    onChange={e => update({ sector: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[hsl(var(--primary))]"
                  >
                    {SECTORS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </FormField>
              </div>

              <button
                onClick={handleGenerateDeck}
                disabled={generating || !form.startup_name.trim()}
                className="w-full flex items-center justify-center gap-2 py-3 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-xl font-semibold hover:opacity-90 disabled:opacity-50"
              >
                {generating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                Generate Pitch Deck
              </button>
            </div>

            <div className="bg-gray-50 border border-gray-200 rounded-2xl min-h-[480px] flex flex-col">
              {deck?.slides?.length ? (
                <div className="flex-1 overflow-y-auto p-5 space-y-4">
                  {deck.slides.map((slide: { title: string; content: string }, i: number) => (
                    <div key={i} className="bg-white border border-gray-200 rounded-xl p-4">
                      <p className="text-xs font-bold text-[hsl(var(--primary))] uppercase mb-1">Slide {i + 1}</p>
                      <h4 className="font-bold text-gray-900 mb-2">{slide.title}</h4>
                      <div className="prose prose-sm max-w-none text-gray-700">
                        <ReactMarkdown>{slide.content}</ReactMarkdown>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                  <Monitor className="w-16 h-16 text-gray-300 mb-4" />
                  <p className="font-semibold text-gray-900 mb-1">Your pitch deck will appear here</p>
                  <p className="text-sm text-gray-500">Fill in your venture details on the left and click &quot;Generate Pitch Deck&quot;.</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {subTab === 'financials' && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6">
          {venture?.business_model ? (
            <div className="prose prose-sm max-w-none text-gray-700">
              <ReactMarkdown>{venture.business_model}</ReactMarkdown>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">Generate your Business Model in the Biz Model tab first for financial projections.</p>
          )}
        </div>
      )}

      {subTab === 'qa' && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 text-center py-12">
          <Presentation className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="font-semibold text-gray-900 mb-2">Investor Q&A Practice</p>
          <p className="text-sm text-gray-500 mb-4">Use AI Co-Founder in Investor Sim mode to practice tough investor questions.</p>
          <a href="/user/ai-cofounder" className="inline-flex items-center gap-2 px-4 py-2 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-xl text-sm font-semibold">
            Open AI Co-Founder
          </a>
        </div>
      )}

      <div className="border-t border-gray-200 pt-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Video className="w-5 h-5 text-red-500" />
            <h3 className="font-bold text-gray-900">Submit for Faculty Review</h3>
          </div>
          <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${status.color}`}>{status.label}</span>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <FormField label="Pitch Video URL">
            <TextInput value={pitchUrls.pitch_video_url} onChange={v => setPitchUrls(p => ({ ...p, pitch_video_url: v }))} placeholder="YouTube or Loom link" />
          </FormField>
          <FormField label="Pitch Deck URL">
            <TextInput value={pitchUrls.pitch_deck_url} onChange={v => setPitchUrls(p => ({ ...p, pitch_deck_url: v }))} placeholder="Google Slides, Canva, etc." />
          </FormField>
        </div>
        <FormField label="Pitch Summary">
          <TextAreaInput value={pitchUrls.pitch_summary} onChange={v => setPitchUrls(p => ({ ...p, pitch_summary: v }))} rows={3} />
        </FormField>
        {youtubeId && (
          <div className="aspect-video rounded-xl overflow-hidden bg-gray-100 border max-w-xl">
            <iframe src={`https://www.youtube.com/embed/${youtubeId}`} className="w-full h-full" allowFullScreen />
          </div>
        )}
        <div className="flex gap-3 flex-wrap">
          <button onClick={() => startTransition(() => handleSaveUrls(false))} disabled={saving} className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold border border-gray-200 rounded-xl hover:bg-gray-50 disabled:opacity-50">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save Draft
          </button>
          {pitchUrls.pitch_status === 'draft' && (
            <button onClick={() => startTransition(() => handleSaveUrls(true))} disabled={saving} className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-xl disabled:opacity-50">
              <ArrowRight className="w-4 h-4" /> Submit for Review
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
