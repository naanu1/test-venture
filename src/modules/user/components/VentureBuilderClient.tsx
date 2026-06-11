"use client";

import React, { useState, useTransition } from 'react';
import {
  Loader2, Sparkles, FileText, Users, Target, TrendingUp, Presentation, LayoutGrid,
  AlertTriangle, CheckCircle2, Wand2,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { updateVentureAction, getStudentVentureAction } from '@/modules/user/actions/venture';
import { generateVentureContentAction } from '@/modules/ai/actions';
import { toast } from 'react-hot-toast';
import PitchBuilderTab from '@/modules/user/components/PitchBuilderTab';
import FiveVTab from '@/modules/user/components/FiveVTab';

const canvasFields = [
  { key: 'problem', label: 'Problem', placeholder: 'Top 3 problems' },
  { key: 'solution', label: 'Solution', placeholder: 'Top 3 solutions' },
  { key: 'unique_value', label: 'Unique Value Proposition', placeholder: 'Single, clear message' },
  { key: 'unfair_advantage', label: 'Unfair Advantage', placeholder: 'What cannot be copied' },
  { key: 'customer_segments', label: 'Customer Segments', placeholder: 'Target customers' },
  { key: 'key_metrics', label: 'Key Metrics', placeholder: 'Key activities to measure' },
  { key: 'channels', label: 'Channels', placeholder: 'Path to customers' },
  { key: 'cost_structure', label: 'Cost Structure', placeholder: 'Customer acquisition costs, etc.' },
  { key: 'revenue_streams', label: 'Revenue Streams', placeholder: 'Revenue model' },
];

const TABS = [
  { id: 'canvas', label: 'Canvas', icon: FileText },
  { id: 'biz_model', label: 'Biz Model', icon: null },
  { id: 'personas', label: 'Personas', icon: Users },
  { id: 'gtm', label: 'GTM', icon: Target },
  { id: 'validation', label: 'Validate', icon: TrendingUp },
  { id: 'five_v', label: '5V', icon: LayoutGrid },
  { id: 'pitch', label: 'Pitch', icon: Presentation },
];

interface VentureBuilderClientProps {
  initialVenture: any;
  initialTab?: string;
  application?: any;
}

export default function VentureBuilderClient({ initialVenture, initialTab, application }: VentureBuilderClientProps) {
  const [venture, setVenture] = useState(initialVenture);
  const [canvas, setCanvas] = useState<any>(initialVenture?.lean_canvas || {});
  const [generating, setGenerating] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [activeTab, setActiveTab] = useState(
    TABS.some(t => t.id === initialTab) ? initialTab! : 'canvas'
  );

  const refreshVenture = async () => {
    const fresh = await getStudentVentureAction();
    if (fresh) {
      setVenture(fresh);
      setCanvas(fresh.lean_canvas || {});
    }
  };

  const handleSaveCanvas = async () => {
    if (!venture) return;
    startTransition(async () => {
      try {
        const lean_canvas = { ...(venture.lean_canvas || {}), ...canvas };
        await updateVentureAction(venture.id, { lean_canvas });
        setVenture({ ...venture, lean_canvas });
        setCanvas(lean_canvas);
        toast.success('Canvas saved');
      } catch {
        toast.error('Failed to save canvas');
      }
    });
  };

  const generateWithAI = async (type: string) => {
    if (!venture) return;
    setGenerating(type);
    try {
      const result = await generateVentureContentAction(venture.id, type, venture);
      if (result.success) {
        await refreshVenture();
        toast.success(`${type.replace(/_/g, ' ')} generated and saved`);
      }
    } catch {
      toast.error('Failed to generate content. Please try again.');
    } finally {
      setGenerating(null);
    }
  };

  const handleInitializeVenture = async () => {
    startTransition(async () => {
      try {
        const { createBlankVentureAction } = await import('@/modules/user/actions/venture');
        const newVenture = await createBlankVentureAction();
        setVenture(newVenture);
        setCanvas(newVenture.lean_canvas || {});
      } catch (err) {
        toast.error('Failed to create workspace. ' + err);
      }
    });
  };

  const btnClass = 'flex items-center gap-2 px-3 py-1.5 text-sm bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-lg hover:opacity-90 transition-colors disabled:opacity-50';

  if (!venture) {
    return (
      <div className="text-center py-20 max-w-md mx-auto">
        <div className="w-16 h-16 bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary))] rounded-full flex items-center justify-center mx-auto mb-6">
          <Sparkles className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">Let&apos;s build something amazing</h2>
        <p className="text-gray-500 mt-2 mb-8">
          Initialize your Venture Workspace to access the canvas, AI tools, and pitch builder.
        </p>
        <button onClick={handleInitializeVenture} disabled={isPending} className="w-full flex items-center justify-center bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] h-12 rounded-xl text-lg font-medium disabled:opacity-50">
          {isPending ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
          Initialize My Workspace
        </button>
      </div>
    );
  }

  const validationAnalysis = venture.lean_canvas?.validation_analysis;
  const hasValidation = venture.validation_score != null && venture.validation_score !== undefined;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">Venture Builder</h1>
          <p className="text-gray-500 mt-1">{venture.name} · {venture.description || 'Idea Stage'}</p>
        </div>
      </div>

      <div className="flex items-start gap-3 p-4 bg-[hsl(var(--primary))]/5 border border-[hsl(var(--primary))]/20 rounded-xl">
        <Wand2 className="w-5 h-5 text-[hsl(var(--primary))] flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-gray-900">AI: Fill from Workbook</p>
          <p className="text-xs text-gray-600 mt-0.5">Saved workbook entries and onboarding data auto-populate Canvas, Business Model, Personas & GTM when you use AI Generate.</p>
        </div>
      </div>

      <div className="grid grid-cols-4 sm:grid-cols-7 w-full max-w-5xl p-1 bg-gray-100/80 rounded-xl gap-0.5">
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`flex items-center justify-center gap-1 px-2 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all ${
              activeTab === t.id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            {t.icon && <t.icon className="w-3.5 h-3.5 flex-shrink-0" />}
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === 'canvas' && (
        <div className="space-y-4 animate-in fade-in duration-300">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-900">Lean Canvas</h2>
            <button onClick={() => generateWithAI('canvas')} disabled={generating === 'canvas'} className={btnClass}>
              {generating === 'canvas' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              AI Generate
            </button>
          </div>
          <div className="grid md:grid-cols-3 gap-3">
            {canvasFields.map(field => (
              <div key={field.key} className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b border-gray-100 bg-gray-50/50">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">{field.label}</h3>
                </div>
                <div className="p-4">
                  <textarea
                    value={canvas[field.key] || ''}
                    onChange={e => setCanvas((prev: any) => ({ ...prev, [field.key]: e.target.value }))}
                    placeholder={field.placeholder}
                    className="w-full min-h-[80px] text-sm bg-transparent border-0 p-0 resize-none focus:ring-0 text-gray-900 placeholder:text-gray-400"
                  />
                </div>
              </div>
            ))}
          </div>
          <button onClick={handleSaveCanvas} disabled={isPending} className={`${btnClass} px-4 py-2 font-medium`}>
            {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            Save Canvas
          </button>
        </div>
      )}

      {activeTab === 'personas' && (
        <div className="space-y-4 animate-in fade-in duration-300">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-900">Customer Personas</h2>
            <button onClick={() => generateWithAI('personas')} disabled={generating === 'personas'} className={btnClass}>
              {generating === 'personas' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              AI Generate
            </button>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {(venture.personas || []).map((persona: any, i: number) => (
              <div key={i} className="bg-white border border-gray-200 rounded-xl p-6 space-y-3">
                <div className="w-12 h-12 rounded-full bg-[hsl(var(--primary))]/10 flex items-center justify-center text-xl">{'👤'}</div>
                <h3 className="font-bold text-gray-900">{persona.name}, {persona.age}</h3>
                <p className="text-sm text-gray-500">{persona.occupation}</p>
                <div className="space-y-2 text-sm text-gray-700">
                  <div><span className="font-medium">Pain Points:</span> {persona.pain_points}</div>
                  <div><span className="font-medium">Goals:</span> {persona.goals}</div>
                  <div><span className="font-medium">Behavior:</span> {persona.behavior}</div>
                  {persona.quote && <p className="italic text-gray-500 border-l-2 pl-2">&ldquo;{persona.quote}&rdquo;</p>}
                </div>
              </div>
            ))}
            {(!venture.personas || venture.personas.length === 0) && (
              <div className="col-span-3 bg-white border border-dashed border-gray-300 rounded-xl py-12 text-center text-gray-500">
                Click &quot;AI Generate&quot; to create customer personas.
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'biz_model' && (
        <div className="space-y-4 animate-in fade-in duration-300">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-900">Business Model</h2>
            <button onClick={() => generateWithAI('business_model')} disabled={generating === 'business_model'} className={btnClass}>
              {generating === 'business_model' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              AI Generate
            </button>
          </div>
          {venture.business_model ? (
            <div className="bg-white border border-gray-200 rounded-xl p-6 prose prose-sm max-w-none text-gray-700">
              <ReactMarkdown>{venture.business_model}</ReactMarkdown>
            </div>
          ) : (
            <div className="bg-white border border-dashed border-gray-300 rounded-xl py-12 text-center text-gray-500">
              Click AI Generate to create your business model document.
            </div>
          )}
        </div>
      )}

      {activeTab === 'gtm' && (
        <div className="space-y-4 animate-in fade-in duration-300">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-900">Go-to-Market Strategy</h2>
            <button onClick={() => generateWithAI('gtm')} disabled={generating === 'gtm'} className={btnClass}>
              {generating === 'gtm' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              AI Generate
            </button>
          </div>
          {venture.gtm ? (
            <div className="bg-white border border-gray-200 rounded-xl p-6 prose prose-sm max-w-none text-gray-700">
              <ReactMarkdown>{venture.gtm}</ReactMarkdown>
            </div>
          ) : (
            <div className="bg-white border border-dashed border-gray-300 rounded-xl py-12 text-center text-gray-500">
              Click AI Generate to create your GTM strategy.
            </div>
          )}
        </div>
      )}

      {activeTab === 'validation' && (
        <div className="space-y-4 animate-in fade-in duration-300">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-900">Market Validation</h2>
            <button onClick={() => generateWithAI('validation')} disabled={generating === 'validation'} className={btnClass}>
              {generating === 'validation' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              AI Validate
            </button>
          </div>
          {hasValidation ? (
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-white border border-gray-200 rounded-xl p-6 text-center">
                  <p className="text-sm text-gray-500">Validation Score</p>
                  <p className="text-5xl font-bold text-[hsl(var(--primary))] mt-1">{venture.validation_score}</p>
                </div>
                <div className="bg-white border border-gray-200 rounded-xl p-6 text-center">
                  <p className="text-sm text-gray-500">Readiness Score</p>
                  <p className="text-5xl font-bold text-blue-600 mt-1">{venture.readiness_score ?? 0}</p>
                </div>
              </div>
              {validationAnalysis?.analysis && (
                <div className="bg-white border border-gray-200 rounded-xl p-6">
                  <p className="text-sm text-gray-700 leading-relaxed">{validationAnalysis.analysis}</p>
                </div>
              )}
              <div className="grid sm:grid-cols-2 gap-4">
                {validationAnalysis?.strengths?.length > 0 && (
                  <div className="bg-white border border-gray-200 rounded-xl p-5">
                    <p className="text-xs font-bold text-gray-500 uppercase mb-3 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-green-600" /> Strengths
                    </p>
                    <ul className="space-y-1.5">
                      {validationAnalysis.strengths.map((s: string, i: number) => (
                        <li key={i} className="text-sm text-gray-700 flex gap-2"><span className="text-green-500">•</span>{s}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {validationAnalysis?.risks?.length > 0 && (
                  <div className="bg-white border border-gray-200 rounded-xl p-5">
                    <p className="text-xs font-bold text-gray-500 uppercase mb-3 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5 text-red-500" /> Risks
                    </p>
                    <ul className="space-y-1.5">
                      {validationAnalysis.risks.map((r: string, i: number) => (
                        <li key={i} className="text-sm text-gray-700 flex gap-2"><span className="text-red-400">•</span>{r}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
              {validationAnalysis?.competitors?.length > 0 && (
                <div className="bg-white border border-gray-200 rounded-xl p-5">
                  <p className="text-xs font-bold text-gray-500 uppercase mb-3">Competitors</p>
                  <div className="flex flex-wrap gap-2">
                    {validationAnalysis.competitors.map((c: string, i: number) => (
                      <span key={i} className="text-xs px-2.5 py-1 bg-blue-50 text-blue-700 border border-blue-100 rounded-lg">{c}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white border border-dashed border-gray-300 rounded-xl py-12 text-center text-gray-500">
              Click &quot;AI Validate&quot; to score your startup.
            </div>
          )}
        </div>
      )}

      {activeTab === 'five_v' && (
        <FiveVTab venture={venture} onVentureUpdate={setVenture} />
      )}

      {activeTab === 'pitch' && (
        <PitchBuilderTab venture={venture} application={application} onVentureUpdate={setVenture} />
      )}
    </div>
  );
}
