/**
 * app/(app)/user/ideas/page.tsx
 * 
 * Ideas & Scoring — displays the full AI analysis of the user's startup.
 * Shows: Validation score, Readiness score, Canvas, Personas, Competitors, Risks,
 * Strengths, and a version history timeline (V1 on approval, V2+ after workbook reviews).
 */
import React from 'react';
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';
import { redirect } from 'next/navigation';
import {
  Target, TrendingUp, Users, AlertTriangle, CheckCircle2,
  Lightbulb, Clock, Sparkles, ChevronRight, BarChart3
} from 'lucide-react';

// --- Circular Score Gauge ---
function ScoreGauge({ score, label, color }: { score: number; label: string; color: string }) {
  const pct = Math.min(Math.max(score || 0, 0), 100);
  const circumference = 2 * Math.PI * 40;
  const dash = (pct / 100) * circumference;
  const colorMap: Record<string, string> = {
    blue: '#3B82F6', green: '#10B981', purple: '#8B5CF6', amber: '#F59E0B',
  };
  const stroke = colorMap[color] || colorMap.blue;

  return (
    <div className="flex flex-col items-center gap-2">
      <svg width="100" height="100" viewBox="0 0 100 100" className="-rotate-90">
        <circle cx="50" cy="50" r="40" fill="none" stroke="#F3F4F6" strokeWidth="8" />
        <circle
          cx="50" cy="50" r="40" fill="none"
          stroke={stroke} strokeWidth="8"
          strokeDasharray={`${dash} ${circumference}`}
          strokeLinecap="round"
          className="transition-all duration-1000"
        />
      </svg>
      <div className="text-center -mt-16 mb-8">
        <p className="text-2xl font-bold text-gray-900">{pct}</p>
        <p className="text-xs text-gray-500">/100</p>
      </div>
      <p className="text-xs font-semibold text-gray-600 text-center">{label}</p>
    </div>
  );
}

// --- Tag Chip ---
function Chip({ text, variant = 'default' }: { text: string; variant?: 'risk' | 'strength' | 'competitor' | 'default' }) {
  const styles = {
    risk: 'bg-red-50 text-red-700 border-red-100',
    strength: 'bg-green-50 text-green-700 border-green-100',
    competitor: 'bg-blue-50 text-blue-700 border-blue-100',
    default: 'bg-gray-100 text-gray-600',
  };
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-xl border font-medium ${styles[variant]}`}>
      {text}
    </span>
  );
}

export default async function IdeasPage() {
  const { userId } = await auth();
  if (!userId) return null;

  const { data: user } = await supabase.from('users').select('id, role').eq('clerk_id', userId).single();
  if (!user || user.role !== 'user') redirect('/');

  const { data: venture } = await supabase
    .from('ventures')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  const { data: application } = await supabase
    .from('applications')
    .select('idea_data')
    .eq('user_id', user.id)
    .order('submitted_at', { ascending: false })
    .limit(1)
    .single();

  if (!venture || venture.validation_score === null || venture.validation_score === undefined) {
    return (
      <div className="max-w-2xl mx-auto py-16 text-center space-y-4">
        <div className="w-20 h-20 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto">
          <Sparkles className="w-10 h-10 text-gray-300" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Your AI Analysis is Being Prepared</h1>
        <p className="text-gray-500 max-w-md mx-auto leading-relaxed">
          Once an administrator approves your application, our AI will analyze your startup idea and generate your full validation report, Lean Canvas, and customer personas automatically.
        </p>
        <div className="inline-flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-700 px-4 py-2.5 rounded-xl text-sm font-medium">
          <Clock className="w-4 h-4" />
          Waiting for admin approval
        </div>
      </div>
    );
  }

  const canvas = venture.lean_canvas || {};
  const personas = venture.personas || [];
  const history = venture.ai_analysis_history || [];
  const ideaData = application?.idea_data || {};
  const validationData = canvas.validation_analysis || {};

  // Try to parse validation data from the venture's stored data
  const canvasFields = [
    { key: 'problem', label: 'Problem' },
    { key: 'solution', label: 'Solution' },
    { key: 'unique_value', label: 'Unique Value Prop' },
    { key: 'unfair_advantage', label: 'Unfair Advantage' },
    { key: 'customer_segments', label: 'Customer Segments' },
    { key: 'key_metrics', label: 'Key Metrics' },
    { key: 'channels', label: 'Channels' },
    { key: 'cost_structure', label: 'Cost Structure' },
    { key: 'revenue_streams', label: 'Revenue Streams' },
  ];

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <TrendingUp className="w-5 h-5 text-gray-700" />
          <h1 className="text-2xl font-bold text-gray-900">Ideas & Scoring</h1>
          <span className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold border border-blue-100">
            AI V{venture.ai_version || 1}
          </span>
        </div>
        <p className="text-gray-500 text-sm">Full AI analysis of <strong>{venture.name || ideaData.startup_name || 'your startup'}</strong></p>
      </div>

      {/* Score Gauges */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6">
        <h2 className="font-bold text-gray-900 mb-6 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-gray-500" />
          Validation Scores
        </h2>
        <div className="flex flex-wrap gap-8 justify-center sm:justify-start">
          <ScoreGauge score={venture.validation_score} label="Market Validation" color="blue" />
          <ScoreGauge score={venture.readiness_score} label="Startup Readiness" color="green" />
        </div>
        <div className="mt-6 grid sm:grid-cols-2 gap-4 text-sm">
          <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl">
            <p className="font-semibold text-blue-900 mb-1">Validation Score {venture.validation_score}/100</p>
            <p className="text-blue-700 text-xs">
              {venture.validation_score >= 70 ? 'Strong market signals. Clear problem-solution fit.' :
               venture.validation_score >= 50 ? 'Moderate validation. More customer discovery needed.' :
               'Early stage. Focus on validating core assumptions.'}
            </p>
          </div>
          <div className="p-3 bg-green-50 border border-green-100 rounded-xl">
            <p className="font-semibold text-green-900 mb-1">Readiness Score {venture.readiness_score}/100</p>
            <p className="text-green-700 text-xs">
              {venture.readiness_score >= 70 ? 'Ready to build MVP and find first customers.' :
               venture.readiness_score >= 50 ? 'Getting there. Refine your proposition and team.' :
               'Focus on fundamentals before scaling.'}
            </p>
          </div>
        </div>
      </div>

      {/* Lean Canvas */}
      {Object.keys(canvas).length > 0 && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6">
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-gray-500" />
            AI-Generated Lean Canvas
          </h2>
          <div className="grid sm:grid-cols-3 gap-3">
            {canvasFields.map(field => (
              canvas[field.key] ? (
                <div key={field.key} className="p-3.5 bg-gray-50 rounded-xl border border-gray-100">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">{field.label}</p>
                  <p className="text-sm text-gray-800 leading-relaxed">{canvas[field.key]}</p>
                </div>
              ) : null
            ))}
          </div>
        </div>
      )}

      {/* Validation Analysis Details */}
      {validationData.analysis && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-6">
          <h2 className="font-bold text-gray-900 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-gray-500" />
            Validation Insights
          </h2>
          
          <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
            <p className="text-sm text-gray-700 leading-relaxed">{validationData.analysis}</p>
          </div>

          <div className="grid sm:grid-cols-3 gap-6">
            {validationData.strengths?.length > 0 && (
              <div>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Strengths</p>
                <div className="flex flex-wrap gap-2">
                  {validationData.strengths.map((s: string, i: number) => <Chip key={i} text={s} variant="strength" />)}
                </div>
              </div>
            )}
            {validationData.risks?.length > 0 && (
              <div>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Key Risks</p>
                <div className="flex flex-wrap gap-2">
                  {validationData.risks.map((r: string, i: number) => <Chip key={i} text={r} variant="risk" />)}
                </div>
              </div>
            )}
            {validationData.competitors?.length > 0 && (
              <div>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Competitors</p>
                <div className="flex flex-wrap gap-2">
                  {validationData.competitors.map((c: string, i: number) => <Chip key={i} text={c} variant="competitor" />)}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Customer Personas */}
      {personas.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6">
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-gray-500" />
            Customer Personas
          </h2>
          <div className="grid sm:grid-cols-3 gap-4">
            {personas.map((p: any, i: number) => (
              <div key={i} className="p-4 bg-gray-50 border border-gray-100 rounded-2xl space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-lg">{['👤', '👩', '🧑'][i % 3]}</div>
                  <div>
                    <p className="font-bold text-gray-900 text-sm">{p.name}, {p.age}</p>
                    <p className="text-xs text-gray-500">{p.occupation}</p>
                  </div>
                </div>
                <div className="space-y-2 text-xs text-gray-700">
                  <div><span className="font-semibold text-gray-900">Pain points: </span>{p.pain_points}</div>
                  <div><span className="font-semibold text-gray-900">Goals: </span>{p.goals}</div>
                  <div><span className="font-semibold text-gray-900">Behavior: </span>{p.behavior}</div>
                  {p.quote && <p className="italic text-gray-500 border-l-2 border-gray-300 pl-2">"{p.quote}"</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Analysis Version History */}
      {history.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6">
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-gray-500" />
            Analysis History
          </h2>
          <div className="space-y-3">
            {history.map((h: any, i: number) => (
              <div key={i} className="flex items-center gap-4 p-3 bg-gray-50 rounded-xl border border-gray-100">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-xs font-bold text-blue-700">V{h.version}</div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{h.trigger?.replace(/_/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase())}</p>
                  <p className="text-xs text-gray-500">{new Date(h.timestamp).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                </div>
                <div className="flex gap-3 text-xs">
                  <span className="text-blue-600 font-semibold">Val: {h.validation_score}</span>
                  <span className="text-green-600 font-semibold">Ready: {h.readiness_score}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
