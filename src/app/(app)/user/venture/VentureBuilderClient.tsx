"use client";

import React, { useState, useTransition } from 'react';
import { Loader2, Sparkles, FileText, Users, Target, TrendingUp } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { updateVentureAction } from '@/app/actions/venture';
import { generateVentureContentAction } from '@/app/actions/ai';
import { toast } from 'react-hot-toast';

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

interface VentureBuilderClientProps {
  initialVenture: any;
}

export default function VentureBuilderClient({ initialVenture }: VentureBuilderClientProps) {
  const [venture, setVenture] = useState(initialVenture);
  const [canvas, setCanvas] = useState<any>(initialVenture?.lean_canvas || {});
  const [generating, setGenerating] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [activeTab, setActiveTab] = useState('canvas');

  const handleSaveCanvas = async () => {
    if (!venture) return;
    startTransition(async () => {
      try {
        await updateVentureAction(venture.id, { lean_canvas: canvas });
        setVenture({ ...venture, lean_canvas: canvas });
      } catch (err) {
        console.error("Failed to save canvas", err);
      }
    });
  };

  const generateWithAI = async (type: string) => {
    if (!venture) return;
    setGenerating(type);
    try {
      const result = await generateVentureContentAction(venture.id, type, venture);
      if (result.success) {
        if (type === 'canvas') {
          setCanvas(result.data);
          setVenture({ ...venture, lean_canvas: result.data });
        } else if (type === 'personas') {
          setVenture({ ...venture, customer_personas: currentData });
        } else if (type === 'business_model') {
          setVenture({ ...venture, business_model: currentData });
        } else if (type === 'gtm') {
          setVenture({ ...venture, gtm_strategy: currentData });
        } else if (type === 'validation') {
          setVenture({ ...venture, validation_score: ((currentData as any).validation_score as number) || 0, readiness_score: ((currentData as any).readiness_score as number) || 0 });
        }
      }
    } catch (err) {
      toast.error("Failed to generate content. Please try again.");
      console.error(err);
    } finally {
      setGenerating(null);
    }
  };

  const handleInitializeVenture = async () => {
    startTransition(async () => {
      try {
        const { createBlankVentureAction } = await import('@/app/actions/venture');
        const newVenture = await createBlankVentureAction();
        setVenture(newVenture);
      } catch (err) {
        toast.error("Failed to create workspace. " + err);
      }
    });
  };

  if (!venture) {
    return (
      <div className="text-center py-20 max-w-md mx-auto">
        <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <Sparkles className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">Let's build something amazing</h2>
        <p className="text-gray-500 mt-2 mb-8">
          It looks like you haven't initialized your Venture Workspace yet. Click below to create your secure builder environment.
        </p>
        <button 
          onClick={handleInitializeVenture} 
          disabled={isPending}
          className="w-full flex items-center justify-center bg-gray-900 text-white hover:bg-gray-800 h-12 rounded-xl text-lg font-medium transition-colors disabled:opacity-50"
        >
          {isPending ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
          Initialize My Workspace
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Venture Builder</h1>
        <p className="text-gray-500 mt-1">{venture.name} · {venture.problem_space || 'Idea Stage'}</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 w-full max-w-3xl mb-8 p-1 bg-gray-100/50 rounded-xl">
        {[
          { id: 'canvas', label: 'Canvas', icon: FileText },
          { id: 'biz_model', label: 'Biz Model', icon: null },
          { id: 'personas', label: 'Personas', icon: Users },
          { id: 'gtm', label: 'GTM', icon: Target },
          { id: 'validation', label: 'Validate', icon: TrendingUp },
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === t.id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            {t.icon && <t.icon className="w-3.5 h-3.5" />}
            {t.label}
          </button>
        ))}
      </div>

      {/* Lean Canvas */}
      {activeTab === 'canvas' && (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-900">Lean Canvas</h2>
            <button onClick={() => generateWithAI('canvas')} disabled={generating === 'canvas'} className="flex items-center gap-2 px-3 py-1.5 text-sm bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-50">
              {generating === 'canvas' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              AI Generate
            </button>
          </div>
          <div className="grid md:grid-cols-3 gap-3">
            {canvasFields.map(field => (
              <div key={field.key} className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b border-gray-100">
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
          <button onClick={handleSaveCanvas} disabled={isPending} className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-colors disabled:opacity-50 font-medium">
            {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            Save Canvas
          </button>
        </div>
      )}

      {/* Customer Personas */}
      {activeTab === 'personas' && (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-900">Customer Personas</h2>
            <button onClick={() => generateWithAI('personas')} disabled={generating === 'personas'} className="flex items-center gap-2 px-3 py-1.5 text-sm bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-50">
              {generating === 'personas' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              AI Generate
            </button>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {(venture.customer_personas || []).map((persona: any, i: number) => (
              <div key={i} className="bg-white border border-gray-200 rounded-xl p-6 space-y-3">
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-xl">
                  {['👤', '👩', '🧑'][i % 3]}
                </div>
                <h3 className="font-bold text-gray-900">{persona.name}, {persona.age}</h3>
                <p className="text-sm text-gray-500">{persona.occupation}</p>
                <div className="space-y-2 text-sm text-gray-700">
                  <div><span className="font-medium">Pain Points:</span> {persona.pain_points}</div>
                  <div><span className="font-medium">Goals:</span> {persona.goals}</div>
                  <div><span className="font-medium">Behavior:</span> {persona.behavior}</div>
                </div>
              </div>
            ))}
            {(!venture.customer_personas || venture.customer_personas.length === 0) && (
              <div className="col-span-3 bg-white border border-dashed border-gray-300 rounded-xl py-12 text-center text-gray-500">
                Click "AI Generate" to dynamically create your ideal customer personas.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Business Model */}
      {activeTab === 'biz_model' && (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-900">Business Model</h2>
            <button onClick={() => generateWithAI('business_model')} disabled={generating === 'business_model'} className="flex items-center gap-2 px-3 py-1.5 text-sm bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-50">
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
              Click "AI Generate" to draft your comprehensive business model
            </div>
          )}
        </div>
      )}

      {/* GTM */}
      {activeTab === 'gtm' && (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-900">Go-to-Market Strategy</h2>
            <button onClick={() => generateWithAI('gtm')} disabled={generating === 'gtm'} className="flex items-center gap-2 px-3 py-1.5 text-sm bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-50">
              {generating === 'gtm' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              AI Generate
            </button>
          </div>
          {venture.gtm_strategy ? (
            <div className="bg-white border border-gray-200 rounded-xl p-6 prose prose-sm max-w-none text-gray-700">
              <ReactMarkdown>{venture.gtm_strategy}</ReactMarkdown>
            </div>
          ) : (
            <div className="bg-white border border-dashed border-gray-300 rounded-xl py-12 text-center text-gray-500">
              Click "AI Generate" to create your GTM strategy
            </div>
          )}
        </div>
      )}

      {/* Validation */}
      {activeTab === 'validation' && (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-900">Market Validation</h2>
            <button onClick={() => generateWithAI('validation')} disabled={generating === 'validation'} className="flex items-center gap-2 px-3 py-1.5 text-sm bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-50">
              {generating === 'validation' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              AI Validate
            </button>
          </div>
          {venture.validation_score ? (
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-white border border-gray-200 rounded-xl p-6 text-center">
                  <p className="text-sm text-gray-500">Validation Score</p>
                  <p className="text-4xl font-bold text-blue-600 mt-1">{venture.validation_score}</p>
                </div>
                <div className="bg-white border border-gray-200 rounded-xl p-6 text-center">
                  <p className="text-sm text-gray-500">Readiness Score</p>
                  <p className="text-4xl font-bold text-green-600 mt-1">{venture.readiness_score}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-dashed border-gray-300 rounded-xl py-12 text-center text-gray-500">
              Click "AI Validate" to score your startup against market trends
            </div>
          )}
        </div>
      )}
    </div>
  );
}
