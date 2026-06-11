'use client';

import React, { useState, useTransition } from 'react';
import {
  Loader2, Sparkles, Save, Eye, Telescope, Gem, BarChart3, Rocket, Trophy, Star,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { updateVentureAction } from '@/modules/user/actions/venture';
import { generateVentureContentAction } from '@/modules/ai/actions';
import {
  getFiveVFromVenture,
  overallFiveVLabel,
  type FiveVData,
} from '@/modules/user/lib/venturePrefill';

const V_SECTIONS = [
  { key: 'v1_vision' as const, label: 'V1 — Vision', hint: 'Be bold and specific about the world you want to build.', icon: Telescope, color: 'purple', bar: 'bg-purple-500', border: 'border-l-purple-500', text: 'text-purple-600' },
  { key: 'v2_value' as const, label: 'V2 — Value Proposition', hint: 'Focus on transformation — what life looks like before vs after your product.', icon: Gem, color: 'blue', bar: 'bg-blue-500', border: 'border-l-blue-500', text: 'text-blue-600' },
  { key: 'v3_viability' as const, label: 'V3 — Viability', hint: 'Include LTV:CAC ratio, gross margin target, and break-even assumptions.', icon: BarChart3, color: 'teal', bar: 'bg-teal-500', border: 'border-l-teal-500', text: 'text-teal-600' },
  { key: 'v4_velocity' as const, label: 'V4 — Velocity', hint: 'Describe your growth engine: paid, organic, viral, partnership or enterprise sales.', icon: Rocket, color: 'orange', bar: 'bg-orange-500', border: 'border-l-orange-500', text: 'text-orange-600' },
  { key: 'v5_victory' as const, label: 'V5 — Victory Metrics', hint: 'Define what 90-day, 12-month and 3-year success looks like numerically.', icon: Trophy, color: 'red', bar: 'bg-red-500', border: 'border-l-red-500', text: 'text-red-600' },
];

function CircularGauge({ score, label, color }: { score: number; label: string; color: string }) {
  const pct = Math.min(Math.max(score, 0), 100);
  const r = 28;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  const colors: Record<string, string> = {
    purple: '#8B5CF6', blue: '#3B82F6', teal: '#14B8A6', orange: '#F97316', red: '#EF4444',
  };
  const stroke = colors[color] || colors.purple;

  return (
    <div className="flex flex-col items-center">
      <svg width="72" height="72" viewBox="0 0 72 72" className="-rotate-90">
        <circle cx="36" cy="36" r={r} fill="none" stroke="#F3F4F6" strokeWidth="6" />
        <circle cx="36" cy="36" r={r} fill="none" stroke={stroke} strokeWidth="6"
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round" />
      </svg>
      <div className="text-center -mt-12 mb-6">
        <p className="text-lg font-bold text-gray-900">{pct}</p>
      </div>
      <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">{label}</p>
    </div>
  );
}

export default function FiveVTab({
  venture,
  onVentureUpdate,
}: {
  venture: any;
  onVentureUpdate: (v: any) => void;
}) {
  const [fiveV, setFiveV] = useState<FiveVData>(() => getFiveVFromVenture(venture));
  const [generating, setGenerating] = useState(false);
  const [isPending, startTransition] = useTransition();

  const hasContent = V_SECTIONS.some(s => fiveV[s.key]?.content?.trim());
  const overallScore = hasContent
    ? Math.round(V_SECTIONS.reduce((sum, s) => sum + (fiveV[s.key]?.score || 0), 0) / 5)
    : fiveV.overall_score || 0;
  const overallLabel = fiveV.overall_label || overallFiveVLabel(overallScore);

  const updateField = (key: typeof V_SECTIONS[number]['key'], content: string) => {
    setFiveV(prev => ({
      ...prev,
      [key]: { ...prev[key], content },
    }));
  };

  const handleSave = async () => {
    if (!venture) return;
    const avg = Math.round(V_SECTIONS.reduce((sum, s) => sum + (fiveV[s.key]?.score || 0), 0) / 5);
    const toSave = {
      ...fiveV,
      overall_score: avg,
      overall_label: overallFiveVLabel(avg),
    };
    startTransition(async () => {
      try {
        const lean_canvas = { ...(venture.lean_canvas || {}), five_v: toSave };
        await updateVentureAction(venture.id, { lean_canvas });
        onVentureUpdate({ ...venture, lean_canvas });
        setFiveV(toSave);
        toast.success('5V Framework saved');
      } catch {
        toast.error('Failed to save');
      }
    });
  };

  const handleGenerateAll = async () => {
    if (!venture) return;
    setGenerating(true);
    try {
      const result = await generateVentureContentAction(venture.id, 'five_v', venture);
      if (result.success && result.data) {
        setFiveV(result.data as FiveVData);
        onVentureUpdate({
          ...venture,
          lean_canvas: { ...(venture.lean_canvas || {}), five_v: result.data },
        });
        toast.success('5V Framework generated');
      }
    } catch {
      toast.error('Generation failed');
    }
    setGenerating(false);
  };

  const handleRescore = async () => {
    if (!venture) return;
    setGenerating(true);
    try {
      const vWithContent = { ...venture, lean_canvas: { ...(venture.lean_canvas || {}), five_v: fiveV } };
      const result = await generateVentureContentAction(venture.id, 'five_v_rescore', vWithContent);
      if (result.success && result.data) {
        setFiveV(result.data as FiveVData);
        onVentureUpdate({
          ...venture,
          lean_canvas: { ...(venture.lean_canvas || {}), five_v: result.data },
        });
        toast.success('Scores updated');
      }
    } catch {
      toast.error('Re-score failed');
    }
    setGenerating(false);
  };

  const btnClass = 'flex items-center gap-2 px-3 py-1.5 text-sm bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-lg hover:opacity-90 disabled:opacity-50';
  const outlineBtn = 'flex items-center gap-2 px-3 py-1.5 text-sm border border-gray-900 rounded-lg hover:bg-gray-50 disabled:opacity-50';

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">5V Framework</h2>
          <p className="text-sm text-gray-500 mt-0.5">Complementary to your Lean Canvas — defines strategic clarity across 5 dimensions.</p>
        </div>
        <div className="flex gap-2 flex-shrink-0">
          <button onClick={handleRescore} disabled={generating || !hasContent} className={outlineBtn}>
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Star className="w-4 h-4" />}
            Score My 5Vs
          </button>
          <button onClick={handleGenerateAll} disabled={generating} className={btnClass}>
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            AI Generate All
          </button>
        </div>
      </div>

      {hasContent && (
        <div className="bg-white border-2 border-amber-200 rounded-2xl p-6 space-y-5">
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="flex-1 space-y-3">
              <div className="flex items-center gap-3">
                <span className="text-4xl font-bold text-gray-900">{overallScore}/100</span>
                <span className="px-3 py-1 rounded-full text-sm font-semibold bg-amber-100 text-amber-800 border border-amber-200">
                  {overallLabel}
                </span>
              </div>
              {fiveV.summary && (
                <p className="text-sm text-gray-700 leading-relaxed">{fiveV.summary}</p>
              )}
            </div>
            <div className="flex flex-wrap gap-4 justify-center lg:justify-end">
              {V_SECTIONS.map((s, i) => (
                <CircularGauge
                  key={s.key}
                  score={fiveV[s.key]?.score || 0}
                  label={s.label.split('—')[1]?.trim().split(' ')[0]?.toUpperCase() || `V${i + 1}`}
                  color={s.color}
                />
              ))}
            </div>
          </div>
          <div className="space-y-2">
            {V_SECTIONS.map(s => (
              <div key={s.key} className="flex items-center gap-3">
                <span className="text-xs font-bold text-gray-500 w-24 flex-shrink-0">{s.label.split('—')[0]?.trim()}</span>
                <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className={`h-full ${s.bar} rounded-full transition-all`} style={{ width: `${fiveV[s.key]?.score || 0}%` }} />
                </div>
                <span className={`text-xs font-bold w-8 text-right ${s.text}`}>{fiveV[s.key]?.score || 0}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-4">
        {V_SECTIONS.map(s => {
          const Icon = s.icon;
          const section = fiveV[s.key] || { content: '', score: 0 };
          return (
            <div key={s.key} className={`bg-white border border-gray-200 border-l-4 ${s.border} rounded-xl overflow-hidden`}>
              <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <Icon className={`w-4 h-4 ${s.text}`} />
                  <h3 className="font-semibold text-gray-900 text-sm">{s.label}</h3>
                </div>
                {section.score > 0 && (
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${s.text} bg-gray-50`}>
                    {section.score}/100
                  </span>
                )}
              </div>
              <div className="px-5 py-2">
                <p className="text-xs text-gray-500 mb-2">{s.hint}</p>
                <textarea
                  value={section.content}
                  onChange={e => updateField(s.key, e.target.value)}
                  placeholder={`Describe your ${s.label.toLowerCase()}...`}
                  rows={4}
                  className="w-full text-sm border border-gray-200 rounded-lg p-3 resize-none focus:outline-none focus:ring-1 focus:ring-[hsl(var(--primary))] text-gray-900 placeholder:text-gray-400"
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex gap-3 flex-wrap">
        <button onClick={handleSave} disabled={isPending} className={`${btnClass} px-5 py-2.5 font-medium`}>
          {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save 5V Framework
        </button>
        <button onClick={handleRescore} disabled={generating || !hasContent} className={`${outlineBtn} px-5 py-2.5 font-medium`}>
          {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Eye className="w-4 h-4" />}
          Re-score
        </button>
      </div>
    </div>
  );
}
