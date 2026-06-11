'use client';

import React from 'react';
import {
  TrendingUp, Users, AlertTriangle, CheckCircle2,
  Lightbulb, Sparkles, BarChart3, Shield, User,
} from 'lucide-react';

function ScoreGauge({ score, label, color }: { score: number; label: string; color: string }) {
  const pct = Math.min(Math.max(score || 0, 0), 100);
  const circumference = 2 * Math.PI * 40;
  const dash = (pct / 100) * circumference;
  const colorMap: Record<string, string> = {
    blue: '#3B82F6', green: '#84CC16', purple: '#8B5CF6', amber: '#F59E0B', teal: '#14B8A6',
  };
  const stroke = colorMap[color] || colorMap.green;

  return (
    <div className="flex flex-col items-center gap-2">
      <svg width="90" height="90" viewBox="0 0 100 100" className="-rotate-90">
        <circle cx="50" cy="50" r="40" fill="none" stroke="#F3F4F6" strokeWidth="8" />
        <circle cx="50" cy="50" r="40" fill="none" stroke={stroke} strokeWidth="8"
          strokeDasharray={`${dash} ${circumference}`} strokeLinecap="round" />
      </svg>
      <div className="text-center -mt-14 mb-6">
        <p className="text-xl font-bold text-gray-900">{pct}</p>
      </div>
      <p className="text-[10px] font-semibold text-gray-600 text-center leading-tight max-w-[80px]">{label}</p>
    </div>
  );
}

function Chip({ text, variant = 'default' }: { text: string; variant?: 'risk' | 'strength' | 'competitor' | 'default' }) {
  const styles = {
    risk: 'bg-red-50 text-red-700 border-red-100',
    strength: 'bg-green-50 text-green-700 border-green-100',
    competitor: 'bg-blue-50 text-blue-700 border-blue-100',
    default: 'bg-gray-100 text-gray-600',
  };
  return (
    <span className={`inline-flex items-center text-xs px-2.5 py-1.5 rounded-xl border font-medium ${styles[variant]}`}>
      {text}
    </span>
  );
}

function deriveCategoryScores(validationData: any, venture: any) {
  if (validationData?.category_scores) return validationData.category_scores;
  const val = venture?.validation_score ?? 50;
  const ready = venture?.readiness_score ?? 50;
  return {
    market_opportunity: val,
    problem_solution_fit: Math.round((val + ready) / 2),
    competitive_position: Math.max(30, val - 10),
    founder_market_fit: ready,
    execution_readiness: ready,
  };
}

const CATEGORY_LABELS: Record<string, string> = {
  market_opportunity: 'Market Opportunity',
  problem_solution_fit: 'Problem-Solution Fit',
  competitive_position: 'Competitive Position',
  founder_market_fit: 'Founder-Market Fit',
  execution_readiness: 'Execution Readiness',
};

const CATEGORY_COLORS = ['blue', 'purple', 'amber', 'green', 'teal'];

export default function IdeaAnalysisClient({
  venture,
  application,
}: {
  venture: any;
  application: any;
}) {
  const ideaData = application?.idea_data || {};
  const workExp = application?.work_experience || {};
  const canvas = venture?.lean_canvas || {};
  const validationData = canvas.validation_analysis || {};
  const personas = venture?.personas || [];
  const history = venture?.ai_analysis_history || [];
  const categories = deriveCategoryScores(validationData, venture);

  const userFields = [
    { label: 'Startup Name', value: ideaData.startup_name || venture?.name },
    { label: 'One-Liner', value: ideaData.one_liner || venture?.description },
    { label: 'Problem Statement', value: ideaData.problem_statement },
    { label: 'Target Customer', value: ideaData.target_customer },
    { label: 'Idea Stage', value: ideaData.idea_stage?.replace('_', ' ') },
    { label: 'Biggest Challenge', value: ideaData.biggest_challenge },
    { label: 'Industry', value: workExp.industry },
    { label: 'Current Role', value: workExp.current_role },
    { label: 'Location', value: [application?.city, application?.country].filter(Boolean).join(', ') },
    { label: 'Program Goals', value: workExp.program_goals },
  ].filter(f => f.value);

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <TrendingUp className="w-5 h-5 text-[hsl(var(--primary))]" />
          <h1 className="text-2xl font-bold text-gray-900">Idea Analysis</h1>
          <span className="text-xs px-2 py-0.5 rounded-full bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary))] font-bold border border-[hsl(var(--primary))]/20">
            AI V{venture.ai_version || 1}
          </span>
        </div>
        <p className="text-gray-500 text-sm">
          AI validation report for <strong>{venture.name || ideaData.startup_name || 'your startup'}</strong>
        </p>
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Left: AI Analysis */}
        <div className="lg:col-span-3 space-y-5">
          <div className="bg-white border border-gray-200 rounded-2xl p-6">
            <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[hsl(var(--primary))]" />
              AI Analysis
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
              <div className="text-center p-3 bg-[hsl(var(--primary))]/5 rounded-xl">
                <p className="text-3xl font-bold text-[hsl(var(--primary))]">{venture.validation_score}</p>
                <p className="text-xs text-gray-500 mt-1">Validation Score</p>
              </div>
              <div className="text-center p-3 bg-blue-50 rounded-xl">
                <p className="text-3xl font-bold text-blue-600">{venture.readiness_score ?? 0}</p>
                <p className="text-xs text-gray-500 mt-1">Readiness Score</p>
              </div>
            </div>

            <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Category Breakdown</p>
            <div className="flex flex-wrap gap-4 justify-center sm:justify-start mb-6">
              {Object.entries(categories).map(([key, score], i) => (
                <ScoreGauge
                  key={key}
                  score={score as number}
                  label={CATEGORY_LABELS[key] || key}
                  color={CATEGORY_COLORS[i % CATEGORY_COLORS.length]}
                />
              ))}
            </div>

            {validationData.analysis && (
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 mb-5">
                <p className="text-sm text-gray-700 leading-relaxed">{validationData.analysis}</p>
              </div>
            )}

            <div className="space-y-4">
              {validationData.strengths?.length > 0 && (
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Strengths
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {validationData.strengths.map((s: string, i: number) => <Chip key={i} text={s} variant="strength" />)}
                  </div>
                </div>
              )}
              {validationData.risks?.length > 0 && (
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> Key Risks
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {validationData.risks.map((r: string, i: number) => <Chip key={i} text={r} variant="risk" />)}
                  </div>
                </div>
              )}
              {validationData.competitors?.length > 0 && (
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Competitors</p>
                  <div className="flex flex-wrap gap-2">
                    {validationData.competitors.map((c: string, i: number) => <Chip key={i} text={c} variant="competitor" />)}
                  </div>
                </div>
              )}
              {validationData.recommendations?.length > 0 && (
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Recommendations</p>
                  <ul className="space-y-1.5">
                    {validationData.recommendations.map((r: string, i: number) => (
                      <li key={i} className="text-sm text-gray-700 flex gap-2">
                        <span className="text-[hsl(var(--primary))] font-bold">{i + 1}.</span> {r}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {personas.length > 0 && (
            <div className="bg-white border border-gray-200 rounded-2xl p-6">
              <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Users className="w-5 h-5 text-gray-500" /> AI Customer Personas
              </h2>
              <div className="grid sm:grid-cols-3 gap-3">
                {personas.map((p: any, i: number) => (
                  <div key={i} className="p-3 bg-gray-50 border border-gray-100 rounded-xl space-y-2">
                    <p className="font-bold text-gray-900 text-sm">{p.name}, {p.age}</p>
                    <p className="text-xs text-gray-500">{p.occupation}</p>
                    <p className="text-xs text-gray-700"><span className="font-semibold">Pain:</span> {p.pain_points}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: User onboarding data */}
        <div className="lg:col-span-2 space-y-5">
          <div className="bg-white border border-gray-200 rounded-2xl p-6 sticky top-4">
            <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
              <User className="w-5 h-5 text-gray-500" />
              Your Application
            </h2>
            <p className="text-xs text-gray-500 mb-4">Data you provided during onboarding — used as input for AI analysis.</p>
            <div className="space-y-3">
              {userFields.map(f => (
                <div key={f.label} className="border-b border-gray-100 pb-3 last:border-0">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">{f.label}</p>
                  <p className="text-sm text-gray-800 leading-relaxed capitalize">{f.value}</p>
                </div>
              ))}
            </div>
          </div>

          {Object.keys(canvas).some(k => ['problem', 'solution', 'unique_value'].includes(k) && canvas[k]) && (
            <div className="bg-white border border-gray-200 rounded-2xl p-6">
              <h2 className="font-bold text-gray-900 mb-3 flex items-center gap-2 text-sm">
                <Lightbulb className="w-4 h-4 text-gray-500" /> AI Lean Canvas (Summary)
              </h2>
              {['problem', 'solution', 'unique_value', 'customer_segments'].map(key => canvas[key] ? (
                <div key={key} className="mb-3">
                  <p className="text-[10px] font-bold text-gray-400 uppercase">{key.replace('_', ' ')}</p>
                  <p className="text-xs text-gray-700 line-clamp-3">{canvas[key]}</p>
                </div>
              ) : null)}
            </div>
          )}
        </div>
      </div>

      {history.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6">
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Shield className="w-5 h-5 text-gray-500" /> Analysis History
          </h2>
          <div className="space-y-2">
            {history.map((h: any, i: number) => (
              <div key={i} className="flex items-center gap-4 p-3 bg-gray-50 rounded-xl">
                <div className="w-8 h-8 rounded-full bg-[hsl(var(--primary))]/10 flex items-center justify-center text-xs font-bold text-[hsl(var(--primary))]">V{h.version}</div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{h.trigger?.replace(/_/g, ' ')}</p>
                  <p className="text-xs text-gray-500">{new Date(h.timestamp).toLocaleDateString('en-GB')}</p>
                </div>
                <span className="text-xs text-blue-600 font-semibold">Val: {h.validation_score}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
