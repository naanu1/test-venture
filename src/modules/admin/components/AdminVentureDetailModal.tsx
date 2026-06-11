'use client';

import React, { useState, useEffect, useTransition } from 'react';
import { X, Loader2, Rocket, TrendingUp, Users, BookOpen, Presentation, Brain } from 'lucide-react';
import { getVentureDetailAction } from '@/modules/admin/actions';

const CANVAS_KEYS = [
  'problem', 'solution', 'unique_value', 'unfair_advantage', 'customer_segments',
  'key_metrics', 'channels', 'cost_structure', 'revenue_streams',
];

export default function AdminVentureDetailModal({
  ventureId,
  onClose,
}: {
  ventureId: string;
  onClose: () => void;
}) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [, startTransition] = useTransition();

  useEffect(() => {
    startTransition(async () => {
      try {
        const d = await getVentureDetailAction(ventureId);
        setData(d);
      } catch { /* ignore */ }
      setLoading(false);
    });
  }, [ventureId]);

  const venture = data?.venture;
  const application = data?.application;
  const canvas = venture?.lean_canvas || {};
  const validation = canvas.validation_analysis || {};
  const founder = venture?.users;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-3xl max-h-[92vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        <div className="flex items-start justify-between p-6 border-b border-gray-100">
          <div>
            <div className="flex items-center gap-2">
              <Rocket className="w-5 h-5 text-[hsl(var(--primary))]" />
              <h2 className="text-xl font-bold text-gray-900">{venture?.name || 'Venture'}</h2>
              <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 font-bold uppercase">{venture?.stage || 'idea'}</span>
            </div>
            {founder && <p className="text-sm text-gray-500 mt-1">{founder.full_name} · {founder.email}</p>}
            {venture?.description && <p className="text-sm text-gray-600 italic mt-1">&ldquo;{venture.description}&rdquo;</p>}
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {loading ? (
            <div className="py-16 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-gray-300" /></div>
          ) : !venture ? (
            <p className="text-center text-gray-500 py-12">Venture not found</p>
          ) : (
            <>
              <div className="grid sm:grid-cols-4 gap-3">
                {[
                  { label: 'Validation', value: venture.validation_score ?? '—', color: 'text-blue-600' },
                  { label: 'Readiness', value: venture.readiness_score ?? '—', color: 'text-green-600' },
                  { label: 'AI Version', value: `V${venture.ai_version || 0}`, color: 'text-gray-900' },
                  { label: 'Pitch', value: venture.pitch_status || 'draft', color: 'text-purple-600' },
                ].map(m => (
                  <div key={m.label} className="p-4 bg-gray-50 border border-gray-100 rounded-xl text-center">
                    <p className="text-[10px] font-bold uppercase text-gray-400">{m.label}</p>
                    <p className={`text-xl font-bold capitalize ${m.color}`}>{m.value}</p>
                  </div>
                ))}
              </div>

              {validation.analysis && (
                <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl">
                  <p className="text-xs font-bold uppercase text-blue-700 mb-2 flex items-center gap-1"><Brain className="w-3.5 h-3.5" /> AI Validation</p>
                  <p className="text-sm text-blue-900 leading-relaxed">{validation.analysis}</p>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {(validation.strengths || []).map((s: string, i: number) => (
                      <span key={i} className="text-xs px-2 py-1 bg-green-100 text-green-800 rounded-lg">{s}</span>
                    ))}
                    {(validation.risks || []).map((r: string, i: number) => (
                      <span key={i} className="text-xs px-2 py-1 bg-red-100 text-red-800 rounded-lg">{r}</span>
                    ))}
                  </div>
                </div>
              )}

              {Object.keys(canvas).some(k => CANVAS_KEYS.includes(k) && canvas[k]) && (
                <div>
                  <p className="text-xs font-bold uppercase text-gray-500 mb-3">Lean Canvas</p>
                  <div className="grid sm:grid-cols-3 gap-2">
                    {CANVAS_KEYS.filter(k => canvas[k]).map(key => (
                      <div key={key} className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                        <p className="text-[9px] font-bold uppercase text-gray-400">{key.replace(/_/g, ' ')}</p>
                        <p className="text-xs text-gray-700 mt-1 leading-relaxed">{canvas[key]}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {(venture.personas || []).length > 0 && (
                <div>
                  <p className="text-xs font-bold uppercase text-gray-500 mb-3 flex items-center gap-1"><Users className="w-3.5 h-3.5" /> Personas</p>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {venture.personas.map((p: any, i: number) => (
                      <div key={i} className="p-3 bg-white border border-gray-200 rounded-xl text-sm">
                        <p className="font-bold">{p.name}, {p.age}</p>
                        <p className="text-xs text-gray-500">{p.occupation}</p>
                        <p className="text-xs text-gray-600 mt-1"><strong>Pain:</strong> {p.pain_points}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {(venture.pitch_video_url || venture.pitch_deck_url || venture.pitch_summary) && (
                <div className="p-4 bg-purple-50 border border-purple-100 rounded-xl space-y-2">
                  <p className="text-xs font-bold uppercase text-purple-700 flex items-center gap-1"><Presentation className="w-3.5 h-3.5" /> Pitch ({venture.pitch_status})</p>
                  {venture.pitch_video_url && <p className="text-xs text-purple-900 truncate">Video: {venture.pitch_video_url}</p>}
                  {venture.pitch_deck_url && <p className="text-xs text-purple-900 truncate">Deck: {venture.pitch_deck_url}</p>}
                  {venture.pitch_summary && <p className="text-sm text-purple-900 leading-relaxed">{venture.pitch_summary}</p>}
                </div>
              )}

              {(venture.workbooks || []).length > 0 && (
                <div>
                  <p className="text-xs font-bold uppercase text-gray-500 mb-2 flex items-center gap-1"><BookOpen className="w-3.5 h-3.5" /> Workbook Submissions</p>
                  <div className="space-y-1.5">
                    {venture.workbooks.map((wb: any) => (
                      <div key={wb.id} className="flex justify-between text-sm p-2 bg-gray-50 rounded-lg">
                        <span>{wb.activity_name || `Day ${wb.day_number}`}</span>
                        <span className="text-xs font-bold uppercase text-gray-500">{wb.status}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {(venture.ai_analysis_history || []).length > 0 && (
                <div>
                  <p className="text-xs font-bold uppercase text-gray-500 mb-2 flex items-center gap-1"><TrendingUp className="w-3.5 h-3.5" /> AI History</p>
                  {venture.ai_analysis_history.map((h: any, i: number) => (
                    <div key={i} className="text-xs p-2 bg-gray-50 rounded-lg mb-1 flex gap-3">
                      <span className="font-bold text-[hsl(var(--primary))]">V{h.version}</span>
                      <span className="capitalize">{h.trigger?.replace(/_/g, ' ')}</span>
                      <span className="text-gray-400 ml-auto">{new Date(h.timestamp).toLocaleDateString('en-GB')}</span>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
